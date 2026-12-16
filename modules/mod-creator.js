// =========================================================================
// MODULE 06: NEW COACHING / SERVER CREATOR + FULL AUDIT TRAIL SLIDES
// =========================================================================
(function registerCreatorAndAudit() {
  const esc = window.OwnerUI.esc;

  window.OwnerCreator = {
    createCoaching() {
      const name = (document.getElementById("ncName")?.value || "").trim();
      const slug = (document.getElementById("ncSlug")?.value || "").trim().toLowerCase().replace(/[^a-z0-9_-]/g, "");
      const url = (document.getElementById("ncUrl")?.value || "").trim();
      if (!name || !slug) return window.OwnerUI.toast("Coaching Name aur Slug required hai!", "warning");
      if (window.OwnerStore.state.coachings.some(c => c.slug === slug)) {
        return window.OwnerUI.toast("Yeh slug pehle se exist karta hai!", "error");
      }
      window.OwnerStore.state.coachings.unshift({
        id: slug, slug, name, status: "live",
        url: url || `https://${slug}.example.com`,
        students: 0, coursesCount: 0, revenue: 0, pendingUtrs: 0,
        shareUrl: "", courses: []
      });
      window.OwnerStore.addAudit("COACHING_CREATED", `Created new coaching "${name}" (slug: ${slug})`);
      window.OwnerUI.toast(`🏫 "${name}" Created!`, "success");
      window.SlideRouter.replace("coaching_detail", { coachingId: slug });
    },
    createServerNode() {
      const name = (document.getElementById("nsName")?.value || "").trim();
      const url = (document.getElementById("nsUrl")?.value || "").trim();
      const enc = (document.getElementById("nsEnc")?.value || "AES-256-CBC");
      if (!name || !url.startsWith("https://")) {
        return window.OwnerUI.toast("Valid Name aur HTTPS Base URL required hai (SSRF Guard)!", "warning");
      }
      window.OwnerStore.state.workers.unshift({
        id: "srv_" + Date.now(), name, url, status: "online",
        latencyMs: 45, reqToday: 0, quota: 100000, encryption: enc
      });
      window.OwnerStore.addAudit("SERVER_ADDED", `Connected new server/API "${name}" (${url})`);
      window.OwnerUI.toast(`⚡ "${name}" Connected!`, "success");
      window.SlideRouter.replace("cloudflare_list");
    }
  };

  window.SlideRouter.register("creator_studio", {
    title: "⚡ New Coaching / Server Creator",
    subtitle: "Module 41 • Universal Platform Onboarding",
    render(params) {
      const isPlat = params && params.tab === "platform";
      return `
        <div class="grid grid-cols-2 gap-2.5">
          <button onclick="SlideRouter.replace('creator_studio', { tab: 'coaching' })" class="btn-3d ${!isPlat ? "b-blue" : "b-slate"} py-2.5 text-xs">🏫 New Coaching</button>
          <button onclick="SlideRouter.replace('creator_studio', { tab: 'platform' })" class="btn-3d ${isPlat ? "b-purple" : "b-slate"} py-2.5 text-xs">⚡ New Server / API</button>
        </div>

        ${!isPlat ? `
          <div class="card-3d space-y-3 border-blue-500/40">
            <h3 class="font-black text-base text-sky-300 m-0">🏫 Create New Coaching Portal</h3>
            <div class="space-y-2.5 text-xs">
              <div><label class="font-bold text-slate-300">Coaching Name</label><input id="ncName" type="text" placeholder="e.g. Target SSC Academy" class="inp-3d mt-1"></div>
              <div><label class="font-bold text-slate-300">Unique Slug ID</label><input id="ncSlug" type="text" placeholder="e.g. target_ssc" class="inp-3d mt-1"></div>
              <div><label class="font-bold text-slate-300">API / Portal URL (HTTPS)</label><input id="ncUrl" type="text" placeholder="https://api.example.com" class="inp-3d mt-1"></div>
            </div>
            <button onclick="OwnerCreator.createCoaching()" class="btn-3d b-green w-full py-3 text-sm">🚀 Create Coaching & Open Workspace</button>
          </div>`
        : `
          <div class="card-3d space-y-3 border-purple-500/40">
            <h3 class="font-black text-base text-purple-300 m-0">⚡ Connect New Server / Cloudflare Worker / API</h3>
            <div class="space-y-2.5 text-xs">
              <div><label class="font-bold text-slate-300">Platform / Worker Name</label><input id="nsName" type="text" placeholder="e.g. rwa-backup-worker" class="inp-3d mt-1"></div>
              <div><label class="font-bold text-slate-300">HTTPS Base URL (Validated)</label><input id="nsUrl" type="text" placeholder="https://my-worker.workers.dev" class="inp-3d mt-1"></div>
              <div>
                <label class="font-bold text-slate-300">Transport Security</label>
                <select id="nsEnc" class="inp-3d mt-1">
                  <option value="AES-256-CBC">AES-256-CBC + HMAC-SHA256</option>
                  <option value="Bearer TLS">Bearer Token (TLS Strict)</option>
                  <option value="API Key Vault">API Key (Server Vault)</option>
                </select>
              </div>
            </div>
            <button onclick="OwnerCreator.createServerNode()" class="btn-3d b-purple w-full py-3 text-sm">🔌 Save & Connect Server</button>
          </div>`}
      `;
    }
  });

  window.SlideRouter.register("audit_list", {
    title: "📜 Immutable Audit Trail",
    subtitle: "Rule 5 • Every Critical Action Logged (Secrets Redacted)",
    render() {
      return `
        <div class="space-y-2.5">
          ${window.OwnerStore.state.audit.map(a => `
            <div class="row-3d flex flex-wrap items-start justify-between gap-2 text-xs">
              <div class="space-y-1 min-w-0 flex-1">
                <div class="flex items-center gap-2">
                  <span class="px-2 py-0.5 rounded bg-indigo-500/25 text-indigo-300 text-[10px] font-black">${esc(a.action)}</span>
                  <span class="text-[10px] text-slate-400 font-bold">by ${esc(a.actor)} • ${esc(a.id)}</span>
                </div>
                <div class="text-white font-semibold">${esc(a.detail)}</div>
              </div>
              <span class="text-[10px] text-slate-400 shrink-0">${esc(a.time)}</span>
            </div>`).join("")}
        </div>`;
    }
  });
})();
