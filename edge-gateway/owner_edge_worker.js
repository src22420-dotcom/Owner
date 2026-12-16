// RAJ UNIVERSAL OWNER CENTER — CLOUDFLARE EDGE GATEWAY WORKER
// Bindings (Optional): OWNER_KV (KV Namespace)
// Env Vars: CORE_API_ORIGIN (e.g. https://your-owner-core.onrender.com), EDGE_ALLOWED_ORIGIN (e.g. *)

function cors(origin) {
  return {
    "Access-Control-Allow-Origin": origin || "*",
    "Access-Control-Allow-Methods": "GET, POST, PUT, PATCH, DELETE, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type, Authorization, X-Owner-Key, X-Raj-Admin-Key, X-RWA-Ts, X-RWA-Sign, X-RWA-Enc, X-RWA-Device, X-Idempotency-Key",
    "Access-Control-Expose-Headers": "X-Edge-Node, X-RWA-Encrypted",
    "Cache-Control": "no-store"
  };
}

export default {
  async fetch(request, env) {
    const allowedOrigin = (env && env.EDGE_ALLOWED_ORIGIN) || "*";
    if (request.method === "OPTIONS") {
      return new Response(null, { status: 204, headers: cors(allowedOrigin) });
    }

    const url = new URL(request.url);
    const originBase = ((env && env.CORE_API_ORIGIN) || "").replace(/\/+$/, "");

    if (url.pathname === "/edge/health") {
      return new Response(JSON.stringify({
        ok: true,
        node: "raj-owner-edge-worker",
        core_configured: Boolean(originBase),
        kv_bound: Boolean(env && env.OWNER_KV),
        ts: Math.floor(Date.now() / 1000)
      }), { status: 200, headers: { "Content-Type": "application/json", ...cors(allowedOrigin) } });
    }

    if (!originBase) {
      return new Response(JSON.stringify({ ok: false, message: "Set CORE_API_ORIGIN in Cloudflare Worker Variables" }), {
        status: 500, headers: { "Content-Type": "application/json", ...cors(allowedOrigin) }
      });
    }

    const forwardPath = url.pathname.replace(/^\/edge/, "") || "/";
    const targetUrl = `${originBase}${forwardPath}${url.search}`;

    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 15000);
    try {
      const upstream = await fetch(targetUrl, {
        method: request.method,
        headers: request.headers,
        body: ["GET", "HEAD"].includes(request.method) ? undefined : request.body,
        signal: ctrl.signal
      });
      const h = new Headers(upstream.headers);
      for (const [k, v] of Object.entries(cors(allowedOrigin))) h.set(k, v);
      h.set("X-Edge-Node", "cloudflare-owner-gateway");
      return new Response(upstream.body, { status: upstream.status, headers: h });
    } catch (e) {
      return new Response(JSON.stringify({ ok: false, message: "Core API unreachable / waking up", detail: String(e) }), {
        status: 502, headers: { "Content-Type": "application/json", ...cors(allowedOrigin) }
      });
    } finally {
      clearTimeout(timer);
    }
  }
};
