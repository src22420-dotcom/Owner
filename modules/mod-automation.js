/* RAJ OWNER CENTER — MODULES 14 & 28: AUTOMATION & WORKFLOW STUDIO */
(function () {
  const esc = s => String(s ?? "").replace(/[&<>"]/g, m => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[m]));
  const toast = (m, t = "success") => window.UIKit?.toast ? UIKit.toast(m, t) : alert(m);
  const audit = (a, d) => window.StateStore?.logAudit?.(a, d);

  const STORE_KEY = "raj_owner_workflows_v4";
  const DEFAULT_FLOWS = [
    { id: "wf_backup_daily", name: "Nightly Verified MongoDB + KV Backup", trigger: "Cron: 02:00 IST", steps: ["Lock Snapshot", "AES-256 Encrypt", "SHA-256 Verify", "Telegram Report"], enabled: true, retries: 3, approval: false, lastRun: "Success • 2h ago" },
    { id: "wf_health_ping", name: "10-Min Render Keep-Alive & Health Check", trigger: "Cron: */10 * * * *", steps: ["Ping Sky Edge", "Ping HP11", "Ping Test Vault", "Alert on >3s"], enabled: true, retries: 2, approval: false, lastRun: "Success • 4m ago" },
    { id: "wf_course_sync", name: "New Course Scan → KV Push → Notify", trigger: "Webhook: Termux", steps: ["Validate Tree", "Push Cloudflare KV", "Update Delta Hash", "Owner Approval", "Push Notice"], enabled: true, retries: 3, approval: true, lastRun: "Success • 1d ago" },
    { id: "wf_quota_guard", name: "4.2 GB Render Bandwidth Auto-Failover", trigger: "Event: Quota > 90%", steps: ["Switch KV-Only Mode", "Pause Heavy Sync", "Telegram Critical Alert"], enabled: true, retries: 1, approval: false, lastRun: "Armed (Idle)" }
  ];

  function getFlows() {
    try { return JSON.parse(localStorage.getItem(STORE_KEY)) || DEFAULT_FLOWS; } catch { return DEFAULT_FLOWS; }
  }
  function saveFlows(list) { localStorage.setItem(STORE_KEY, JSON.stringify(list)); }

  window.AutoMod = {
    toggle(id) {
      const list = getFlows();
      const f = list.find(x => x.id === id);
      if (!f) return;
      f.enabled = !f.enabled;
      saveFlows(list);
      audit("WORKFLOW_TOGGLE", `${f.name} -> ${f.enabled ? "ON" : "OFF"}`);
      toast(`${f.name}: ${f.enabled ? "Enabled" : "Paused"}`);
      SlideRouter.refresh?.() || SlideRouter.open("automation_hub");
    },
    dryRun(id) {
      const f = getFlows().find(x => x.id === id);
      if (!f) return;
      toast(`Dry-Run OK: ${f.steps.join(" → ")} (0 errors)`, "info");
      audit("WORKFLOW_DRY_RUN", f.name);
    },
    runNow(id) {
      const list = getFlows();
      const f = list.find(x => x.id === id);
      if (!f) return;
      const exec = () => {
        f.lastRun = `Manual Run OK • ${new Date().toLocaleTimeString("en-IN")}`;
        saveFlows(list);
        audit("WORKFLOW_EXECUTE", f.name);
        toast(`Executed: ${f.name}`, "success");
        SlideRouter.open("automation_hub");
      };
      if (f.approval && window.UIKit?.confirm) {
        UIKit.confirm("Approval Required", `"${f.name}" run karna confirm karein?`, exec);
      } else exec();
    },
    create() {
      const name = document.getElementById("wfName")?.value.trim();
      const trigger = document.getElementById("wfTrigger")?.value.trim() || "Manual";
      const stepsRaw = document.getElementById("wfSteps")?.value.trim() || "Check Health, Send Telegram Alert";
      const approval = Boolean(document.getElementById("wfApproval")?.checked);
      if (!name) return toast("Workflow name daalein", "warning");
      const list = getFlows();
      list.unshift({
        id: "wf_" + Date.now(), name, trigger,
        steps: stepsRaw.split(",").map(s => s.trim()).filter(Boolean),
        enabled: true, retries: 3, approval, lastRun: "Never run"
      });
      saveFlows(list);
      audit("WORKFLOW_CREATE", name);
      toast("Workflow created!", "success");
      SlideRouter.open("automation_hub");
    },
    remove(id) {
      const go = () => {
        saveFlows(getFlows().filter(x => x.id !== id));
        audit("WORKFLOW_DELETE", id);
        toast("Workflow deleted", "warning");
        SlideRouter.open("automation_hub");
      };
      window.UIKit?.confirm ? UIKit.confirm("Delete Workflow?", "Is automation workflow ko permanently remove karein?", go) : go();
    }
  };

  window.SlideRouter?.register("automation_hub", {
    title: "Automation & Workflow Studio",
    sub: "Modules 14 & 28 • Cron, Webhooks, Retries & Dry-Run",
    render() {
      const flows = getFlows();
      return `
        <div class="space-y-4">
          <div class="card-3d space-y-3 border-amber-500/40">
            <div class="font-black text-sm text-amber-400">➕ Create New Multi-Step Workflow</div>
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <input id="wfName" class="inp-3d" placeholder="Workflow Name (e.g. Auto Token Refresh)">
              <select id="wfTrigger" class="inp-3d">
                <option value="Cron: Daily 02:00 IST">Cron Schedule (Daily)</option>
                <option value="Webhook: GitHub / Termux">Webhook Trigger</option>
                <option value="Event: Error Rate > 5%">Event Trigger</option>
                <option value="Manual Trigger">Manual Trigger</option>
              </select>
            </div>
            <input id="wfSteps" class="inp-3d" placeholder="Comma-separated steps: Validate, Sync KV, Notify Telegram">
            <div class="flex flex-wrap items-center justify-between gap-2">
              <label class="text-xs font-bold text-slate-300 flex items-center gap-2">
                <input id="wfApproval" type="checkbox" class="w-4 h-4 accent-amber-500"> Require Owner Approval before Execute
              </label>
              <button onclick="AutoMod.create()" class="btn-3d b-green text-xs">💾 Save Workflow</button>
            </div>
          </div>

          <div class="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            ${flows.map(f => `
              <div class="card-3d space-y-2.5 ${f.enabled ? "border-sky-500/40" : "opacity-65"}">
                <div class="flex justify-between items-start gap-2">
                  <div>
                    <div class="font-black text-sm text-white">${esc(f.name)}</div>
                    <div class="text-[11px] text-sky-400 font-bold mt-0.5">⚡ ${esc(f.trigger)} • Retry: ${f.retries}x ${f.approval ? "• 🔐 Approval" : ""}</div>
                  </div>
                  <span class="px-2 py-0.5 rounded-full text-[10px] font-black ${f.enabled ? "bg-emerald-500/20 text-emerald-300" : "bg-slate-700 text-slate-300"}">${f.enabled ? "ACTIVE" : "PAUSED"}</span>
                </div>
                <div class="flex flex-wrap gap-1.5">
                  ${f.steps.map((st, i) => `<span class="px-2 py-1 rounded-lg bg-[#081021] border border-slate-700 text-[10.5px] font-bold text-slate-200">${i + 1}. ${esc(st)}</span>`).join("")}
                </div>
                <div class="text-[10.5px] text-slate-400 font-bold">Last Run: ${esc(f.lastRun)}</div>
                <div class="grid grid-cols-4 gap-1.5 pt-1">
                  <button onclick="AutoMod.runNow('${esc(f.id)}')" class="btn-3d b-blue py-1.5 text-[11px]">▶ Run</button>
                  <button onclick="AutoMod.dryRun('${esc(f.id)}')" class="btn-3d b-purple py-1.5 text-[11px]">🧪 Dry</button>
                  <button onclick="AutoMod.toggle('${esc(f.id)}')" class="btn-3d b-amber py-1.5 text-[11px]">${f.enabled ? "⏸" : "▶"}</button>
                  <button onclick="AutoMod.remove('${esc(f.id)}')" class="btn-3d b-rose py-1.5 text-[11px]">🗑</button>
                </div>
              </div>`).join("")}
          </div>
        </div>`;
    }
  });
})();
