// =========================================================================
// CORE CONFIG & PLUGGABLE MODULE REGISTRY (core/config.js)
// Add any future module here — no core rewrite needed!
// =========================================================================
window.OWNER_CONFIG = {
  version: "1.0.0-modular",
  defaultMode: localStorage.getItem("raj_owner_mode") || "demo", // "demo" | "live"
  nodes: {
    skyEdge: localStorage.getItem("raj_node_sky") || "https://rwa.godarark224.workers.dev/edge",
    skySlug: localStorage.getItem("raj_node_slug") || "rwa",
    hp11: localStorage.getItem("raj_node_hp11") || "https://rwaweb-hp11.onrender.com",
    courseVault: localStorage.getItem("raj_node_cv") || "https://rwa-vault-api.uploder122.workers.dev",
    testVault: localStorage.getItem("raj_node_tv") || "https://pdfsownlaoder.onrender.com"
  },
  // Security keys match rwa-security.js / bp_rwa_sky.py / rwa_vault_api.js
  crypto: {
    hmacSecret: "RWA_HMAC_SHIELD_2026_ULTRA_KEY_22",
    aesSecret: "RWA_E2E_AES256_TUNNEL_2026_KEY_22"
  },
  // Registry of all pluggable full-screen modules
  modules: [
    { id: "dashboard", label: "Central Dashboard", icon: "👑", enabled: true },
    { id: "utr_list", label: "UTR Approvals", icon: "💳", enabled: true },
    { id: "users_list", label: "Users & HP11 Profiles", icon: "👥", enabled: true },
    { id: "coachings_list", label: "All Coachings", icon: "🏫", enabled: true },
    { id: "cloudflare_list", label: "Cloudflare Workers", icon: "☁️", enabled: true },
    { id: "mongodb_list", label: "MongoDB Shards & Quota", icon: "🍃", enabled: true },
    { id: "bots_list", label: "Telegram Bots", icon: "🤖", enabled: true },
    { id: "termux_list", label: "Termux Edge Fleet", icon: "📱", enabled: true },
    { id: "errors_list", label: "Command Centre Errors", icon: "🚨", enabled: true },
    { id: "audit_list", label: "Immutable Audit Trail", icon: "📜", enabled: true },
    { id: "creator_studio", label: "New Coaching / Platform Creator", icon: "⚡", enabled: true }
  ]
};
