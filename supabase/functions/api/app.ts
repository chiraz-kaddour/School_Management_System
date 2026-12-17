// Request handler for the "api" Edge Function (router + CORS + error mapping).
import { Ctx, fail, HttpError, ROUTES } from "./lib/core.ts";
import "./routes/auth.ts";
import "./routes/people.ts";
import "./routes/academics.ts";
import "./routes/attendance.ts";
import "./routes/learning.ts";
import "./routes/comms.ts";
import "./routes/portal.ts";
import "./routes/dashboard.ts";
import "./routes/finance.ts";

const cors = {
  "Access-Control-Allow-Origin": Deno.env.get("ALLOWED_ORIGIN") || "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
  "Vary": "Origin",
};

function json(status: number, data: unknown): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: { ...cors, "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff" },
  });
}

// deno-lint-ignore no-explicit-any
function dbErrorToHttp(e: any): HttpError | null {
  const code = e?.code;
  const msg = String(e?.message ?? "");
  if (code === "23503") {
    return msg.includes("update or delete on table")
      ? new HttpError(409, "This record is still used elsewhere (students, lessons, grades...) and cannot be deleted.")
      : new HttpError(422, "The selected related record does not exist.");
  }
  if (code === "23505") return new HttpError(409, "A record with the same value already exists.");
  if (code === "23514" || code === "22P02" || code === "22007" || code === "22003") return new HttpError(422, "One of the values is not valid.");
  return null;
}

export async function handle(req: Request): Promise<Response> {
  if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: cors });
  try {
    const url = new URL(req.url);
    const m = /^(?:\/functions\/v1)?\/api(?:\/(.*))?$/.exec(url.pathname);
    const path = (m?.[1] ?? url.pathname.replace(/^\/+/, "")).replace(/\/+$/, "");
    const c = new Ctx(req, url);
    let methodMatched = false;
    for (const [method, pattern, handler] of ROUTES) {
      const mm = pattern.exec(path);
      if (!mm) continue;
      if (method !== req.method) { methodMatched = true; continue; }
      const reply = await handler(c, mm.slice(1));
      return json(reply.status, reply.data);
    }
    fail(methodMatched ? "Method not allowed." : "Endpoint not found.", methodMatched ? 405 : 404);
  } catch (e) {
    if (e instanceof HttpError) return json(e.status, { error: e.message, ...e.extra });
    const mapped = dbErrorToHttp(e);
    if (mapped) return json(mapped.status, { error: mapped.message });
    console.error("Wahiba API error:", e);
    return json(500, { error: "Unexpected server error." });
  }
}
