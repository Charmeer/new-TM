import asyncio
import logging
import os
from functools import lru_cache
from pathlib import Path
from typing import Optional

import aiosqlite
from sqlalchemy import create_engine, text
from sqlalchemy.engine import Engine, make_url

logger = logging.getLogger("travelmind.db")

DB_PATH = os.path.join(os.path.dirname(__file__), "travelmind.db")
SCHEMA_SQL_PATH = Path(__file__).with_name("supabase_schema.sql")


def get_database_url() -> str:
    """Return normalized SQLAlchemy Postgres URL when a valid Postgres URI is configured."""
    raw = (os.getenv("DATABASE_URL") or os.getenv("POSTGRES_URL") or "").strip()
    if not raw or not raw.startswith(("postgres://", "postgresql://", "postgresql+psycopg2://")):
        return ""
    if raw.startswith("postgres://"):
        raw = "postgresql+psycopg2://" + raw[len("postgres://"):]
    elif raw.startswith("postgresql://") and "+psycopg2" not in raw.split("://", 1)[0]:
        raw = "postgresql+psycopg2://" + raw[len("postgresql://"):]
    try:
        make_url(raw)
    except Exception:
        return ""
    return raw


def is_postgres_enabled() -> bool:
    """True when DATABASE_URL is configured for Postgres / Supabase."""
    return bool(get_database_url())


@lru_cache(maxsize=1)
def get_pg_engine() -> Optional[Engine]:
    """
    Create a pooled SQLAlchemy Engine for Postgres / Supabase.
    Uses bounded QueuePool + pool_pre_ping to stay safe under Supabase pooler limits.
    """
    url = get_database_url()
    if not url:
        return None

    connect_args = {}
    if ("supabase.co" in url or "supabase.com" in url) and "sslmode=" not in url:
        connect_args["sslmode"] = "require"

    return create_engine(
        url,
        pool_size=5,
        max_overflow=5,
        pool_timeout=15,
        pool_recycle=300,
        pool_pre_ping=True,
        connect_args=connect_args,
    )


async def get_db() -> aiosqlite.Connection:
    """Return an open aiosqlite connection with row_factory set (local SQLite fallback)."""
    conn = await aiosqlite.connect(DB_PATH)
    conn.row_factory = aiosqlite.Row
    await conn.execute("PRAGMA busy_timeout=5000")
    return conn


def _init_postgres_sync() -> None:
    engine = get_pg_engine()
    if engine is None:
        return
    ddl = SCHEMA_SQL_PATH.read_text(encoding="utf-8")
    statements = [stmt.strip() for stmt in ddl.split(";") if stmt.strip()]
    with engine.begin() as conn:
        for stmt in statements:
            conn.execute(text(stmt))
    logger.info("Initialized Postgres/Supabase schema")


async def init_db() -> None:
    """
    Initialize Postgres/Supabase schema when DATABASE_URL is set,
    otherwise fall back to local SQLite for offline development.
    """
    if is_postgres_enabled():
        await asyncio.to_thread(_init_postgres_sync)
        return

    logger.warning("DATABASE_URL not set; using local SQLite fallback at %s", DB_PATH)
    async with aiosqlite.connect(DB_PATH) as db:
        await db.execute("PRAGMA journal_mode=WAL")

        await db.execute("""
            CREATE TABLE IF NOT EXISTS trips (
                id                  TEXT PRIMARY KEY,
                user_id             TEXT NOT NULL,
                city                TEXT NOT NULL,
                country             TEXT NOT NULL,
                date_from           TEXT NOT NULL,
                date_to             TEXT NOT NULL,
                traveler_type       TEXT NOT NULL,
                family_members      INTEGER DEFAULT 0,
                known_allergies     TEXT DEFAULT '[]',
                transit_waypoints   TEXT DEFAULT '[]',
                weather_json        TEXT,
                daily_budget        REAL DEFAULT 3000.0,
                currency            TEXT DEFAULT 'INR',
                budget_tier         TEXT DEFAULT 'mid_range',
                budget_json         TEXT,
                travel_style        TEXT DEFAULT 'general',
                group_size          INTEGER DEFAULT 1,
                dietary_restrictions TEXT DEFAULT '[]',
                cuisine_preferences TEXT DEFAULT 'all',
                known_sensitivities TEXT DEFAULT '[]',
                native_language TEXT DEFAULT 'English',
                phrases_needed TEXT DEFAULT '[]',
                created_at          TEXT DEFAULT (datetime('now')),
                expires_at          TEXT NOT NULL
            )
        """)

        await db.execute(
            "CREATE INDEX IF NOT EXISTS idx_trips_user_id ON trips(user_id)"
        )
        await db.execute(
            "CREATE INDEX IF NOT EXISTS idx_trips_expires_at ON trips(expires_at)"
        )

        await db.commit()

        new_columns = [
            ("daily_budget", "REAL DEFAULT 3000.0"),
            ("currency", "TEXT DEFAULT 'INR'"),
            ("budget_tier", "TEXT DEFAULT 'mid_range'"),
            ("budget_json", "TEXT"),
            ("travel_style", "TEXT DEFAULT 'general'"),
            ("group_size", "INTEGER DEFAULT 1"),
            ("dietary_restrictions", "TEXT DEFAULT '[]'"),
            ("cuisine_preferences", "TEXT DEFAULT 'all'"),
            ("known_sensitivities", "TEXT DEFAULT '[]'"),
            ("native_language", "TEXT DEFAULT 'English'"),
            ("phrases_needed", "TEXT DEFAULT '[]'"),
        ]
        for col_name, col_def in new_columns:
            try:
                await db.execute(
                    f"ALTER TABLE trips ADD COLUMN {col_name} {col_def}"
                )
                await db.commit()
                logger.info("Migrated: added column '%s'", col_name)
            except Exception:
                pass
