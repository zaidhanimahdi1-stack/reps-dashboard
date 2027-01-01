// State API for the reps dashboard (Supabase Edge Function "state", verify_jwt = false).
//   GET  ?js=1  -> window.__SEED=<json>;   (loaded by index.html as a <script>)
//   GET         -> JSON state
//   PUT         -> save state. Header X-Write-Token must match the stored SHA-256 hash (table app_config, key write_token_sha256)
//                  or the optional env secret WRITE_TOKEN. Header X-Base-Ts = ts the page was loaded with (409 on mismatch).
// The very first save is allowed without a token ONLY while the table is empty (initial migration).
// Tables: app_state(id=1, ts, data jsonb), app_state_backups (last 20 versions), app_config; RLS on, no policies.
const URL_ = Deno.env.get("SUPABASE_URL")!;
const KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const TOKEN = Deno.env.get("WRITE_TOKEN") ?? "";
const CORS: Record<string, string> = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, PUT, OPTIONS",
  "Access-Control-Allow-Headers": "content-type, x-base-ts, x-write-token, authorization, apikey",
  "Access-Control-Max-Age": "86400",
};
const H = { apikey: KEY, Authorization: `Bearer ${KEY}`, "Content-Type": "application/json" };
const rest = (p: string, init: RequestInit = {}) => fetch(`${URL_}/rest/v1/${p}`, { ...init, headers: { ...H, ...(init.headers || {}) } });
const json = (o: unknown, status = 200, extra: Record<string, string> = {}) =>
  new Response(JSON.stringify(o), { status, headers: { ...CORS, "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store", ...extra } });
function same(a: string, b: string) {
  if (a.length !== b.length) return false;
  let d = 0;
  for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return d === 0;
}
async function tokenOk(tok: string) {
  if (!tok) return false;
  if (TOKEN && same(tok, TOKEN)) return true;
  const r = await rest("app_config?key=eq.write_token_sha256&select=value");
  const a = r.ok ? await r.json() : [];
  const h = a[0]?.value;
  if (!h) return false;
  const d = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(tok));
  const hex = [...new Uint8Array(d)].map((b) => b.toString(16).padStart(2, "0")).join("");
  return same(hex, h);
}
async function current() {
  const r = await rest("app_state?id=eq.1&select=ts,data");
  if (!r.ok) throw new Error("db");
  const a = await r.json();
  return a[0] || null;
}
Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: CORS });
  const u = new URL(req.url);
  try {
    if (req.method === "GET") {
      if (u.searchParams.get("health")) return json({ ok: true });
      const row = await current();
      const st = row ? { ...row.data, ts: +row.ts } : null;
      if (u.searchParams.get("js")) {
        return new Response("window.__SEED=" + (st ? JSON.stringify(st) : "null") + ";", {
          headers: { ...CORS, "Content-Type": "text/javascript; charset=utf-8", "Cache-Control": "no-store" },
        });
      }
      return st ? json(st) : json({ error: "empty" }, 404);
    }
    if (req.method === "PUT") {
      // read the whole body first so early error replies never leave a large upload hanging
      const raw = await req.text();
      const row = await current();
      const tok = req.headers.get("x-write-token") || "";
      const open = !row; // initial migration only
      if (!open && !(await tokenOk(tok))) return json({ error: "forbidden" }, 403);
      let body: any;
      try { body = JSON.parse(raw); } catch { return json({ error: "bad json" }, 400); }
      if (!body || typeof body !== "object" || !body.quarters || !Array.isArray(body.reps)) return json({ error: "invalid state" }, 400);
      if (row) {
        const base = +(req.headers.get("x-base-ts") || 0);
        if (base !== +row.ts) return json({ error: "conflict", ts: +row.ts }, 409);
      }
      const ts = Math.max(Date.now(), row ? +row.ts + 1 : 0);
      body.ts = ts;
      if (!row) {
        const r = await rest("app_state", { method: "POST", headers: { Prefer: "return=minimal" }, body: JSON.stringify({ id: 1, ts, data: body }) });
        if (!r.ok) return json({ error: "db" }, 500);
        return json({ ok: true, ts });
      }
      const r = await rest(`app_state?id=eq.1&ts=eq.${row.ts}`, {
        method: "PATCH", headers: { Prefer: "return=representation" },
        body: JSON.stringify({ ts, data: body, updated_at: new Date().toISOString() }),
      });
      if (!r.ok) return json({ error: "db" }, 500);
      const upd = await r.json();
      if (!upd.length) return json({ error: "conflict" }, 409);
      // keep the last 20 previous versions
      const b = await rest("app_state_backups", { method: "POST", headers: { Prefer: "return=representation" }, body: JSON.stringify({ ts: row.ts, data: row.data }) });
      if (b.ok) { const n = (await b.json())[0]?.n; if (n) await rest(`app_state_backups?n=lt.${n - 19}`, { method: "DELETE" }); }
      return json({ ok: true, ts });
    }
    return json({ error: "method" }, 405);
  } catch (_e) {
    return json({ error: "server" }, 500);
  }
});
