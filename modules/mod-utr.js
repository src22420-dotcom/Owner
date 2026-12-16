// =========================================================================
// MODULE 02: UTR PAYMENTS (FULL-SCREEN LIST + CLICKABLE FULL-SCREEN DETAIL)
// =========================================================================
(function registerUtrModule() {
  const esc = window.OwnerUI.esc;
  let activeFilter = "ALL";
  let activeQuery = "";

  window.OwnerUtr = {
    setFilter(f) {
      activeFilter = f;
      window.SlideRouter.refresh();
    },
    setSearch(q) {
      activeQuery = String(q || "").trim().toLowerCase();
      const box = document.getElementById("utrFullListRows");
      if (box) box.innerHTML = renderRowsHtml();
    },
    decide(utrCode, action) {
      const st = window.OwnerStore.state;
      const rec = st.utrs.find(x => String(x.utr) === String(utrCode));
      if (!rec) return;

      window.OwnerUI.confirmCritical({
        title: action === "approve" ? `Approve UTR ${rec.utr}?` : `Reject UTR ${rec.utr}?`,
        message: action === "approve"
          ? `Student "${rec.userName}" ke liye "${rec.itemTitle}" (₹${rec.amount}) turant unlock hoga aur revenue mein add hoga.`
          : `UTR ${rec.utr} reject mark ho jayega.`,
        confirmLabel: action === "approve" ? "✅ Yes, Approve & Unlock" : "❌ Yes, Reject",
        danger: action !== "approve",
        onConfirm: async () => {
          if (st.mode === "live") {
            const slug = window.OWNER_CONFIG.nodes.skySlug;
            await window.OwnerAPI.skyAdmin(`/api/v1/admin/sky/${slug}/utr`, "POST", { utr: rec.utr, action });
          }
          rec.status = action === "approve" ? "Used" : "Rejected";
          if (action === "approve") {
            st.revenue.total += Number(rec.amount || 0);
            st.revenue.today += Number(rec.amount || 0);
            const usr = st.users.find(u => String(u.userId) === String(rec.userId));
            if (usr && !usr.unlockedItems.some(i => String(i.itemId) === String(rec.itemId))) {
              usr.unlockedItems.unshift({
                itemId: rec.itemId, itemTitle: rec.itemTitle,
                itemType: rec.itemType, expiresAt: `${rec.validityDays} Days`
              });
            }
          }
          window.OwnerStore.addAudit(
            action === "approve" ? "UTR_APPROVED" : "UTR_REJECTED",
            `UTR ${rec.utr} (₹${rec.amount}) — ${rec.userName} (${rec.itemTitle})`
          );
          window.OwnerUI.toast(
            action === "approve" ? `✅ Approved & Unlocked (+₹${rec.amount})!` : `❌ UTR ${rec.utr} Rejected`,
            action === "approve" ? "success" : "warning"
          );
          window.SlideRouter.refresh();
        }
      });
    }
  };

  function renderRowsHtml() {
    const st = window.OwnerStore.state;
    const rows = st.utrs.filter(p => {
      if (activeFilter !== "ALL" && p.status !== activeFilter) return false;
      if (activeQuery && !`${p.utr} ${p.userName} ${p.phone} ${p.itemTitle} ${p.coachingName}`.toLowerCase().includes(activeQuery)) return false;
      return true;
    });
    if (!rows.length) {
      return `<div class="card-3d text-center py-10 text-xs text-slate-400 font-bold">Is filter mein koi UTR record nahi mila.</div>`;
    }
    return rows.map(p => {
      const badgeCls = p.status === "Pending"
        ? "bg-amber-500/20 text-amber-300 border-amber-400/40"
        : (p.status === "Used" ? "bg-emerald-500/20 text-emerald-300 border-emerald-400/40" : "bg-rose-500/20 text-rose-300 border-rose-400/40");
      return `
        <div onclick="SlideRouter.open('utr_detail', { utr: '${esc(p.utr)}' })" class="row-3d clickable flex items-center justify-between gap-3">
          <div class="min-w-0 flex-1 space-y-1">
            <div class="flex items-center gap-2 flex-wrap">
              <span class="font-black text-sm text-sky-300 font-mono">💳 ${esc(p.utr)}</span>
              <span class="px-2 py-0.5 rounded-full border text-[10px] font-black ${badgeCls}">${esc(p.status.toUpperCase())}</span>
            </div>
            <div class="text-xs font-extrabold text-white truncate">👤 ${esc(p.userName)} <span class="text-slate-400 font-semibold">(${esc(p.phone)})</span></div>
            <div class="text-[11px] text-slate-300 truncate">📚 ${esc(p.itemTitle)} • <span class="text-indigo-300">${esc(p.coachingName)}</span></div>
            <div class="text-[10px] text-slate-500">🕒 ${esc(p.createdAt)} • Node: ${esc(p.upiNode)}</div>
          </div>
          <div class="text-right shrink-0 space-y-1.5">
            <div class="text-base font-black text-emerald-400">₹${p.amount}</div>
            <span class="inline-block px-2.5 py-1 rounded-xl bg-blue-600/30 text-sky-300 text-[10px] font-black">View →</span>
          </div>
        </div>`;
    }).join("");
  }

  // FULL-SCREEN SLIDE 1: UTR LIST
  window.SlideRouter.register("utr_list", {
    title: "💳 UTR Payments & Approvals",
    subtitle: "Module 02 • Click any UTR for Full Details",
    render(params) {
      if (params && params.filter) {
        activeFilter = params.filter;
        params.filter = null;
      }
      const st = window.OwnerStore.state;
      const pendCnt = st.utrs.filter(x => x.status === "Pending").length;
      const usedCnt = st.utrs.filter(x => x.status === "Used").length;
      const rejCnt = st.utrs.filter(x => x.status === "Rejected").length;

      return `
        <div class="grid grid-cols-3 gap-2.5 text-center">
          <div class="card-3d py-3 border-amber-500/40"><div class="text-[10px] text-amber-300 font-black">PENDING</div><div class="text-xl font-black text-amber-400">${pendCnt}</div></div>
          <div class="card-3d py-3 border-emerald-500/40"><div class="text-[10px] text-emerald-300 font-black">APPROVED</div><div class="text-xl font-black text-emerald-400">${usedCnt}</div></div>
          <div class="card-3d py-3 border-rose-500/40"><div class="text-[10px] text-rose-300 font-black">REJECTED</div><div class="text-xl font-black text-rose-400">${rejCnt}</div></div>
        </div>

        <div class="card-3d space-y-3">
          <input type="text" value="${esc(activeQuery)}" oninput="OwnerUtr.setSearch(this.value)" placeholder="🔍 Search UTR number, Student name, Phone, ya Course..." class="inp-3d">
          <div class="flex gap-2 overflow-x-auto pb-1">
            <button onclick="OwnerUtr.setFilter('ALL')" class="chip-3d ${activeFilter === "ALL" ? "active" : ""}">All (${st.utrs.length})</button>
            <button onclick="OwnerUtr.setFilter('Pending')" class="chip-3d ${activeFilter === "Pending" ? "active" : ""}">⏳ Pending (${pendCnt})</button>
            <button onclick="OwnerUtr.setFilter('Used')" class="chip-3d ${activeFilter === "Used" ? "active" : ""}">✅ Approved (${usedCnt})</button>
            <button onclick="OwnerUtr.setFilter('Rejected')" class="chip-3d ${activeFilter === "Rejected" ? "active" : ""}">❌ Rejected (${rejCnt})</button>
          </div>
        </div>

        <div id="utrFullListRows" class="space-y-2.5">${renderRowsHtml()}</div>
      `;
    }
  });

  // FULL-SCREEN SLIDE 2: SINGLE UTR COMPLETE DETAIL INSPECTOR
  window.SlideRouter.register("utr_detail", {
    title(p) { return `UTR #${p.utr || ""}`; },
    subtitle: "Full-Screen Payment Inspector",
    render(params) {
      const st = window.OwnerStore.state;
      const rec = st.utrs.find(x => String(x.utr) === String(params.utr));
      if (!rec) {
        return `<div class="card-3d text-center py-12 text-sm font-bold text-rose-400">UTR record nahi mila.</div>`;
      }
      const statusBadge = rec.status === "Pending"
        ? `<span class="px-3 py-1 rounded-full bg-amber-400 text-slate-950 text-xs font-black">⏳ PENDING VERIFICATION</span>`
        : (rec.status === "Used"
          ? `<span class="px-3 py-1 rounded-full bg-emerald-500 text-white text-xs font-black">✅ APPROVED & UNLOCKED</span>`
          : `<span class="px-3 py-1 rounded-full bg-rose-600 text-white text-xs font-black">❌ REJECTED</span>`);

      return `
        <div class="card-3d space-y-4 border-sky-500/50">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <div>
              <div class="text-[11px] font-black text-slate-400 uppercase">12-Digit Reference / UTR</div>
              <div class="text-xl sm:text-2xl font-black font-mono text-sky-300 mt-0.5">${esc(rec.utr)}</div>
            </div>
            ${statusBadge}
          </div>

          <div class="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-center">
            <div class="row-3d"><div class="text-[10px] text-slate-400 font-bold">PAID AMOUNT</div><div class="text-xl font-black text-emerald-400">₹${rec.amount}</div></div>
            <div class="row-3d"><div class="text-[10px] text-slate-400 font-bold">BASE PRICE</div><div class="text-lg font-black text-white">₹${rec.basePrice}</div></div>
            <div class="row-3d"><div class="text-[10px] text-slate-400 font-bold">COUPON</div><div class="text-sm font-black text-amber-300 mt-1">${esc(rec.coupon || "None")}</div></div>
            <div class="row-3d"><div class="text-[10px] text-slate-400 font-bold">VALIDITY</div><div class="text-sm font-black text-sky-300 mt-1">${rec.validityDays} Days</div></div>
          </div>

          <div class="row-3d space-y-2 text-xs">
            <div class="font-black text-indigo-300 uppercase text-[11px]">📦 Purchase Item Details</div>
            <div class="flex justify-between gap-2"><span class="text-slate-400">Coaching / Portal:</span><b>${esc(rec.coachingName)}</b></div>
            <div class="flex justify-between gap-2"><span class="text-slate-400">Item Title:</span><b class="text-right">${esc(rec.itemTitle)}</b></div>
            <div class="flex justify-between gap-2"><span class="text-slate-400">Item Type / ID:</span><b>${esc(rec.itemType)} • #${esc(rec.itemId)}</b></div>
            <div class="flex justify-between gap-2"><span class="text-slate-400">UPI Node Used:</span><b class="text-amber-300">${esc(rec.upiNode)}</b></div>
            <div class="flex justify-between gap-2"><span class="text-slate-400">Submitted At:</span><b>${esc(rec.createdAt)}</b></div>
          </div>

          <!-- CLICKABLE STUDENT CARD -> JUMPS DIRECTLY TO FULL-SCREEN USER PROFILE SLIDE! -->
          <div onclick="SlideRouter.open('user_detail', { userId: '${esc(rec.userId)}' })" class="row-3d clickable border-sky-500/40 flex items-center justify-between gap-3">
            <div class="flex items-center gap-3 min-w-0">
              <div class="w-11 h-11 rounded-2xl g-blue flex items-center justify-center font-black text-base shrink-0">${esc((rec.userName || "S").charAt(0).toUpperCase())}</div>
              <div class="min-w-0">
                <div class="text-[10px] text-sky-400 font-black uppercase">Student Profile (Tap to Inspect)</div>
                <div class="font-black text-sm text-white truncate">${esc(rec.userName)}</div>
                <div class="text-[11px] text-slate-400 font-bold">UID: ${esc(rec.userId)} • 📱 ${esc(rec.phone)}</div>
              </div>
            </div>
            <span class="btn-3d b-blue py-1.5 px-3 text-[11px] shrink-0">Open Profile →</span>
          </div>

          ${rec.status === "Pending" ? `
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
              <button onclick="OwnerUtr.decide('${esc(rec.utr)}', 'approve')" class="btn-3d b-green py-3.5 text-sm">✅ Approve & Unlock Now</button>
              <button onclick="OwnerUtr.decide('${esc(rec.utr)}', 'reject')" class="btn-3d b-rose py-3.5 text-sm">❌ Reject UTR</button>
            </div>`
            : `<div class="p-3 rounded-2xl bg-[#081021] border border-slate-700 text-center text-xs font-bold text-slate-300">Yeh UTR already <b>${esc(rec.status)}</b> state mein processed hai.</div>`}
        </div>
      `;
    }
  });
})();
