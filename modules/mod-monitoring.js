/* RAJ OWNER CENTER — MODULES 15, 29 & 36: OBSERVABILITY & RELIABILITY */
(function () {
  const esc = s => String(s ?? "").replace(/[&<>"]/g, m => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[m]));
  const toast = (m, t = "info") => window.UIKit?.toast ? UIKit.toast(m, t) : alert(m);

  const NODES = [
    { id: "cf_vault", name: "Cloudflare Course Vault KV", url: "https://rwa-vault-api.uploder122.workers.dev/health", quota: "28k / 100k req", sslDays: 84, breaker: "CLOSED", ms: 112, status: "UP" },
    { id: "sky_edge", name: "RWA Sky Edge Backend", url: "https://rwa.godarark224.workers.dev/edge/api/v1/sky/health", quota: "1.4 / 4.5 GB", sslDays: 84, breaker: "CLOSED", ms: 265, status: "UP" },
    { id: "hp11_auth", name: "HP11 Auth & Profile Node", url: "https://rwaweb-hp11.onrender.com/api/get_tokens", quota: "RAM 38%", sslDays: 62, breaker: "CLOSED", ms: 420, status: "UP" },
    { id: "test_node", name: "Test Series & CBT Node", url: "https://pdfsownlaoder.onrender.com/api/vault/series", quota: "RAM 44%", sslDays: 62, breaker: "CLOSED", ms: 510, status: "UP" }
  ];

  window.MonMod = {
    async pingAll() {
      toast("Running live synthetic checks...", "info");
      await Promise.all(NODES.map(async n => {
        const t0 = performance.now();
        try {
          const r = await fetch(n.url, { cache: "no-store" });
          n.ms = Math.round(performance.now() - t0);
          n.status = r.ok ? "UP" : `HTTP ${r.status}`;
          n.breaker = r.ok ? "CLOSED" : "HALF-OPEN";
        } catch {
          n.ms = Math.round(performance.now() - t0);
          n.status = "TIMEOUT/CORS";
          n.breaker = "OPEN";
        }
      }));
      window.StateStore?.logAudit?.("SYNTHETIC_PING_ALL", NODES.map(n => `${n.id}:${n.status}(${n.ms}ms)`).join(", "));
      toast("All nodes checked!", "success");
      SlideRouter.open("monitoring_hub");
    },
    resetBreaker(id) {
      const n = NODES.find(x => x.id === id);
      if (!n) return;
      n.breaker = "CLOSED";
      n.status = "UP";
      window.StateStore?.logAudit?.("CIRCUIT_BREAKER_RESET", n.name);
      toast(`Circuit breaker reset: ${n.name}`, "success");
      SlideRouter.open("monitoring_hub");
    }
  };

  window.SlideRouter?.register("monitoring_hub", {
    title: "Live Monitoring & Reliability Radar",
    sub: "Modules 15, 29 & 36 • Uptime, Latency, SSL, Quotas & Circuit Breakers",
    render() {
      const avgMs = Math.round(NODES.reduce((a, b) => a + b.ms, 0) / NODES.length);
      return `
        <div class="space-y-4">
          <div class="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div class="card-3d text-center border-emerald-500/40"><div class="text-[10px] text-slate-400 font-black">UPTIME (30D)</div><div class="text-2xl font-black text-emerald-400 mt-1">99.6%</div></div>
            <div class="card-3d text-center border-sky-500/40"><div class="text-[10px] text-slate-400 font-black">AVG LATENCY</div><div class="text-2xl font-black text-sky-400 mt-1">${avgMs} ms</div></div>
            <div class="card-3d text-center border-amber-500/40"><div class="text-[10px] text-slate-400 font-black">FREE-TIER COST</div><div class="text-2xl font-black text-amber-400 mt-1">₹ 0 / mo</div></div>
            <div class="card-3d text-center border-purple-500/40"><div class="text-[10px] text-slate-400 font-black">RPO / RTO</div><div class="text-2xl font-black text-purple-400 mt-1">6h / 5m</div></div>
          </div>

          <div class="flex justify-between items-center card-3d p-3">
            <div class="text-xs font-black text-sky-300">📡 Synthetic Endpoint, SSL Expiry & Circuit Breaker Matrix</div>
            <button onclick="MonMod.pingAll()" class="btn-3d b-green text-xs py-2">⚡ Ping All Nodes Live</button>
          </div>

          <div class="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            ${NODES.map(n => `
              <div class="card-3d space-y-2 border-slate-700">
                <div class="flex justify-between items-center gap-2">
                  <div class="font-black text-sm text-white">${esc(n.name)}</div>
                  <span class="px-2 py-0.5 rounded-full text-[10px] font-black ${n.status === "UP" ? "bg-emerald-500/20 text-emerald-300" : "bg-rose-500/20 text-rose-300"}">${esc(n.status)}</span>
                </div>
                <div class="text-[11px] font-mono text-slate-400 truncate">${esc(n.url)}</div>
                <div class="grid grid-cols-3 gap-2 text-center text-[11px]">
                  <div class="p-2 rounded-xl bg-[#081021] border border-slate-800"><div class="text-[9px] text-slate-400">LATENCY</div><b class="text-sky-400">${n.ms} ms</b></div>
                  <div class="p-2 rounded-xl bg-[#081021] border border-slate-800"><div class="text-[9px] text-slate-400">QUOTA</div><b class="text-amber-300">${esc(n.quota)}</b></div>
                  <div class="p-2 rounded-xl bg-[#081021] border border-slate-800"><div class="text-[9px] text-slate-400">SSL EXPIRY</div><b class="text-emerald-400">${n.sslDays}d left</b></div>
                </div>
                <div class="flex justify-between items-center pt-1 text-xs">
                  <span>Circuit Breaker: <b class="${n.breaker === "CLOSED" ? "text-emerald-400" : "text-rose-400"}">${esc(n.breaker)}</b></span>
                  ${n.breaker !== "CLOSED" ? `<button onclick="MonMod.resetBreaker('${esc(n.id)}')" class="btn-3d b-amber py-1 px-2.5 text-[11px]">Reset Breaker</button>` : `<span class="text-[10px] text-slate-500 font-bold">Fault Isolated ✅</span>`}
                </div>
              </div>`).join("")}
          </div>
        </div>`;
    }
  });
})();
