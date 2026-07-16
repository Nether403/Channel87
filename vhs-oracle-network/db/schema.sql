-- VHS·ORACLE — Neon (Postgres) schema.
--
-- The app is static-first: tarot cards, hosts, schedule and commercials all
-- ship as bundled fixtures (src/lib/offlineFixtures.ts) with no database. The
-- ONLY live table is the hotline caller feed, read/written exclusively through
-- the server route at api/callers.ts using the Neon HTTP driver.
--
-- Apply once against your Neon database (psql, the Neon SQL editor, or
-- `neonctl`):
--   psql "$DATABASE_URL" -f db/schema.sql
--
-- There is no row-level security here (unlike the old Supabase setup): the Neon
-- connection string never reaches the browser, and all access goes through the
-- server route, which re-validates input. The length checks that used to live
-- in the RLS INSERT policy are enforced both here (CHECK constraints) and in
-- api/callers.ts.

CREATE TABLE IF NOT EXISTS callers (
  id           UUID        NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  display_name TEXT        NOT NULL,
  city         TEXT,
  message      TEXT        NOT NULL,
  created_at   TIMESTAMPTZ NOT NULL DEFAULT now(),

  CONSTRAINT callers_display_name_len CHECK (char_length(display_name) BETWEEN 1 AND 60),
  CONSTRAINT callers_message_len      CHECK (char_length(message) BETWEEN 1 AND 280),
  CONSTRAINT callers_city_len         CHECK (city IS NULL OR char_length(city) <= 60)
);

-- The feed is always queried newest-first with a small limit.
CREATE INDEX IF NOT EXISTS callers_created_at_idx ON callers (created_at DESC);
