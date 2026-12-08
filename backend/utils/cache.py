"""
utils/cache.py

Two-layer cache — no Redis required:
  Layer 1: In-memory dict (exchange rates, forecasts)
           Zero latency, lost on restart — fine for short TTLs
  Layer 2: Postgres/Supabase (when DATABASE_URL is configured) or SQLite fallback
           Survives restarts — good for long TTLs

All public function signatures stay identical so no agent changes are needed.
"""

import asyncio
import hashlib
import json
import logging
import os
import sqlite3
import threading
import time
from contextlib import closing
from datetime import datetime
from pathlib import Path

from sqlalchemy import text

from db.database import get_pg_engine, is_postgres_enabled

logger = logging.getLogger("travelmind.cache")

# ─────────────────────────────────────────────
# CONFIG
# ─────────────────────────────────────────────

DB_PATH = Path(__file__).parent.parent / "travelmind_cache.db"

_memory_cache: dict = {}
_memory_lock = threading.Lock()
_schema_initialized = False
_schema_lock = threading.Lock()

TTL = {
    "weather":       10800,    # 3 hours
    "historical":    2592000,  # 30 days
    "disaster":      604800,   # 7 days
    "cuisine":       21600,    # 6 hours
    "culture":       2592000,  # 30 days
    "disruption":    86400,    # 24 hours
    "driving":       10800,    # 3 hours
    "budget":        86400,    # 24 hours
    "exchange_rate": 3600,     # 1 hour
    "restaurants":   21600,    # 6 hours
}

_MEMORY_ONLY_PREFIXES = {
    "exchange_rate",
    "weather",
    "driving",
}

_SQLITE_PREFIXES = {
    "cuisine",
    "culture",
    "disruption",
    "budget",
    "historical",
    "disaster",
    "restaurants",
}


# ─────────────────────────────────────────────
# SQLite SETUP (local fallback when DATABASE_URL unset)
# ─────────────────────────────────────────────

def _get_conn() -> sqlite3.Connection:
    global _schema_initialized
    conn = sqlite3.connect(str(DB_PATH), timeout=5)
    conn.row_factory = sqlite3.Row
    if not _schema_initialized:
        with _schema_lock:
            if not _schema_initialized:
                conn.execute("PRAGMA journal_mode=WAL")
                conn.execute("PRAGMA synchronous=NORMAL")
                conn.execute("""
                    CREATE TABLE IF NOT EXISTS cache (
                        key         TEXT PRIMARY KEY,
                        value       TEXT NOT NULL,
                        expires_at  REAL NOT NULL,
                        created_at  TEXT NOT NULL,
                        prefix      TEXT NOT NULL
                    )
                """)
                conn.execute("CREATE INDEX IF NOT EXISTS idx_cache_prefix ON cache(prefix)")
                conn.execute("CREATE INDEX IF NOT EXISTS idx_cache_expires ON cache(expires_at)")
                conn.commit()
                _schema_initialized = True
    return conn


# ─────────────────────────────────────────────
# KEY BUILDER
# ─────────────────────────────────────────────

def build_cache_key(prefix: str, **kwargs) -> str:
    parts = [prefix]
    for k, v in sorted(kwargs.items()):
        if v is not None:
            val = str(v).lower().strip()
            parts.append(f"{k}={val}")

    key = ":".join(parts)

    if len(key) > 200:
        hashed = hashlib.sha256(key.encode()).hexdigest()[:32]
        key = f"{prefix}:hash:{hashed}"

    return key


def _get_prefix(key: str) -> str:
    return key.split(":")[0]


# ─────────────────────────────────────────────
# LAYER 1 — IN-MEMORY CACHE
# ─────────────────────────────────────────────

def _memory_get(key: str) -> dict | None:
    with _memory_lock:
        entry = _memory_cache.get(key)
        if entry is None:
            return None
        if time.time() > entry["expires_at"]:
            del _memory_cache[key]
            return None
        return entry["value"]


def _memory_set(key: str, value: dict, ttl: int):
    with _memory_lock:
        _memory_cache[key] = {
            "value": value,
            "expires_at": time.time() + ttl,
        }


def _memory_delete(key: str):
    with _memory_lock:
        _memory_cache.pop(key, None)


def _memory_clear_prefix(prefix: str) -> int:
    with _memory_lock:
        keys_to_delete = [
            k for k in _memory_cache
            if k.startswith(f"{prefix}:") or k == prefix
        ]
        for k in keys_to_delete:
            del _memory_cache[k]
        return len(keys_to_delete)


# ─────────────────────────────────────────────
# LAYER 2 — POSTGRES / SUPABASE + SQLITE FALLBACK
# ─────────────────────────────────────────────

def _l2_get(key: str) -> dict | None:
    if is_postgres_enabled():
        try:
            engine = get_pg_engine()
            with engine.begin() as conn:
                row = conn.execute(
                    text("SELECT value, expires_at FROM public.agent_cache WHERE key = :key"),
                    {"key": key},
                ).mappings().first()
                if row is None:
                    return None
                if time.time() > row["expires_at"]:
                    conn.execute(text("DELETE FROM public.agent_cache WHERE key = :key"), {"key": key})
                    return None
                val = row["value"]
                return json.loads(val) if isinstance(val, str) else val
        except Exception as e:
            logger.warning("Postgres cache GET error: %s", e)
            return None

    try:
        with closing(_get_conn()) as conn:
            row = conn.execute(
                "SELECT value, expires_at FROM cache WHERE key = ?",
                (key,),
            ).fetchone()
            if row is None:
                return None
            if time.time() > row["expires_at"]:
                conn.execute("DELETE FROM cache WHERE key = ?", (key,))
                conn.commit()
                return None
            return json.loads(row["value"])
    except Exception as e:
        logger.warning("SQLite GET error: %s", e)
        return None


def _l2_set(key: str, value: dict, ttl: int, prefix: str):
    payload = json.dumps(value, default=str)
    expires_at = time.time() + ttl

    if is_postgres_enabled():
        try:
            engine = get_pg_engine()
            with engine.begin() as conn:
                conn.execute(
                    text("""
                        INSERT INTO public.agent_cache (key, value, expires_at, prefix)
                        VALUES (:key, CAST(:value AS jsonb), :expires_at, :prefix)
                        ON CONFLICT (key) DO UPDATE SET
                            value = EXCLUDED.value,
                            expires_at = EXCLUDED.expires_at,
                            prefix = EXCLUDED.prefix
                    """),
                    {"key": key, "value": payload, "expires_at": expires_at, "prefix": prefix},
                )
        except Exception as e:
            logger.warning("Postgres cache SET error: %s", e)
        return

    try:
        with closing(_get_conn()) as conn:
            conn.execute(
                """
                INSERT OR REPLACE INTO cache
                  (key, value, expires_at, created_at, prefix)
                VALUES (?, ?, ?, ?, ?)
                """,
                (key, payload, expires_at, datetime.now().isoformat(), prefix),
            )
            conn.commit()
    except Exception as e:
        logger.warning("SQLite SET error: %s", e)


def _l2_delete(key: str):
    if is_postgres_enabled():
        try:
            engine = get_pg_engine()
            with engine.begin() as conn:
                conn.execute(text("DELETE FROM public.agent_cache WHERE key = :key"), {"key": key})
        except Exception as e:
            logger.warning("Postgres cache DEL error: %s", e)
        return

    try:
        with closing(_get_conn()) as conn:
            conn.execute("DELETE FROM cache WHERE key = ?", (key,))
            conn.commit()
    except Exception as e:
        logger.warning("SQLite DEL error: %s", e)


def _l2_clear_prefix(prefix: str) -> int:
    if is_postgres_enabled():
        try:
            engine = get_pg_engine()
            with engine.begin() as conn:
                res = conn.execute(
                    text("DELETE FROM public.agent_cache WHERE prefix = :prefix OR key LIKE :like_prefix"),
                    {"prefix": prefix, "like_prefix": f"{prefix}:%"},
                )
                return res.rowcount or 0
        except Exception as e:
            logger.warning("Postgres cache CLEAR error: %s", e)
            return 0

    try:
        with closing(_get_conn()) as conn:
            result = conn.execute(
                "DELETE FROM cache WHERE prefix = ? OR key LIKE ?",
                (prefix, f"{prefix}:%"),
            )
            conn.commit()
            return result.rowcount
    except Exception as e:
        logger.warning("SQLite CLEAR error: %s", e)
        return 0


# ─────────────────────────────────────────────
# PUBLIC API
# ─────────────────────────────────────────────

async def get_cache(key: str) -> dict | None:
    prefix = _get_prefix(key)

    value = _memory_get(key)
    if value is not None:
        logger.debug("MEM HIT -> %s", key)
        return value

    if prefix in _SQLITE_PREFIXES:
        value = await asyncio.to_thread(_l2_get, key)
        if value is not None:
            logger.debug("L2 HIT -> %s", key)
            ttl = TTL.get(prefix, 3600)
            _memory_set(key, value, min(ttl, 3600))
            return value

    logger.debug("MISS -> %s", key)
    return None


async def set_cache(key: str, value: dict, ttl: int) -> bool:
    try:
        prefix = _get_prefix(key)
        _memory_set(key, value, ttl)

        if prefix in _SQLITE_PREFIXES:
            await asyncio.to_thread(_l2_set, key, value, ttl, prefix)

        expires_h = ttl // 3600
        expires_m = (ttl % 3600) // 60
        logger.debug("SET -> %s (TTL %sh %sm)", key, expires_h, expires_m)
        return True

    except Exception as e:
        logger.warning("SET error: %s", e)
        return False


async def delete_cache(key: str) -> bool:
    try:
        _memory_delete(key)
        await asyncio.to_thread(_l2_delete, key)
        logger.debug("DEL -> %s", key)
        return True
    except Exception as e:
        logger.warning("DEL error: %s", e)
        return False


async def clear_prefix(prefix: str) -> int:
    try:
        mem_count = _memory_clear_prefix(prefix)
        l2_count = await asyncio.to_thread(_l2_clear_prefix, prefix)
        total = mem_count + l2_count
        logger.info("CLEAR -> %s:* (%s entries removed)", prefix, total)
        return total
    except Exception as e:
        logger.warning("CLEAR error: %s", e)
        return 0


async def cache_or_fetch(key: str, ttl: int, fetch_func, *args, **kwargs) -> dict:
    cached = await get_cache(key)
    if cached is not None:
        cached["_from_cache"] = True
        cached["_cache_key"] = key
        return cached

    result = await fetch_func(*args, **kwargs)

    if result and "error" not in result:
        result["_cached_at"] = datetime.now().isoformat()
        await set_cache(key, result, ttl)
    else:
        logger.debug("SKIP SET -> error in result")

    return result


async def get_cache_stats() -> dict:
    try:
        now = time.time()
        with _memory_lock:
            mem_total = len(_memory_cache)
            mem_expired = sum(1 for v in _memory_cache.values() if now > v["expires_at"])
            mem_active = mem_total - mem_expired
            mem_by_prefix: dict = {}
            for k in _memory_cache:
                p = _get_prefix(k)
                mem_by_prefix[p] = mem_by_prefix.get(p, 0) + 1

        if is_postgres_enabled():
            def _pg_stats():
                engine = get_pg_engine()
                with engine.connect() as conn:
                    total = conn.execute(text("SELECT COUNT(*) FROM public.agent_cache")).scalar() or 0
                    expired = conn.execute(
                        text("SELECT COUNT(*) FROM public.agent_cache WHERE expires_at < :now"),
                        {"now": now},
                    ).scalar() or 0
                    rows = conn.execute(
                        text("SELECT prefix, COUNT(*) AS cnt FROM public.agent_cache GROUP BY prefix")
                    ).mappings().all()
                    return total, expired, {r["prefix"]: r["cnt"] for r in rows}

            sql_total, sql_expired, sql_by_prefix = await asyncio.to_thread(_pg_stats)
            return {
                "backend": "postgres+memory",
                "redis_required": False,
                "memory_cache": {
                    "total_keys": mem_total,
                    "active_keys": mem_active,
                    "expired_keys": mem_expired,
                    "by_prefix": mem_by_prefix,
                },
                "postgres_cache": {
                    "total_keys": sql_total,
                    "expired_keys": sql_expired,
                    "active_keys": sql_total - sql_expired,
                    "by_prefix": sql_by_prefix,
                },
                "ttl_config": TTL,
                "memory_only_agents": list(_MEMORY_ONLY_PREFIXES),
                "persistent_agents": list(_SQLITE_PREFIXES),
            }

        sql_total = 0
        sql_expired = 0
        sql_by_prefix: dict = {}
        try:
            with closing(_get_conn()) as conn:
                sql_total = conn.execute("SELECT COUNT(*) FROM cache").fetchone()[0]
                sql_expired = conn.execute(
                    "SELECT COUNT(*) FROM cache WHERE expires_at < ?", (now,)
                ).fetchone()[0]
                rows = conn.execute("SELECT prefix, COUNT(*) as cnt FROM cache GROUP BY prefix").fetchall()
                sql_by_prefix = {r["prefix"]: r["cnt"] for r in rows}
                db_size_bytes = os.path.getsize(DB_PATH) if DB_PATH.exists() else 0
        except Exception:
            db_size_bytes = 0

        return {
            "backend": "sqlite+memory",
            "redis_required": False,
            "memory_cache": {
                "total_keys": mem_total,
                "active_keys": mem_active,
                "expired_keys": mem_expired,
                "by_prefix": mem_by_prefix,
            },
            "sqlite_cache": {
                "total_keys": sql_total,
                "expired_keys": sql_expired,
                "active_keys": sql_total - sql_expired,
                "by_prefix": sql_by_prefix,
                "db_size_kb": round(db_size_bytes / 1024, 1),
            },
            "ttl_config": TTL,
            "memory_only_agents": list(_MEMORY_ONLY_PREFIXES),
            "sqlite_agents": list(_SQLITE_PREFIXES),
        }

    except Exception:
        logger.exception("Failed to collect cache stats")
        return {"error": "Cache stats unavailable"}
