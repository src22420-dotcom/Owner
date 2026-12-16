// =========================================================================
// MODULE 05: INFRASTRUCTURE FULL-SCREEN SLIDES
// (MongoDB Quota Guard, Cloudflare Workers, Telegram Bots, Termux, Errors)
// =========================================================================
(function registerInfraModules() {
  const esc = window.OwnerUI.esc;

  window.OwnerInfra = {
    resolveError(errId) {
      const e = window.OwnerStore.state.errors.find(x => x.id === errId);
      if (!e) return;
      e.resolved = true;
      window.OwnerStore.addAudit("ERROR_RESOLVED", `Marked ${e.id} (${e.node}) as resolved`);
      window.OwnerUI.toast(`✅ ${e.id} Resolved!`, "success");
      window.SlideRouter.refresh();
    },
    toggleTermuxPause(tid) {
      const t = window.OwnerStore.state.termux.find(x => x.id === tid);
      if (!t) return;
      t.status = t.status === "paused" ? "online" : "paused";
      window.OwnerStore.addAudit("TERMUX_STATE", `${t.name} -> ${t.status.toUpperCase()}`);
      window.OwnerUI.toast(`📱 ${t.name}: ${t.status.toUpperCase()}`, "info");
      window.SlideRouter.refresh();
    },
    purgeCfCache(wid) {
      const w = window.OwnerStore.state.workers.find(x => x.id === wid);
      if (!w) return;
      window.OwnerStore.addAudit("CF_CACHE_PURGE", `Purged edge cache on ${w.name}`);
      window.OwnerUI.toast(`☁️ Edge Cache Purged: ${w.name}`, "success");
    }
  };

  // MONGODB SHARDS & STORAGE QUOTA FULL-SCREEN SLIDE
  window.SlideRouter.register("mongodb_list", {
    title: "🍃 MongoDB Shards & Storage Guard",
    subtitle: "Module 05 • Dedicated DB Storage & Quota Dashboard",
    render() {
      const dbs = window.OwnerStore.state.mongos;
      return `
        <div class="space-y-3">
          ${dbs.map(d => {
            const pct = Math.min(100, Math.round((d.usedMb / d.limitMb) * 100));
            const barCol = pct >= 80 ? "from-rose-500 to-amber-500" : (pct >= 60 ? "from-amber-400 to-yellow-500" : "from-emerald-400 to-teal-500");
            return `
              <div class="card-3d space-y-2.5 ${pct >= 80 ? "border-rose-500/50" : "border-emerald-500/40"}">
                <div class="flex items-center justify-between gap-2">
                  <div>
                    <div class="font-black text-sm text-white">${esc(d.name)}</div>
                    <div class="text-[11px] text-slate-400 font-bold">${esc(d.cluster)} • ${d.collections} Collections • ⚡ ${d.pingMs}ms</div>
                  </div>
                  <span class="px-2.5 py-0.5 rounded-full text-[10px] font-black ${pct >= 80 ? "bg-rose-500/20 text-rose-300" : "bg-emerald-500/20 text-emerald-300"}">${pct}% USED</span>
                </div>
                <div class="space-y-1">
                  <div class="flex justify-between text-[11px] font-extrabold">
                    <span class="text-slate-300">Free-Tier Shard Quota</span>
                    <span class="${pct >= 80 ? "text-rose-400" : "text-emerald-400"}">${d.usedMb} MB / ${d.limitMb} MB</span>
                  </div>
                  <div class="w-full h-3 bg-[#070e1f] rounded-full overflow-hidden border border-slate-700">
                    <div class="h-full bg-gradient-to-r ${barCol}" style="width:${pct}%"></div>
                  </div>
                </div>
              </div>`;
          }).join("")}
        </div>`;
    }
  });

  // CLOUDFLARE WORKERS FULL-SCREEN SLIDE
  window.SlideRouter.register("cloudflare_list", {
    title: "☁️ Cloudflare Workers & Quotas",
    subtitle: "Module 05 • Edge Proxy, KV Vault & Daily Requests",
    render() {
      return `
        <div class="space-y-3">
          ${window.OwnerStore.state.workers.map(w => {
            const pct = Math.min(100, Math.round((w.reqToday / w.quota) * 100));
            return `
              <div class="card-3d space-y-2.5 border-amber-500/40">
                <div class="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <div class="font-black text-sm text-amber-300">${esc(w.name)}</div>
                    <div class="text-[11px] text-sky-400 font-mono break-all">${esc(w.url)}</div>
                  </div>
                  <span class="px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 text-[10px] font-black">🟢 ${w.latencyMs}ms • ${esc(w.encryption)}</span>
                </div>
                <div class="flex justify-between text-[11px] font-bold text-slate-300">
                  <span>Daily Free-Tier Requests</span>
                  <span>${w.reqToday.toLocaleString("en-IN")} / ${w.quota.toLocaleString("en-IN")} (${pct}%)</span>
                </div>
                <div class="w-full h-2.5 bg-[#070e1f] rounded-full overflow-hidden"><div class="h-full bg-gradient-to-r from-amber-400 to-sky-400" style="width:${pct}%"></div></div>
                <div class="flex gap-2 pt-1">
                  <button onclick="OwnerInfra.purgeCfCache('${esc(w.id)}')" class="btn-3d b-amber py-1.5 px-3 text-xs">🧹 Purge Cache</button>
                </div>
              </div>`;
          }).join("")}
        </div>`;
    }
  });

  // TELEGRAM BOTS FULL-SCREEN SLIDE
  window.SlideRouter.register("bots_list", {
    title: "🤖 Telegram Bots Fleet",
    subtitle: "Module 05 • Pyrogram, aiogram & Quiz Workers",
    render() {
      return `
        <div class="space-y-3">
          ${window.OwnerStore.state.bots.map(b => `
            <div class="card-3d flex flex-wrap items-center justify-between gap-3 border-cyan-500/40">
              <div>
                <div class="font-black text-sm text-white">${esc(b.name)}</div>
                <div class="text-[11px] text-cyan-300 font-bold">${esc(b.engine)} • Host: ${esc(b.host)}</div>
                <div class="text-[10.5px] text-slate-400 mt-0.5">Jobs Completed: <b>${b.tasksDone}</b> • Last Heartbeat: ${esc(b.lastPing)}</div>
              </div>
              <span class="px-3 py-1 rounded-full text-xs font-black ${b.status === "online" ? "bg-emerald-500/20 text-emerald-300" : "bg-amber-500/20 text-amber-300"}">${esc(b.status.toUpperCase())}</span>
            </div>`).join("")}
        </div>`;
    }
  });

  // TERMUX EDGE DEVICES FULL-SCREEN SLIDE
  window.SlideRouter.register("termux_list", {
    title: "📱 Termux Android Workers",
    subtitle: "Module 05 • Battery, Storage & Live Jobs",
    render() {
      return `
        <div class="space-y-3">
          ${window.OwnerStore.state.termux.map(t => `
            <div class="card-3d space-y-2.5 border-purple-500/40">
              <div class="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <div class="font-black text-sm text-white">${esc(t.name)}</div>
                  <div class="text-[11px] text-purple-300 font-bold">ID: ${esc(t.deviceId)} • 🔋 ${t.battery}% • 💾 ${t.storageFreeGb} GB Free</div>
                </div>
                <button onclick="OwnerInfra.toggleTermuxPause('${esc(t.id)}')" class="btn-3d ${t.status === "paused" ? "b-green" : "b-amber"} py-1.5 px-3 text-xs">
                  ${t.status === "paused" ? "▶ Resume" : "⏸ Pause"}
                </button>
              </div>
              <div class="row-3d space-y-1.5 text-xs">
                <div class="flex justify-between font-bold"><span class="text-slate-300">Active Job: ${esc(t.job)}</span><span class="text-sky-400">${t.progress}%</span></div>
                <div class="w-full h-2 bg-slate-800 rounded-full overflow-hidden"><div class="h-full bg-gradient-to-r from-purple-500 to-sky-400" style="width:${t.progress}%"></div></div>
              </div>
            </div>`).join("")}
        </div>`;
    }
  });

  // COMMAND CENTRE ERRORS FULL-SCREEN SLIDE
  window.SlideRouter.register("errors_list", {
    title: "🚨 Command Centre Errors",
    subtitle: "Module 05 • Live Incident Inspector",
    render() {
      const errs = window.OwnerStore.state.errors;
      return `
        <div class="space-y-3">
          ${errs.map(e => `
            <div class="card-3d flex flex-wrap items-center justify-between gap-3 ${e.resolved ? "opacity-55 border-emerald-500/30" : "border-rose-500/50"}">
              <div class="space-y-1 min-w-0 flex-1">
                <div class="flex items-center gap-2">
                  <span class="px-2 py-0.5 rounded bg-rose-500/20 text-rose-300 text-[10px] font-black">${esc(e.id)}</span>
                  <b class="text-xs text-sky-300">${esc(e.node)}</b>
                  <span class="text-[10px] text-slate-500">${esc(e.time)}</span>
                </div>
                <div class="text-xs font-bold text-white">${esc(e.message)}</div>
              </div>
              ${e.resolved
                ? `<span class="px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-300 text-xs font-black">✅ Resolved</span>`
                : `<button onclick="OwnerInfra.resolveError('${esc(e.id)}')" class="btn-3d b-green py-2 px-3 text-xs">✅ Mark Resolved</button>`}
            </div>`).join("")}
        </div>`;
    }
  });
})();
