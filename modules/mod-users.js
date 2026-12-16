// =========================================================================
// MODULE 03: USERS & HP11 PROFILES (FULL-SCREEN LIST + 360° DETAIL SLIDE)
// =========================================================================
(function registerUsersModule() {
  const esc = window.OwnerUI.esc;
  let userFilter = "all";
  let userSearch = "";

  window.OwnerUsers = {
    setFilter(f) {
      userFilter = f;
      window.SlideRouter.refresh();
    },
    setSearch(q) {
      userSearch = String(q || "").trim().toLowerCase();
      const box = document.getElementById("usersFullListRows");
      if (box) box.innerHTML = renderUserRows();
    },
    toggleTokenReveal() {
      const inp = document.getElementById("udJwtField");
      const btn = document.getElementById("udJwtEyeBtn");
      if (!inp) return;
      if (inp.type === "password") { inp.type = "text"; if (btn) btn.textContent = "🙈"; }
      else { inp.type = "password"; if (btn) btn.textContent = "👁️"; }
    },
    copyToken(uid) {
      const u = window.OwnerStore.state.users.find(x => String(x.userId) === String(uid));
      if (!u || !u.jwtToken) return window.OwnerUI.toast("Is user ka koi token saved nahi hai", "warning");
      navigator.clipboard?.writeText(u.jwtToken).then(() => window.OwnerUI.toast("📋 JWT Token Copied!", "success"));
    },
    toggleBan(uid) {
      const u = window.OwnerStore.state.users.find(x => String(x.userId) === String(uid));
      if (!u) return;
      const willBan = u.status !== "banned";
      window.OwnerUI.confirmCritical({
        title: willBan ? `Ban ${u.name}?` : `Unban ${u.name}?`,
        message: willBan ? `Account (${u.userId}) sabhi portals par suspend ho jayega.` : `Account dobara active ho jayega.`,
        confirmLabel: willBan ? "🚫 Yes, Ban User" : "✅ Yes, Unban",
        danger: willBan,
        onConfirm: async () => {
          if (window.OwnerStore.state.mode === "live") {
            const slug = window.OWNER_CONFIG.nodes.skySlug;
            await window.OwnerAPI.skyAdmin(`/api/v1/admin/sky/${slug}/users`, "POST", {
              user_id: u.userId, action: willBan ? "ban" : "unban", hours: "perm"
            });
          }
          u.status = willBan ? "banned" : "active";
          window.OwnerStore.addAudit(willBan ? "USER_BANNED" : "USER_UNBANNED", `${u.name} (${u.userId})`);
          window.OwnerUI.toast(willBan ? "🚫 User Banned!" : "✅ User Unbanned!", willBan ? "warning" : "success");
          window.SlideRouter.refresh();
        }
      });
    },
    quickUnlock(uid) {
      const u = window.OwnerStore.state.users.find(x => String(x.userId) === String(uid));
      const sel = document.getElementById("udQuickUnlockSel");
      if (!u || !sel || !sel.value) return window.OwnerUI.toast("Pehle batch select karein", "warning");
      const [cid, title] = sel.value.split("||");
      if (u.unlockedItems.some(x => String(x.itemId) === String(cid))) {
        return window.OwnerUI.toast("Yeh course already unlocked hai!", "info");
      }
      u.unlockedItems.unshift({ itemId: cid, itemTitle: title, itemType: "course", expiresAt: "365 Days" });
      window.OwnerStore.addAudit("MANUAL_UNLOCK", `Unlocked "${title}" for ${u.name} (${u.userId})`);
      window.OwnerUI.toast(`🔓 "${title}" Unlocked!`, "success");
      window.SlideRouter.refresh();
    },
    revokeUnlock(uid, itemId) {
      const u = window.OwnerStore.state.users.find(x => String(x.userId) === String(uid));
      if (!u) return;
      window.OwnerUI.confirmCritical({
        title: "Lock / Revoke Course?",
        message: `${u.name} ke account se item #${itemId} ka access hata dein?`,
        confirmLabel: "🔒 Yes, Lock",
        danger: true,
        onConfirm: () => {
          u.unlockedItems = u.unlockedItems.filter(x => String(x.itemId) !== String(itemId));
          window.OwnerStore.addAudit("MANUAL_LOCK", `Locked #${itemId} for ${u.name} (${u.userId})`);
          window.OwnerUI.toast("🔒 Course Locked!", "info");
          window.SlideRouter.refresh();
        }
      });
    }
  };

  function renderUserRows() {
    const st = window.OwnerStore.state;
    const rows = st.users.filter(u => {
      if (userFilter === "hp11" && !String(u.source).includes("HP11")) return false;
      if (userFilter === "token" && !u.tokenActive) return false;
      if (userFilter === "banned" && u.status !== "banned") return false;
      if (userSearch && !`${u.name} ${u.phone} ${u.userId} ${u.email} ${u.city}`.toLowerCase().includes(userSearch)) return false;
      return true;
    });

    if (!rows.length) {
      return `<div class="card-3d text-center py-10 text-xs text-slate-400 font-bold">Koi student match nahi hua.</div>`;
    }

    return rows.map(u => `
      <div onclick="SlideRouter.open('user_detail', { userId: '${esc(u.userId)}' })" class="row-3d clickable flex items-center justify-between gap-3">
        <div class="flex items-center gap-3 min-w-0 flex-1">
          <div class="w-11 h-11 rounded-2xl ${u.status === "banned" ? "g-rose" : "g-blue"} flex items-center justify-center font-black text-base shrink-0">
            ${esc((u.name || "S").charAt(0).toUpperCase())}
          </div>
          <div class="min-w-0 flex-1">
            <div class="flex items-center gap-1.5 flex-wrap">
              <span class="font-black text-sm text-white truncate">${esc(u.name)}</span>
              ${u.status === "banned"
                ? `<span class="px-2 py-0.5 rounded-full bg-rose-600 text-white text-[9px] font-black">BANNED</span>`
                : `<span class="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 text-[9px] font-black">ACTIVE</span>`}
              <span class="px-2 py-0.5 rounded-full bg-sky-500/20 text-sky-300 text-[9px] font-black">${esc(u.source)}</span>
            </div>
            <div class="text-[11px] text-slate-400 font-bold truncate mt-0.5">📱 ${esc(u.phone)} • UID: ${esc(u.userId)}</div>
            <div class="text-[10px] text-slate-500 mt-0.5">
              ${u.tokenActive ? "🔑 Token Live" : "⚪ Token Expired"} • 🎓 ${u.unlockedItems.length} Unlocked • 🕒 ${esc(u.lastActive)}
            </div>
          </div>
        </div>
        <span class="px-2.5 py-1.5 rounded-xl bg-indigo-500/25 text-indigo-200 text-[10.5px] font-black shrink-0">Inspect →</span>
      </div>`).join("");
  }

  // FULL-SCREEN SLIDE 1: USERS LIST
  window.SlideRouter.register("users_list", {
    title: "👥 All Users & HP11 Profiles",
    subtitle: "Module 03 • Click any User for 360° Full-Screen Profile",
    render() {
      const st = window.OwnerStore.state;
      return `
        <div class="card-3d space-y-3">
          <input type="text" value="${esc(userSearch)}" oninput="OwnerUsers.setSearch(this.value)" placeholder="🔍 Search Student Name, Mobile, UID, City..." class="inp-3d">
          <div class="flex gap-2 overflow-x-auto pb-1">
            <button onclick="OwnerUsers.setFilter('all')" class="chip-3d ${userFilter === "all" ? "active" : ""}">All (${st.users.length})</button>
            <button onclick="OwnerUsers.setFilter('hp11')" class="chip-3d ${userFilter === "hp11" ? "active" : ""}">🟢 HP11 Synced</button>
            <button onclick="OwnerUsers.setFilter('token')" class="chip-3d ${userFilter === "token" ? "active" : ""}">🔑 Active Token</button>
            <button onclick="OwnerUsers.setFilter('banned')" class="chip-3d ${userFilter === "banned" ? "active" : ""}">🚫 Banned</button>
          </div>
        </div>
        <div id="usersFullListRows" class="space-y-2.5">${renderUserRows()}</div>
      `;
    }
  });

  // FULL-SCREEN SLIDE 2: 360° USER PROFILE INSPECTOR
  window.SlideRouter.register("user_detail", {
    title(p) {
      const u = window.OwnerStore.state.users.find(x => String(x.userId) === String(p.userId));
      return u ? u.name : `User #${p.userId}`;
    },
    subtitle: "360° Full-Screen Student Profile (HP11 + Sky)",
    render(params) {
      const st = window.OwnerStore.state;
      const u = st.users.find(x => String(x.userId) === String(params.userId));
      if (!u) return `<div class="card-3d text-center py-12 text-rose-400 font-bold">Student record nahi mila.</div>`;

      const userUtrs = st.utrs.filter(p => String(p.userId) === String(u.userId));
      const allCourses = st.coachings.flatMap(c => (c.courses || []).map(cr => ({ id: cr.id, title: `${cr.title} (${c.name})` })));

      return `
        <!-- HERO PROFILE CARD -->
        <div class="card-3d border-sky-500/50 space-y-4">
          <div class="flex flex-wrap items-center justify-between gap-3">
            <div class="flex items-center gap-3 min-w-0">
              <div class="w-14 h-14 rounded-2xl ${u.status === "banned" ? "g-rose" : "g-blue"} flex items-center justify-center font-black text-2xl shrink-0">
                ${esc((u.name || "S").charAt(0).toUpperCase())}
              </div>
              <div class="min-w-0">
                <div class="flex items-center gap-2 flex-wrap">
                  <h2 class="text-lg font-black text-white m-0 truncate">${esc(u.name)}</h2>
                  <span class="px-2.5 py-0.5 rounded-full text-[10px] font-black ${u.status === "banned" ? "bg-rose-600 text-white" : "bg-emerald-500 text-white"}">${u.status.toUpperCase()}</span>
                </div>
                <div class="text-xs text-sky-300 font-bold mt-0.5">UID: ${esc(u.userId)} • 📱 ${esc(u.phone)} • ${esc(u.source)}</div>
                <div class="text-[11px] text-slate-400 font-semibold">${esc(u.city || "--")}, ${esc(u.state || "--")} • ${esc(u.category || "UR")} • 🎯 ${esc(u.targetExam || "--")}</div>
              </div>
            </div>
            <button onclick="OwnerUsers.toggleBan('${esc(u.userId)}')" class="btn-3d ${u.status === "banned" ? "b-green" : "b-rose"} py-2.5 px-4 text-xs">
              ${u.status === "banned" ? "✅ Unban Student" : "🚫 Ban Student"}
            </button>
          </div>

          <div class="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-center">
            <div class="row-3d"><div class="text-[10px] text-slate-400 font-bold">VIDEOS WATCHED</div><div class="text-lg font-black text-sky-400">${u.stats.videosWatched}</div></div>
            <div class="row-3d"><div class="text-[10px] text-slate-400 font-bold">WATCH TIME</div><div class="text-lg font-black text-emerald-400">${u.stats.watchMins}m</div></div>
            <div class="row-3d"><div class="text-[10px] text-slate-400 font-bold">MOCK TESTS</div><div class="text-lg font-black text-indigo-400">${u.stats.testsAttempted}</div></div>
            <div class="row-3d"><div class="text-[10px] text-slate-400 font-bold">AVG ACCURACY</div><div class="text-lg font-black text-amber-400">${u.stats.avgAcc}%</div></div>
          </div>
        </div>

        <!-- HP11 JWT TOKEN VAULT CARD -->
        <div class="card-3d space-y-2.5 border-emerald-500/40">
          <div class="flex items-center justify-between gap-2">
            <span class="font-black text-xs text-emerald-400">🔑 HP11 Session JWT Token</span>
            <span class="px-2 py-0.5 rounded-full text-[10px] font-black ${u.tokenActive ? "bg-emerald-500/20 text-emerald-300" : "bg-amber-500/20 text-amber-300"}">${esc(u.tokenExp)}</span>
          </div>
          <div class="flex gap-2">
            <input id="udJwtField" type="password" readonly value="${esc(u.jwtToken || "")}" placeholder="No active token saved" class="inp-3d font-mono text-xs flex-1">
            <button id="udJwtEyeBtn" onclick="OwnerUsers.toggleTokenReveal()" class="btn-3d b-slate px-3">👁️</button>
            <button onclick="OwnerUsers.copyToken('${esc(u.userId)}')" class="btn-3d b-blue px-3">📋 Copy</button>
          </div>
        </div>

        <!-- 1-CLICK UNLOCK & ACTIVE BATCHES -->
        <div class="card-3d space-y-3 border-indigo-500/40">
          <div class="font-black text-xs text-indigo-300 uppercase">🎓 Portal Unlocked Courses (${u.unlockedItems.length})</div>
          <div class="flex flex-wrap gap-2">
            <select id="udQuickUnlockSel" class="inp-3d flex-1 min-w-[180px] text-xs">
              <option value="">-- Choose Course to Unlock --</option>
              ${allCourses.map(c => `<option value="${esc(c.id)}||${esc(c.title)}">${esc(c.title)}</option>`).join("")}
            </select>
            <button onclick="OwnerUsers.quickUnlock('${esc(u.userId)}')" class="btn-3d b-purple text-xs px-4">🔓 1-Click Unlock</button>
          </div>
          <div class="space-y-2">
            ${u.unlockedItems.length ? u.unlockedItems.map(it => `
              <div class="row-3d flex items-center justify-between gap-2">
                <div class="min-w-0">
                  <div class="font-black text-xs text-white truncate">${esc(it.itemTitle)}</div>
                  <div class="text-[10px] text-emerald-400 font-bold">${esc(it.itemType)} #${esc(it.itemId)} • Valid: ${esc(it.expiresAt)}</div>
                </div>
                <button onclick="OwnerUsers.revokeUnlock('${esc(u.userId)}', '${esc(it.itemId)}')" class="btn-3d b-rose py-1.5 px-2.5 text-[10px]">🔒 Lock</button>
              </div>`).join("") : `<div class="text-xs text-slate-400 text-center py-3">Koi unlocked batch nahi hai.</div>`}
          </div>
        </div>

        <!-- USER'S UTR PAYMENTS HISTORY (CLICKABLE TO OPEN UTR DETAIL SLIDE!) -->
        <div class="card-3d space-y-2.5 border-amber-500/40">
          <div class="font-black text-xs text-amber-400 uppercase">💳 Student UTR History (${userUtrs.length}) — Click Any UTR</div>
          ${userUtrs.length ? userUtrs.map(p => `
            <div onclick="SlideRouter.open('utr_detail', { utr: '${esc(p.utr)}' })" class="row-3d clickable flex items-center justify-between gap-2">
              <div class="min-w-0">
                <div class="font-black text-xs text-sky-300 font-mono">UTR: ${esc(p.utr)} • ₹${p.amount}</div>
                <div class="text-[11px] text-slate-300 truncate">${esc(p.itemTitle)} • ${esc(p.createdAt)}</div>
              </div>
              <span class="px-2 py-0.5 rounded-full text-[10px] font-black ${p.status === "Used" ? "bg-emerald-500/20 text-emerald-300" : "bg-amber-500/20 text-amber-300"}">${esc(p.status)}</span>
            </div>`).join("") : `<div class="text-xs text-slate-400 text-center py-3">Is student ka koi UTR record nahi hai.</div>`}
        </div>
      `;
    }
  });
})();
