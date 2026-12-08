import hmac
import logging
import os
import sys
from contextlib import asynccontextmanager
from pathlib import Path

if hasattr(sys.stdout, "reconfigure"):
    sys.stdout.reconfigure(encoding="utf-8", errors="replace")
if hasattr(sys.stderr, "reconfigure"):
    sys.stderr.reconfigure(encoding="utf-8", errors="replace")

from dotenv import load_dotenv
from fastapi import Depends, FastAPI, Header, HTTPException, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.openapi.docs import get_swagger_ui_html

logging.basicConfig(
    level=os.getenv("LOG_LEVEL", "INFO").upper(),
    format="%(asctime)s %(levelname)s [%(name)s] %(message)s",
)
logger = logging.getLogger("travelmind.api")

# Keep existing intra-backend absolute imports working when launched as
# `uvicorn backend.main:app` from the repository root.
BACKEND_DIR = Path(__file__).resolve().parent
if str(BACKEND_DIR) not in sys.path:
    sys.path.insert(0, str(BACKEND_DIR))

load_dotenv(BACKEND_DIR.parent / ".env")
load_dotenv(BACKEND_DIR / ".env", override=True)

from db.database import init_db
from db.trip_store import get_trip, list_user_trips
from models.schemas import TripCreateRequest
from orchestration.session_orchestrator import AgentContext, SessionOrchestrator
from orchestration.request_validator import RequestValidator
from utils.cache import clear_prefix, get_cache_stats


# ─────────────────────────────────────────────────────────────────────────────
# App setup
# ─────────────────────────────────────────────────────────────────────────────

OPENAPI_URL = None if os.getenv("ENV") == "production" else "/openapi.json"
ALLOWED_ORIGINS = [
    o.strip()
    for o in os.getenv(
        "ALLOWED_ORIGINS",
        "http://localhost:3000,http://localhost:5173,https://node-js-api-server.onrender.com",
    ).split(",")
    if o.strip()
]


@asynccontextmanager
async def lifespan(app: FastAPI):
    await init_db()
    yield


app = FastAPI(
    title="TravelMind API",
    openapi_url=OPENAPI_URL,
    docs_url=None,
    redoc_url=None,
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=ALLOWED_ORIGINS,
    allow_credentials=False,
    allow_methods=["GET", "POST", "DELETE", "OPTIONS"],
    allow_headers=["Content-Type", "Accept", "X-Admin-Key"],
)


@app.middleware("http")
async def add_security_headers(request: Request, call_next):
    response = await call_next(request)
    response.headers.setdefault("X-Content-Type-Options", "nosniff")
    response.headers.setdefault("X-Frame-Options", "DENY")
    response.headers.setdefault("Referrer-Policy", "strict-origin-when-cross-origin")
    response.headers.setdefault("Permissions-Policy", "camera=(), microphone=(), geolocation=()")
    response.headers.setdefault("Cache-Control", "no-store")
    return response


def _require_admin_key(x_admin_key: str | None = Header(default=None, alias="X-Admin-Key")) -> None:
    expected = os.getenv("ADMIN_API_KEY", "")
    if not expected:
        raise HTTPException(status_code=503, detail="Admin endpoints are disabled.")
    if not x_admin_key or not hmac.compare_digest(x_admin_key, expected):
        raise HTTPException(status_code=403, detail="Forbidden")


# ─────────────────────────────────────────────────────────────────────────────
# Shared helper — centralised trip_id validation
# Avoids repeating the same get_trip + 404 block in every endpoint.
# ─────────────────────────────────────────────────────────────────────────────

async def _require_trip(trip_id: str) -> dict:
    """
    Fetch trip row or raise 404.
    Single authority for trip_id validation across all session endpoints.
    """
    trip = await get_trip(trip_id)
    if not trip:
        raise HTTPException(status_code=404, detail=f"Trip '{trip_id}' not found")
    return trip


async def _run_trip_workflow(trip_id: str, workflow):
    try:
        trip = await _require_trip(trip_id)
        context = AgentContext(trip)
        return await workflow(context)
    except HTTPException:
        raise
    except Exception:
        logger.exception("Workflow execution failed for trip_id=%s", trip_id)
        raise HTTPException(status_code=500, detail="Internal server error")


# ─────────────────────────────────────────────────────────────────────────────
# Docs
# ─────────────────────────────────────────────────────────────────────────────

@app.get("/docs", include_in_schema=False)
async def custom_swagger_ui_html():
    if OPENAPI_URL is None:
        raise HTTPException(status_code=404, detail="Not found")
    return get_swagger_ui_html(
        openapi_url=OPENAPI_URL,
        title=f"{app.title} - Swagger UI",
        swagger_js_url="https://unpkg.com/swagger-ui-dist@5/swagger-ui-bundle.js",
        swagger_css_url="https://unpkg.com/swagger-ui-dist@5/swagger-ui.css",
    )


# ─────────────────────────────────────────────────────────────────────────────
# Health
# ─────────────────────────────────────────────────────────────────────────────

@app.get("/health")
async def health():
    return {"status": "ok", "service": "TravelMind API"}


# ─────────────────────────────────────────────────────────────────────────────
# Session — Step 1: Create trip
# Creates trip_id only. Agents run independently from the stored trip context.
# ─────────────────────────────────────────────────────────────────────────────

@app.post("/session/create")
async def session_create(request: TripCreateRequest):
    """
    Entry point for a new trip session. Does not run any agent.
    Delegates to SessionOrchestrator for all workflow logic.
    """
    try:
        params = RequestValidator.validate_trip_create_request(request)
        return await SessionOrchestrator.create_session(**params)
    except HTTPException:
        raise
    except Exception:
        logger.exception("Failed to create trip session")
        raise HTTPException(status_code=500, detail="Internal server error")


# ─────────────────────────────────────────────────────────────────────────────
# Session agents
# ─────────────────────────────────────────────────────────────────────────────

@app.post("/session/{trip_id}/weather")
async def session_weather(trip_id: str):
    """Weather agent workflow. Reads trip input from DB and stores weather."""
    return await _run_trip_workflow(trip_id, SessionOrchestrator.run_weather_workflow)


@app.post("/session/{trip_id}/budget")
async def session_budget(trip_id: str):
    """Run budget agent from trip context. Delegates to SessionOrchestrator."""
    return await _run_trip_workflow(trip_id, SessionOrchestrator.run_budget_workflow)


@app.post("/session/{trip_id}/disruption")
async def session_disruption(trip_id: str):
    """Disruption agent workflow. Delegates to SessionOrchestrator."""
    return await _run_trip_workflow(trip_id, SessionOrchestrator.run_disruption_workflow)


@app.post("/session/{trip_id}/driving")
async def session_driving(trip_id: str):
    """Driving agent workflow. Delegates to SessionOrchestrator."""
    return await _run_trip_workflow(trip_id, SessionOrchestrator.run_driving_workflow)


@app.post("/session/{trip_id}/cuisine")
async def session_cuisine(trip_id: str):
    """Cuisine agent — reads trip + weather + budget from DB."""
    return await _run_trip_workflow(trip_id, SessionOrchestrator.run_cuisine_workflow)


@app.post("/session/{trip_id}/culture")
async def session_culture(trip_id: str):
    """Culture agent workflow. Delegates to SessionOrchestrator."""
    return await _run_trip_workflow(trip_id, SessionOrchestrator.run_culture_workflow)


@app.post("/session/{trip_id}/language")
async def session_language(trip_id: str):
    """Language guide agent workflow. Delegates to SessionOrchestrator."""
    return await _run_trip_workflow(trip_id, SessionOrchestrator.run_language_workflow)


# ─────────────────────────────────────────────────────────────────────────────
# Session — Read endpoints
# NOTE: /session/user/{user_id} MUST be declared before /session/{trip_id}
# so FastAPI does not treat "user" as a trip_id.
# ─────────────────────────────────────────────────────────────────────────────

@app.get("/session/user/{user_id}")
async def session_list_user(user_id: str):
    """All trips for a user, newest first."""
    try:
        return await list_user_trips(user_id)
    except Exception:
        logger.exception("Failed to list trips for user_id=%s", user_id)
        raise HTTPException(status_code=500, detail="Internal server error")


@app.get("/session/{trip_id}")
async def session_get(trip_id: str):
    """Full trip row including all stored JSON blobs."""
    return await _require_trip(trip_id)


# ─────────────────────────────────────────────────────────────────────────────
# Cache utilities (admin-only)
# ─────────────────────────────────────────────────────────────────────────────

@app.delete("/cache/clear-all", dependencies=[Depends(_require_admin_key)])
async def cache_clear_all():
    prefixes = ["weather", "cuisine", "culture", "budget", "driving", "disruption", "language"]
    total = 0
    for prefix in prefixes:
        total += await clear_prefix(prefix)
    return {"message": "Full cache cleared", "total_keys_deleted": total}


@app.delete("/cache/clear/{prefix}", dependencies=[Depends(_require_admin_key)])
async def cache_clear_prefix(prefix: str):
    count = await clear_prefix(prefix)
    return {"cleared": count, "prefix": prefix}


@app.get("/cache/stats", dependencies=[Depends(_require_admin_key)])
async def cache_stats():
    return await get_cache_stats()