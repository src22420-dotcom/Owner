/* RAJ OWNER CENTER — ALL 41 MODULES (1,120 FEATURES) LIVE REGISTRY & LAUNCHER */
(function () {
  const esc = s => String(s ?? "").replace(/[&<>"]/g, m => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[m]));
  const MODS = [
    ["01", "Platform Management", "001–030", "platforms_registry"],
    ["02", "Connector Management", "031–060", "platforms_registry"],
    ["03", "Coaching Management", "061–090", "coachings_list"],
    ["04", "Website Management", "091–125", "deploy_files_hub"],
    ["05", "Server Management", "126–155", "monitoring_hub"],
    ["06", "Cloudflare Management", "156–185", "cloudflare_list"],
    ["07", "Termux Worker Management", "186–215", "termux_list"],
    ["08", "Test Series Management", "216–250", "tests_hub"],
    ["09", "User Management", "251–275", "users_list"],
    ["10", "Owner Super Control", "276–300", "dashboard"],
    ["11", "API Management", "301–323", "platforms_registry"],
    ["12", "Database Management", "324–343", "mongodb_list"],
    ["13", "Security Management", "344–365", "security_hub"],
    ["14", "Automation System", "366–385", "automation_hub"],
    ["15", "Monitoring & Analytics", "386–410", "monitoring_hub"],
    ["16", "Notification Center", "411–428", "comms_hub"],
    ["17", "File & Storage Management", "429–448", "deploy_files_hub"],
    ["18", "Deployment & Version Control", "449–468", "deploy_files_hub"],
    ["19", "Financial Management", "469–488", "finance_hub"],
    ["20", "Backup & Recovery", "489–508", "security_hub"],
    ["21", "Admin & Staff Control", "509–526", "security_hub"],
    ["22", "Support & Maintenance", "527–543", "comms_hub"],
    ["23", "Advanced Owner Tools", "544–568", "dashboard"],
    ["24", "Mobile Owner Center", "569–583", "dashboard"],
    ["25", "AI Intelligence Center", "584–603", "ai_ops_hub"],
    ["26", "Universal Architecture", "604–630", "platforms_registry"],
    ["27", "Advanced Security", "631–650", "security_hub"],
    ["28", "Advanced Automation", "651–670", "automation_hub"],
    ["29", "Advanced Monitoring", "671–690", "monitoring_hub"],
    ["30", "Advanced File Control", "691–710", "deploy_files_hub"],
    ["31", "Advanced Deployment", "711–730", "deploy_files_hub"],
    ["32", "Advanced Coaching", "731–750", "coachings_list"],
    ["33", "Advanced Test Series", "751–770", "tests_hub"],
    ["34", "Advanced Finance", "771–790", "finance_hub"],
    ["35", "Owner Experience", "791–810", "dashboard"],
    ["36", "System Reliability", "811–830", "monitoring_hub"],
    ["37", "Data Management", "831–850", "mongodb_list"],
    ["38", "Integration Ecosystem", "851–870", "platforms_registry"],
    ["39", "Owner Command Center", "871–890", "audit_list"],
    ["40", "Final Universal Features", "891–920", "security_hub"],
    ["41", "Universal Platform Creator", "921–1120", "platforms_registry"]
  ];

  const DIS_KEY = "raj_disabled_modules_v4";
  const getDis = () => { try { return new Set(JSON.parse(localStorage.getItem(DIS_KEY)) || []); } catch { return new Set(); } };

  window.BlueprintMod = {
    toggle(num) {
      const s = getDis();
      if (s.has(num)) s.delete(num); else s.add(num);
      localStorage.setItem(DIS_KEY, JSON.stringify([...s]));
      window.StateStore?.logAudit?.("MODULE_SWITCH", `Module ${num} -> ${s.has(num) ? "DISABLED" : "ENABLED"}`);
      SlideRouter.open("blueprint_41");
    },
    openMod(num, slideId) {
      if (getDis().has(num)) return window.UIKit?.toast?.(`Module ${num} disabled hai — pehle ON karein.`, "warning");
      SlideRouter.open(slideId);
    }
  };

  window.SlideRouter?.register("blueprint_41", {
    title: "All 41 Modules (1,120 Features) Matrix",
    sub: "Rule 10 Compliant • Independent Enable / Disable + Instant Jump",
    render() {
      const dis = getDis();
      return `
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          ${MODS.map(([num, name, range, slide]) => {
            const off = dis.has(num);
            return `
              <div class="card-3d p-3 flex flex-col justify-between gap-2 ${off ? "opacity-50" : "border-sky-500/30"}">
                <div class="flex justify-between items-start gap-2">
                  <div>
                    <div class="text-[10px] font-black text-sky-400">MODULE ${num} • #${range}</div>
                    <div class="font-black text-sm text-white">${esc(name)}</div>
                  </div>
                  <button onclick="BlueprintMod.toggle('${num}')" class="btn-3d ${off ? "b-slate" : "b-green"} py-1 px-2 text-[10px]">${off ? "OFF" : "ON"}</button>
                </div>
                <button onclick="BlueprintMod.openMod('${num}','${slide}')" class="btn-3d b-blue w-full py-1.5 text-xs">Open Workspace →</button>
              </div>`;
          }).join("")}
        </div>`;
    }
  });
})();
