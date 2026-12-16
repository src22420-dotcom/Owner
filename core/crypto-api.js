// =========================================================================
// E2E ENCRYPTED MULTI-NODE API CLIENT (core/crypto-api.js)
// Connects safely to Sky Backend, HP11, Course Vault & Test Vault
// =========================================================================
window.OwnerAPI = (function() {
  function getAdminKey() {
    return sessionStorage.getItem("raj_owner_admin_key") || localStorage.getItem("sky_adm_key") || "";
  }

  function setAdminKey(k) {
    if (k) {
      sessionStorage.setItem("raj_owner_admin_key", k.trim());
      localStorage.setItem("sky_adm_key", k.trim());
    } else {
      sessionStorage.removeItem("raj_owner_admin_key");
      localStorage.removeItem("sky_adm_key");
    }
  }

  function decryptEnvelope(json) {
    if (!json || typeof json !== "object" || typeof json.enc !== "string" || typeof CryptoJS === "undefined") {
      return json;
    }
    try {
      const parts = json.enc.split(":");
      if (parts.length < 2) return json;
      const iv = CryptoJS.enc.Base64.parse(parts[0]);
      const ct = CryptoJS.enc.Base64.parse(parts.slice(1).join(":"));
      const key = CryptoJS.SHA256(window.OWNER_CONFIG.crypto.aesSecret);
      const dec = CryptoJS.AES.decrypt({ ciphertext: ct }, key, {
        iv, mode: CryptoJS.mode.CBC, padding: CryptoJS.pad.Pkcs7
      });
      return JSON.parse(dec.toString(CryptoJS.enc.Utf8));
    } catch {
      return json;
    }
  }

  function encryptEnvelope(obj) {
    if (typeof CryptoJS === "undefined") return obj;
    const iv = CryptoJS.lib.WordArray.random(16);
    const key = CryptoJS.SHA256(window.OWNER_CONFIG.crypto.aesSecret);
    const enc = CryptoJS.AES.encrypt(JSON.stringify(obj || {}), key, {
      iv, mode: CryptoJS.mode.CBC, padding: CryptoJS.pad.Pkcs7
    });
    return {
      enc: `${CryptoJS.enc.Base64.stringify(iv)}:${CryptoJS.enc.Base64.stringify(enc.ciphertext)}`,
      v: 1
    };
  }

  async function signedGet(fullUrl) {
    try {
      const u = new URL(fullUrl);
      const ts = String(Math.floor(Date.now() / 1000));
      const sig = typeof CryptoJS !== "undefined"
        ? CryptoJS.HmacSHA256(`GET:${u.pathname}:${ts}:`, window.OWNER_CONFIG.crypto.hmacSecret).toString(CryptoJS.enc.Hex).toLowerCase()
        : "";
      const t0 = performance.now();
      const r = await fetch(fullUrl, {
        headers: { "X-RWA-Ts": ts, "X-RWA-Sign": sig, "X-RWA-Enc": "1", "X-RWA-Device": "owner_center_v1" },
        cache: "no-store"
      });
      const raw = await r.json().catch(() => null);
      return { ok: r.ok, status: r.status, ms: Math.round(performance.now() - t0), data: decryptEnvelope(raw) };
    } catch (e) {
      return { ok: false, status: 0, ms: 0, data: null, error: String(e) };
    }
  }

  async function skyAdmin(path, method = "GET", body = null) {
    const base = window.OWNER_CONFIG.nodes.skyEdge.replace(/\/+$/, "");
    const sep = path.includes("?") ? "&" : "?";
    const fullUrl = `${base}${path}${sep}_e=1`;
    const headers = { "X-Raj-Admin-Key": getAdminKey(), Accept: "application/json" };
    const opts = { method, headers, cache: "no-store" };
    if (body !== null && method !== "GET") {
      headers["Content-Type"] = "application/json";
      opts.body = JSON.stringify(encryptEnvelope(body));
    }
    try {
      const t0 = performance.now();
      const r = await fetch(fullUrl, opts);
      const raw = await r.json().catch(() => ({ ok: false, message: `HTTP ${r.status}` }));
      const data = decryptEnvelope(raw);
      return { ok: r.ok && data && data.ok !== false, status: r.status, ms: Math.round(performance.now() - t0), data };
    } catch (e) {
      return { ok: false, status: 0, ms: 0, data: { ok: false, message: String(e) } };
    }
  }

  function decodeJwtMeta(jwtStr) {
    try {
      const clean = String(jwtStr || "").trim().replace(/^Bearer\s+/i, "");
      const parts = clean.split(".");
      if (parts.length < 2) return null;
      let b64 = parts[1].replace(/-/g, "+").replace(/_/g, "/");
      const pad = b64.length % 4;
      if (pad === 2) b64 += "==";
      else if (pad === 3) b64 += "=";
      else if (pad === 1) return null;
      const p = JSON.parse(decodeURIComponent(atob(b64).split("").map(c => "%" + ("00" + c.charCodeAt(0).toString(16)).slice(-2)).join("")));
      const exp = p.exp ? Number(p.exp) : 0;
      const expired = exp ? (Date.now() / 1000) > (exp - 30) : false;
      const expStr = exp ? new Date(exp * 1000).toLocaleString("en-IN", { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" }) : "Active";
      return { uid: String(p.sub || p.id || p.userid || p.user_id || ""), name: p.name || p.fullName || "", email: p.email || "", expired, expStr };
    } catch { return null; }
  }

  return { getAdminKey, setAdminKey, decryptEnvelope, encryptEnvelope, signedGet, skyAdmin, decodeJwtMeta };
})();
