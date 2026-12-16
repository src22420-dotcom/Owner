// =========================================================================
// REUSABLE 3D UI KIT, 2-STEP CONFIRM GATE & HAPTIC PRESS (core/ui-kit.js)
// =========================================================================
window.OwnerUI = (function() {
  let _confirmCallback = null;

  function esc(s) {
    return String(s ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function toast(msg, type = "info") {
    const stack = document.getElementById("ownerToastStack");
    if (!stack) return;
    const cols = {
      success: "bg-emerald-600 border-emerald-300/40",
      error: "bg-rose-600 border-rose-300/40",
      warning: "bg-amber-500 text-slate-950 border-amber-200/60",
      info: "bg-blue-600 border-sky-300/40"
    };
    const el = document.createElement("div");
    el.className = `pointer-events-auto px-3.5 py-2.5 rounded-2xl border font-black text-xs shadow-2xl ${cols[type] || cols.info}`;
    el.textContent = msg;
    stack.appendChild(el);
    setTimeout(() => {
      el.style.opacity = "0";
      el.style.transition = "opacity 0.22s";
      setTimeout(() => el.remove(), 230);
    }, 2600);
  }

  // Rule 4: Critical Action 2-Step Confirmation Gate
  function confirmCritical({ title, message, confirmLabel = "Yes, Confirm", danger = true, onConfirm }) {
    _confirmCallback = onConfirm;
    document.getElementById("cfTitle").textContent = title || "Confirm Critical Action";
    document.getElementById("cfMsg").textContent = message || "Kya aap aage badhna chahte hain?";
    const okBtn = document.getElementById("cfOkBtn");
    okBtn.textContent = confirmLabel;
    okBtn.className = `btn-3d flex-1 py-2.5 ${danger ? "b-rose" : "b-green"}`;
    document.getElementById("criticalConfirmGate").classList.add("show");
  }

  function closeConfirm() {
    _confirmCallback = null;
    document.getElementById("criticalConfirmGate")?.classList.remove("show");
  }

  function runConfirmedAction() {
    const fn = _confirmCallback;
    closeConfirm();
    if (typeof fn === "function") fn();
  }

  function toggle2DLite() {
    const on = document.body.classList.toggle("lite-2d");
    localStorage.setItem("raj_owner_2d_lite", on ? "1" : "0");
    toast(on ? "⚡ 2D Lite Mode ON" : "🧊 3D Ultra Mode ON", "info");
    window.SlideRouter.refresh();
  }

  function openModeConnectGate() {
    const cfg = window.OWNER_CONFIG.nodes;
    document.getElementById("liveSkyUrl").value = cfg.skyEdge;
    document.getElementById("liveSlug").value = cfg.skySlug;
    document.getElementById("liveHp11Url").value = cfg.hp11;
    document.getElementById("liveAdminKey").value = window.OwnerAPI.getAdminKey();
    document.getElementById("liveConnectGate").classList.add("show");
  }

  function closeModeConnectGate() {
    document.getElementById("liveConnectGate")?.classList.remove("show");
  }

  async function saveLiveConnection() {
    const sky = document.getElementById("liveSkyUrl").value.trim().replace(/\/+$/, "");
    const slug = document.getElementById("liveSlug").value.trim() || "rwa";
    const hp11 = document.getElementById("liveHp11Url").value.trim().replace(/\/+$/, "");
    const key = document.getElementById("liveAdminKey").value.trim();
    if (!key) return toast("Admin Master Key dalein!", "warning");

    window.OWNER_CONFIG.nodes.skyEdge = sky;
    window.OWNER_CONFIG.nodes.skySlug = slug;
    window.OWNER_CONFIG.nodes.hp11 = hp11;
    localStorage.setItem("raj_node_sky", sky);
    localStorage.setItem("raj_node_slug", slug);
    localStorage.setItem("raj_node_hp11", hp11);
    localStorage.setItem("raj_owner_mode", "live");
    window.OwnerAPI.setAdminKey(key);
    window.OwnerStore.state.mode = "live";

    toast("🔄 Live Backends se sync ho raha hai...", "info");
    await window.OwnerStore.syncFromLiveBackends();
    closeModeConnectGate();
    toast("🟢 Live Mode Connected!", "success");
    window.SlideRouter.refresh();
  }

  function switchToDemoMode() {
    localStorage.setItem("raj_owner_mode", "demo");
    window.OwnerStore.state.mode = "demo";
    closeModeConnectGate();
    toast("🧪 Demo Mode Active (Instant Preview)", "info");
    window.SlideRouter.refresh();
  }

  // Real physical 3D press hold + 10ms haptic click on Android
  (function init3dHaptics() {
    if (localStorage.getItem("raj_owner_2d_lite") === "1") document.body.classList.add("lite-2d");
    const SEL = ".folder-3d, .btn-3d, .card-3d.clickable, .row-3d.clickable";
    let el = null, ts = 0, tm = null;
    const rel = () => { if (tm) clearTimeout(tm); if (el) { el.classList.remove("pressed-3d"); el = null; } };
    document.addEventListener("pointerdown", (e) => {
      const t = e.target && e.target.closest ? e.target.closest(SEL) : null;
      if (!t || t.disabled) return;
      rel(); el = t; ts = Date.now(); t.classList.add("pressed-3d");
      try { if (navigator.vibrate) navigator.vibrate(10); } catch {}
    }, { passive: true });
    document.addEventListener("pointerup", () => {
      if (!el) return;
      const dt = Date.now() - ts;
      if (dt < 105) {
        const ref = el;
        tm = setTimeout(() => { ref.classList.remove("pressed-3d"); if (el === ref) el = null; }, 105 - dt);
      } else rel();
    }, { passive: true });
    document.addEventListener("pointercancel", rel, { passive: true });
  })();

  return { esc, toast, confirmCritical, closeConfirm, runConfirmedAction, toggle2DLite, openModeConnectGate, closeModeConnectGate, saveLiveConnection, switchToDemoMode };
})();
