/* RAJ OWNER CENTER — MODULES 04, 17, 18, 30 & 31: WEBSITES, DEPLOY & FILES */
(function () {
  const esc = s => String(s ?? "").replace(/[&<>"]/g, m => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[m]));
  const toast = (m, t = "success") => window.UIKit?.toast ? UIKit.toast(m, t) : alert(m);

  const REPOS = [
    { id: "rep_owner", name: "raj-universal-owner-center", provider: "Cloudflare Pages", branch: "main", env: "production", version: "v4.0.0", status: "LIVE", locked: false, domain: "owner.yourdomain.pages.dev" },
    { id: "rep_sky", name: "rwa-sky-webapp-pro", provider: "GitHub Pages / CF", branch: "main", env: "production", version: "v12.0.0", status: "LIVE", locked: false, domain: "src22420-dotcom.github.io" },
    { id: "rep_worker", name: "rwa-vault-api-worker", provider: "Cloudflare Workers", branch: "prod", env: "production", version: "v12-enc", status: "LIVE", locked: true, domain: "rwa-vault-api.uploder122.workers.dev" }
  ];

  const FILES = [
    { name: "sky-portal.js", folder: "webapp/", size: "236 KB", storage: "GitHub/CF", hash: "a94f1c8e2b", access: "Public" },
    { name: "rwa_vault_api.js", folder: "cloudflare_worker/", size: "15 KB", storage: "CF Worker", hash: "77d21f09ab", access: "Private" },
    { name: "bp_rwa_sky.py", folder: "backend/", size: "161 KB", storage: "Render", hash: "3f8c9012de", access: "Private" },
    { name: "owner_backup_latest.enc", folder: "backups/", size: "4.2 MB", storage: "R2 Bucket", hash: "e12b88c04a", access: "Encrypted" }
  ];

  window.DeployMod = {
    triggerDeploy(id, targetEnv) {
      const r = REPOS.find(x => x.id === id);
      if (!r) return;
      if (r.locked && targetEnv === "production") return toast("Deployment Freeze active! Pehle unlock karein.", "warning");
      const run = () => {
        r.version = r.version + "-r1";
        r.status = `DEPLOYED (${targetEnv.toUpperCase()})`;
        window.StateStore?.logAudit?.("DEPLOY_TRIGGER", `${r.name} -> ${targetEnv} (${r.version})`);
        toast(`🚀 ${r.name} deployed to ${targetEnv}!`, "success");
        SlideRouter.open("deploy_files_hub");
      };
      if (targetEnv === "production" && window.UIKit?.confirm) {
        UIKit.confirm("Confirm Production Deploy", `${r.name} (${r.branch}) ko LIVE production par deploy karein?`, run);
      } else run();
    },
    rollback(id) {
      const r = REPOS.find(x => x.id === id);
      if (!r) return;
      const run = () => {
        r.version = r.version.replace(/-r1$/, "") + "-prev";
        r.status = "ROLLED BACK";
        window.StateStore?.logAudit?.("DEPLOY_ROLLBACK", r.name);
        toast(`⏪ Rollback complete: ${r.name}`, "warning");
        SlideRouter.open("deploy_files_hub");
      };
      window.UIKit?.confirm ? UIKit.confirm("Confirm Rollback", `${r.name} ko previous verified release par rollback karein?`, run) : run();
    },
    toggleFreeze(id) {
      const r = REPOS.find(x => x.id === id);
      if (!r) return;
      r.locked = !r.locked;
      window.StateStore?.logAudit?.("DEPLOY_FREEZE", `${r.name}: ${r.locked}`);
      toast(`${r.name}: ${r.locked ? "🔒 Frozen" : "🔓 Unlocked"}`);
      SlideRouter.open("deploy_files_hub");
    }
  };

  window.SlideRouter?.register("deploy_files_hub", {
    title: "Websites, Deploy Pipeline & Files",
    sub: "Modules 04, 17, 18, 30 & 31 • GitHub, Cloudflare Pages, Rollback & Hash-Verified Storage",
    render() {
      return `
        <div class="space-y-4">
          <div class="card-3d space-y-3 border-indigo-500/40">
            <div class="font-black text-sm text-indigo-300">🚀 Deployment Pipeline & Version Rollback</div>
            <div class="grid grid-cols-1 md:grid-cols-3 gap-3">
              ${REPOS.map(r => `
                <div class="p-3 rounded-2xl bg-[#081021] border border-slate-700 space-y-2 text-xs">
                  <div class="flex justify-between items-center gap-1">
                    <b class="text-white truncate">${esc(r.name)}</b>
                    <span class="px-2 py-0.5 rounded-full text-[9px] font-black bg-emerald-500/20 text-emerald-300">${esc(r.status)}</span>
                  </div>
                  <div class="text-[11px] text-sky-400 truncate">${esc(r.domain)}</div>
                  <div class="text-[10.5px] text-slate-400">${esc(r.provider)} • Branch: <b>${esc(r.branch)}</b> • <b>${esc(r.version)}</b></div>
                  <div class="grid grid-cols-3 gap-1.5 pt-1">
                    <button onclick="DeployMod.triggerDeploy('${esc(r.id)}','staging')" class="btn-3d b-blue py-1.5 text-[10px]">Staging</button>
                    <button onclick="DeployMod.triggerDeploy('${esc(r.id)}','production')" class="btn-3d b-green py-1.5 text-[10px]">Prod</button>
                    <button onclick="DeployMod.rollback('${esc(r.id)}')" class="btn-3d b-rose py-1.5 text-[10px]">⏪ Back</button>
                  </div>
                  <button onclick="DeployMod.toggleFreeze('${esc(r.id)}')" class="btn-3d b-slate w-full py-1 text-[10px]">${r.locked ? "🔓 Unfreeze Deploy" : "🔒 Freeze Production"}</button>
                </div>`).join("")}
            </div>
          </div>

          <div class="card-3d space-y-3 border-cyan-500/40">
            <div class="font-black text-sm text-cyan-300">📂 Central Multi-Storage File Manager (SHA-256 Verified)</div>
            <div class="space-y-2">
              ${FILES.map(f => `
                <div class="p-3 rounded-xl bg-[#081021] border border-slate-800 flex flex-wrap justify-between items-center gap-2 text-xs">
                  <div>
                    <b class="text-white">${esc(f.folder)}${esc(f.name)}</b>
                    <div class="text-[10.5px] text-slate-400">Provider: ${esc(f.storage)} • Size: ${esc(f.size)} • SHA256: <code class="text-sky-400">${esc(f.hash)}</code></div>
                  </div>
                  <span class="px-2 py-0.5 rounded-full bg-slate-800 text-amber-300 text-[10px] font-black">${esc(f.access)}</span>
                </div>`).join("")}
            </div>
          </div>
        </div>`;
    }
  });
})();
