import asyncio
import json
from datetime import date, datetime, timedelta
from typing import Any, Optional

from sqlalchemy import text

from db.database import get_db, get_pg_engine, is_postgres_enabled


# ─────────────────────────────────────────────────────────────────────────────
# Internal helpers
# ─────────────────────────────────────────────────────────────────────────────

def _trip_id(user_id: str, city: str, date_from: str, date_to: str) -> str:
    """Deterministic, human-readable trip ID."""
    return f"{user_id}:{city.lower()}:{date_from}:{date_to}"


def _decode_json_field(val: Any, default: Any) -> Any:
    if val is None:
        return default
    if isinstance(val, (list, dict)):
        return val
    if isinstance(val, str):
        return json.loads(val) if val else default
    return default


def _parse_trip_row(row) -> dict:
    """
    Convert a SQLite Row or SQLAlchemy RowMapping to a clean Python dict.
    Handles both native Postgres jsonb/timestamptz and SQLite JSON strings.
    """
    trip = dict(row)
    trip["trip_id"] = trip.get("id")
    trip["known_allergies"] = _decode_json_field(trip.get("known_allergies"), [])
    trip["transit_waypoints"] = _decode_json_field(trip.get("transit_waypoints"), [])
    trip["dietary_restrictions"] = _decode_json_field(trip.get("dietary_restrictions"), [])
    trip["known_sensitivities"] = _decode_json_field(trip.get("known_sensitivities"), [])
    trip["group_size"] = trip.get("group_size") or 1
    trip["travel_style"] = trip.get("travel_style") or "general"
    trip["cuisine_preferences"] = trip.get("cuisine_preferences") or "all"
    trip["native_language"] = trip.get("native_language") or "English"
    trip["phrases_needed"] = _decode_json_field(trip.get("phrases_needed"), [])

    created_at = trip.get("created_at")
    if isinstance(created_at, datetime):
        trip["created_at"] = created_at.isoformat()

    for col in ("weather_json", "budget_json"):
        trip[col] = _decode_json_field(trip.get(col), None)

    return trip


# ─────────────────────────────────────────────────────────────────────────────
# Trip lifecycle
# ─────────────────────────────────────────────────────────────────────────────

async def create_trip(
    user_id: str,
    city: str,
    country: str,
    date_from: str,
    date_to: str,
    traveler_type: str,
    family_members: int,
    known_allergies: list,
    transit_waypoints: list,
    daily_budget: float = 3000.0,
    currency: str = "INR",
    budget_tier: str = "mid_range",
    travel_style: str = "general",
    group_size: int = 1,
    dietary_restrictions: list = None,
    cuisine_preferences: str = "all",
    known_sensitivities: list = None,
    native_language: str = "English",
    phrases_needed: list = None,
) -> str:
    """
    Insert or replace a trip row.
    expires_at = date_to + 1 day (trip data is considered stale after return).
    Returns trip_id.
    """
    trip_id = _trip_id(user_id, city, date_from, date_to)
    expires_at = (date.fromisoformat(date_to) + timedelta(days=1)).isoformat()

    if dietary_restrictions is None:
        dietary_restrictions = []
    if known_sensitivities is None:
        known_sensitivities = []
    if phrases_needed is None:
        phrases_needed = []

    if is_postgres_enabled():
        def _pg_insert() -> None:
            engine = get_pg_engine()
            with engine.begin() as conn:
                conn.execute(
                    text("""
                        INSERT INTO public.trips (
                            id, user_id, city, country,
                            date_from, date_to, traveler_type,
                            family_members, known_allergies, transit_waypoints,
                            daily_budget, currency, budget_tier,
                            travel_style, group_size,
                            dietary_restrictions, cuisine_preferences,
                            known_sensitivities, native_language,
                            phrases_needed, expires_at
                        ) VALUES (
                            :id, :user_id, :city, :country,
                            :date_from, :date_to, :traveler_type,
                            :family_members, CAST(:known_allergies AS jsonb), CAST(:transit_waypoints AS jsonb),
                            :daily_budget, :currency, :budget_tier,
                            :travel_style, :group_size,
                            CAST(:dietary_restrictions AS jsonb), :cuisine_preferences,
                            CAST(:known_sensitivities AS jsonb), :native_language,
                            CAST(:phrases_needed AS jsonb), :expires_at
                        )
                        ON CONFLICT (id) DO UPDATE SET
                            user_id = EXCLUDED.user_id,
                            city = EXCLUDED.city,
                            country = EXCLUDED.country,
                            date_from = EXCLUDED.date_from,
                            date_to = EXCLUDED.date_to,
                            traveler_type = EXCLUDED.traveler_type,
                            family_members = EXCLUDED.family_members,
                            known_allergies = EXCLUDED.known_allergies,
                            transit_waypoints = EXCLUDED.transit_waypoints,
                            daily_budget = EXCLUDED.daily_budget,
                            currency = EXCLUDED.currency,
                            budget_tier = EXCLUDED.budget_tier,
                            travel_style = EXCLUDED.travel_style,
                            group_size = EXCLUDED.group_size,
                            dietary_restrictions = EXCLUDED.dietary_restrictions,
                            cuisine_preferences = EXCLUDED.cuisine_preferences,
                            known_sensitivities = EXCLUDED.known_sensitivities,
                            native_language = EXCLUDED.native_language,
                            phrases_needed = EXCLUDED.phrases_needed,
                            expires_at = EXCLUDED.expires_at
                    """),
                    {
                        "id": trip_id,
                        "user_id": user_id,
                        "city": city,
                        "country": country,
                        "date_from": date_from,
                        "date_to": date_to,
                        "traveler_type": traveler_type,
                        "family_members": family_members,
                        "known_allergies": json.dumps(known_allergies),
                        "transit_waypoints": json.dumps(transit_waypoints),
                        "daily_budget": daily_budget,
                        "currency": currency,
                        "budget_tier": budget_tier,
                        "travel_style": travel_style,
                        "group_size": group_size,
                        "dietary_restrictions": json.dumps(dietary_restrictions),
                        "cuisine_preferences": cuisine_preferences,
                        "known_sensitivities": json.dumps(known_sensitivities),
                        "native_language": native_language,
                        "phrases_needed": json.dumps(phrases_needed),
                        "expires_at": expires_at,
                    },
                )

        await asyncio.to_thread(_pg_insert)
        return trip_id

    db = await get_db()
    try:
        await db.execute(
            """
            INSERT OR REPLACE INTO trips (
                id, user_id, city, country,
                date_from, date_to, traveler_type,
                family_members, known_allergies, transit_waypoints,
                daily_budget, currency, budget_tier,
                travel_style, group_size,
                dietary_restrictions, cuisine_preferences,
                known_sensitivities, native_language,
                phrases_needed,
                expires_at
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            """,
            (
                trip_id, user_id, city, country,
                date_from, date_to, traveler_type,
                family_members,
                json.dumps(known_allergies),
                json.dumps(transit_waypoints),
                daily_budget, currency, budget_tier,
                travel_style, group_size,
                json.dumps(dietary_restrictions), cuisine_preferences,
                json.dumps(known_sensitivities), native_language,
                json.dumps(phrases_needed),
                expires_at,
            ),
        )
        await db.commit()
    finally:
        await db.close()

    return trip_id


async def get_trip(trip_id: str) -> Optional[dict]:
    """Return full parsed trip row, or None if not found."""
    if is_postgres_enabled():
        def _pg_get():
            engine = get_pg_engine()
            with engine.connect() as conn:
                return conn.execute(
                    text("SELECT * FROM public.trips WHERE id = :id"),
                    {"id": trip_id},
                ).mappings().first()

        row = await asyncio.to_thread(_pg_get)
        return _parse_trip_row(row) if row else None

    db = await get_db()
    try:
        async with db.execute(
            "SELECT * FROM trips WHERE id = ?", (trip_id,)
        ) as cursor:
            row = await cursor.fetchone()
    finally:
        await db.close()

    return _parse_trip_row(row) if row else None


async def list_user_trips(user_id: str) -> list[dict]:
    """All trips for a user, newest first."""
    if is_postgres_enabled():
        def _pg_list():
            engine = get_pg_engine()
            with engine.connect() as conn:
                return conn.execute(
                    text("SELECT * FROM public.trips WHERE user_id = :user_id ORDER BY created_at DESC"),
                    {"user_id": user_id},
                ).mappings().all()

        rows = await asyncio.to_thread(_pg_list)
        return [_parse_trip_row(r) for r in rows]

    db = await get_db()
    try:
        async with db.execute(
            "SELECT * FROM trips WHERE user_id = ? ORDER BY created_at DESC",
            (user_id,),
        ) as cursor:
            rows = await cursor.fetchall()
    finally:
        await db.close()

    return [_parse_trip_row(r) for r in rows]


# ─────────────────────────────────────────────────────────────────────────────
# Weather & Budget persistence
# ─────────────────────────────────────────────────────────────────────────────

async def _save_trip_json(trip_id: str, column: str, payload: dict) -> None:
    if column not in ("weather_json", "budget_json"):
        raise ValueError(f"Unsupported trip JSON column: {column}")

    if is_postgres_enabled():
        def _pg_update() -> None:
            engine = get_pg_engine()
            with engine.begin() as conn:
                conn.execute(
                    text(f"UPDATE public.trips SET {column} = CAST(:payload AS jsonb) WHERE id = :id"),
                    {"payload": json.dumps(payload), "id": trip_id},
                )

        await asyncio.to_thread(_pg_update)
        return

    db = await get_db()
    try:
        await db.execute(
            f"UPDATE trips SET {column} = ? WHERE id = ?",
            (json.dumps(payload), trip_id),
        )
        await db.commit()
    finally:
        await db.close()


async def _get_trip_json(trip_id: str, column: str) -> Optional[dict]:
    if column not in ("weather_json", "budget_json"):
        raise ValueError(f"Unsupported trip JSON column: {column}")

    if is_postgres_enabled():
        def _pg_fetch():
            engine = get_pg_engine()
            with engine.connect() as conn:
                return conn.execute(
                    text(f"SELECT {column}, expires_at FROM public.trips WHERE id = :id"),
                    {"id": trip_id},
                ).mappings().first()

        row = await asyncio.to_thread(_pg_fetch)
    else:
        db = await get_db()
        try:
            async with db.execute(
                f"SELECT {column}, expires_at FROM trips WHERE id = ?",
                (trip_id,),
            ) as cursor:
                row = await cursor.fetchone()
        finally:
            await db.close()

    if row is None:
        return None
    if row["expires_at"] <= date.today().isoformat():
        return None
    return _decode_json_field(row[column], None)


async def save_weather(trip_id: str, weather: dict) -> None:
    """Persist weather agent output for a trip."""
    await _save_trip_json(trip_id, "weather_json", weather)


async def get_weather(trip_id: str) -> Optional[dict]:
    """
    Return stored weather dict if present and trip has not expired.
    Returns None if: trip missing, trip expired, or weather never saved.
    """
    return await _get_trip_json(trip_id, "weather_json")


async def save_budget(trip_id: str, budget: dict) -> None:
    """
    Persist budget agent output for a trip.
    Called by /session/{trip_id}/budget after run_budget_agent() completes.
    """
    await _save_trip_json(trip_id, "budget_json", budget)


async def get_budget(trip_id: str) -> Optional[dict]:
    """Return stored budget dict, or None if budget agent has not run yet."""
    return await _get_trip_json(trip_id, "budget_json")
