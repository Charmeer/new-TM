# Option A Deployment Guide: Vercel + Railway/Fly.io + Supabase

This layout replaces two separate sleeping Render services with:
1. **Supabase Postgres** — persistent database for `users`, `trips`, and `agent_cache`.
2. **Railway or Fly.io** — one unified container (`Dockerfile`) running FastAPI (`127.0.0.1:8000`) and Node Express (`PORT=3000`) together with zero cold-start network hops.
3. **Vercel** — static CDN for the Vite frontend (`artifacts/travelmind/dist/public`).

---

## Step 1: Supabase Postgres
1. Create a Supabase project and copy the **Transaction Pooler** Postgres URI (`port 6543`) as `DATABASE_URL`.
2. In Supabase **SQL Editor**, run [backend/db/supabase_schema.sql](../backend/db/supabase_schema.sql) (or let FastAPI `init_db()` create the tables on startup).

---

## Step 2: Unified Backend on Railway (or Fly.io)
Deploy from the repo root using [Dockerfile](../Dockerfile) ([railway.toml](../railway.toml) / [fly.toml](../fly.toml)):

- **Railway:** `railway up` (or connect GitHub repo in Railway dashboard; it auto-detects `railway.toml`).
- **Fly.io:** `fly launch --copy-config` then `fly deploy`.

Set these environment variables on your Railway/Fly service:
- `DATABASE_URL` — Supabase Postgres connection string
- `AUTH_SESSION_SECRET` — random string (>=32 chars)
- `ADMIN_API_KEY` — random string for `/cache/*` endpoints (`X-Admin-Key`)
- `GOOGLE_GENERATIVE_API_KEY` — Gemini API key
- `CORS_ALLOWED_ORIGINS` — `https://<your-app>.vercel.app`
- `ALLOWED_ORIGINS` — `https://<your-app>.vercel.app`
- `ENV` — `production`
- `SERVE_STATIC` — `false`
- Optional travel API keys: `FOURSQUARE_API_KEY`, `GEOAPIFY_API_KEY`, `OPENWEATHER_API_KEY`, `OPENROUTESERVICE_KEY`, `RAPIDAPI_KEY`, `SERPER_API_KEY`, `TICKETMASTER_API_KEY`, `NASA_FIRMS_MAP_KEY`, `NCEI_TOKEN`

### Cookie mode (choose one)
- **Recommended (Same-origin via Vercel Rewrite):** In [vercel.json](../vercel.json), add before the SPA fallback rewrite:
  `{ "source": "/api/:path*", "destination": "https://<your-backend-domain>/api/:path*" }`
  Keep `AUTH_COOKIE_SAMESITE=Lax` and leave `VITE_API_BASE_URL` empty on Vercel.
- **Alternative (Direct CORS):** On Vercel, set `VITE_API_BASE_URL=https://<your-backend-domain>`, and on Railway/Fly set `AUTH_COOKIE_SAMESITE=None`.

---

## Step 3: Frontend on Vercel
1. Import the GitHub repo in Vercel (Root Directory: `.`; [vercel.json](../vercel.json) configures `installCommand`, `buildCommand`, and `outputDirectory` automatically).
2. Deploy (`vercel --prod` or push to `main`).
3. Verify `/api/healthz`, `/api/health`, `/auth`, and `/plan` end-to-end.
