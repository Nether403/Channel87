// Client-side data layer for the hotline caller feed. Talks to the Vercel
// serverless route at /api/callers (see api/callers.ts), which is the only part
// of the app backed by a live database (Neon).
//
// Supabase's browser SDK + realtime channel are gone; a Neon connection string
// can never live in the browser, so all DB access goes through the server route.
// The "live feed" effect is recreated with short polling + optimistic insert,
// which is indistinguishable from realtime at portfolio traffic.
//
// In keeping with the rest of the app, this never throws for the caller to crash
// on: if the signal can't be reached it reports `source: "archive"` and hands
// back the bundled archive-tape fixtures so the hotline still feels alive.

import { CALLERS_FIXTURE } from "@/lib/offlineFixtures";

export type Caller = {
  id: string;
  display_name: string;
  city: string | null;
  message: string;
  created_at: string;
};

export type CallersResult = {
  callers: Caller[];
  source: "live" | "archive";
};

// Fetch the latest call-ins, newest first, capped at `limit`. On any failure
// (no backend configured, network error, non-OK response, empty live feed) this
// resolves to `source: "archive"` with the bundled fixtures, so callers never
// have to special-case errors — the hotline always has something to show.
export async function fetchCallers(limit = 20): Promise<CallersResult> {
  const archive = (): CallersResult => ({
    callers: CALLERS_FIXTURE.slice(0, limit),
    source: "archive",
  });
  try {
    const res = await fetch("/api/callers");
    if (!res.ok) return archive();
    const data = (await res.json()) as Partial<CallersResult>;
    const live = Array.isArray(data.callers) ? (data.callers as Caller[]) : [];
    // A configured-but-empty live feed still counts as live (lines are just
    // quiet); only fall back to fixtures when the server itself reports archive.
    if (data.source === "live") {
      return { callers: live.slice(0, limit), source: "live" };
    }
    return archive();
  } catch {
    return archive();
  }
}

// Submit a new call-in. The server re-validates lengths. Returns the created
// row on success, or `{ caller: null }` on any failure so the form can lock
// itself and show an in-character error.
export async function submitCaller(input: {
  display_name: string;
  city?: string | null;
  message: string;
}): Promise<{ caller: Caller | null }> {
  try {
    const res = await fetch("/api/callers", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        display_name: input.display_name.slice(0, 60),
        city: input.city ? input.city.slice(0, 60) : null,
        message: input.message.slice(0, 280),
      }),
    });
    if (!res.ok) return { caller: null };
    const data = (await res.json()) as { caller?: Caller };
    return { caller: data.caller ?? null };
  } catch {
    return { caller: null };
  }
}
