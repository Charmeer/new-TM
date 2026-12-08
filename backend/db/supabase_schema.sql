-- TravelMind Supabase / Postgres Schema
-- Follows Supabase Postgres Best Practices:
--   - text, jsonb, timestamptz, double precision, integer
--   - composite index (user_id, created_at DESC) for user trip listing
--   - Row Level Security enabled so anon PostgREST keys cannot bypass backend

create table if not exists public.trips (
    id                   text primary key,
    user_id              text not null,
    city                 text not null,
    country              text not null,
    date_from            text not null,
    date_to              text not null,
    traveler_type        text not null,
    family_members       integer not null default 0,
    known_allergies      jsonb not null default '[]'::jsonb,
    transit_waypoints    jsonb not null default '[]'::jsonb,
    weather_json         jsonb,
    daily_budget         double precision not null default 3000.0,
    currency             text not null default 'INR',
    budget_tier          text not null default 'mid_range',
    budget_json          jsonb,
    travel_style         text not null default 'general',
    group_size           integer not null default 1,
    dietary_restrictions jsonb not null default '[]'::jsonb,
    cuisine_preferences  text not null default 'all',
    known_sensitivities  jsonb not null default '[]'::jsonb,
    native_language      text not null default 'English',
    phrases_needed       jsonb not null default '[]'::jsonb,
    created_at           timestamptz not null default now(),
    expires_at           text not null
);

create index if not exists idx_trips_user_created
    on public.trips (user_id, created_at desc);

create index if not exists idx_trips_expires_at
    on public.trips (expires_at);

alter table public.trips enable row level security;

create table if not exists public.agent_cache (
    key         text primary key,
    value       jsonb not null,
    expires_at  double precision not null,
    created_at  timestamptz not null default now(),
    prefix      text not null
);

create index if not exists idx_agent_cache_prefix
    on public.agent_cache (prefix);

create index if not exists idx_agent_cache_expires
    on public.agent_cache (expires_at);

alter table public.agent_cache enable row level security;
