// VHS·ORACLE — hotline caller feed (Vercel Edge Function, backed by Neon).
//
// This is the only piece of the app that talks to a live database. It replaces
// the old Supabase `callers` table + realtime channel:
//   GET  /api/callers  → latest call-ins (client polls this every few seconds)
//   POST /api/callers  → submit a new call-in (server-side length validation)
//
// The Neon connection string (DATABASE_URL) is full DB credentials and lives
// ONLY here, server-side — it never reaches the browser. Uses the one-shot
// neon() HTTP transport (no pool/connection to manage), which is the right fit
// for short serverless invocations.
//
// If DATABASE_URL is absent (e.g. local dev without a DB), GET returns an empty
// list and the client falls back to its bundled archive-tape fixtures, exactly
// like the rest of the app degrades.

import { neon } from "@neondatabase/serverless";

export const config = { runtime: "edge" };

const JSON_HEADERS = { "Content-Type": "application/json" };

type CallerRow = {
  id: string;
  display_name: string;
  city: string | null;
  message: string;
  created_at: string;
};

const sql = process.env.DATABASE_URL ? neon(process.env.DATABASE_URL) : null;

async function listCallers(): Promise<Response> {
  if (!sql) {
    // No DB configured — behave like an empty feed; the client shows fixtures.
    return new Response(JSON.stringify({ callers: [], source: "archive" }), {
      headers: JSON_HEADERS,
    });
  }
  try {
    const rows = (await sql`
      SELECT id, display_name, city, message, created_at
      FROM callers
      ORDER BY created_at DESC
      LIMIT 20
    `) as CallerRow[];
    return new Response(JSON.stringify({ callers: rows, source: "live" }), {
      headers: JSON_HEADERS,
    });
  } catch (err) {
    console.error("[callers] list error", err);
    // Surface as archive so the client keeps its fixtures rather than erroring.
    return new Response(JSON.stringify({ callers: [], source: "archive" }), {
      headers: JSON_HEADERS,
    });
  }
}

async function insertCaller(req: Request): Promise<Response> {
  if (!sql) {
    return new Response(
      JSON.stringify({ error: "lines down — no live signal configured" }),
      { status: 503, headers: JSON_HEADERS },
    );
  }

  let body: { display_name?: unknown; city?: unknown; message?: unknown };
  try {
    body = await req.json();
  } catch {
    return new Response(JSON.stringify({ error: "bad json" }), {
      status: 400,
      headers: JSON_HEADERS,
    });
  }

  // Server-side validation — re-implements the length checks that used to live
  // in the Supabase RLS INSERT policy.
  const displayName =
    typeof body.display_name === "string" ? body.display_name.trim() : "";
  const message = typeof body.message === "string" ? body.message.trim() : "";
  const cityRaw = typeof body.city === "string" ? body.city.trim() : "";
  const city = cityRaw.length > 0 ? cityRaw.slice(0, 60) : null;

  if (displayName.length < 1 || displayName.length > 60) {
    return new Response(
      JSON.stringify({ error: "display_name must be 1–60 chars" }),
      { status: 400, headers: JSON_HEADERS },
    );
  }
  if (message.length < 1 || message.length > 280) {
    return new Response(
      JSON.stringify({ error: "message must be 1–280 chars" }),
      { status: 400, headers: JSON_HEADERS },
    );
  }

  try {
    const [row] = (await sql`
      INSERT INTO callers (display_name, city, message)
      VALUES (${displayName.slice(0, 60)}, ${city}, ${message.slice(0, 280)})
      RETURNING id, display_name, city, message, created_at
    `) as CallerRow[];
    return new Response(JSON.stringify({ caller: row }), {
      status: 201,
      headers: JSON_HEADERS,
    });
  } catch (err) {
    console.error("[callers] insert error", err);
    return new Response(
      JSON.stringify({ error: "line dropped — try again when the signal returns" }),
      { status: 502, headers: JSON_HEADERS },
    );
  }
}

export default async function handler(req: Request): Promise<Response> {
  if (req.method === "GET") return listCallers();
  if (req.method === "POST") return insertCaller(req);
  return new Response(JSON.stringify({ error: "method not allowed" }), {
    status: 405,
    headers: JSON_HEADERS,
  });
}
