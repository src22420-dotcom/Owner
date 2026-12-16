// =========================================================================
// MODULE 04: ALL COACHINGS + SINGLE COACHING + SUBJECT-WISE DEMO SLIDES
// =========================================================================
(function registerCoachingModule() {
  const esc = window.OwnerUI.esc;

  window.OwnerCoaching = {
    toggleMaintenance(cid) {
      const c = window.OwnerStore.state.coachings.find(x => x.id === cid);
      if (!c) return;
      const nextSt = c.status === "maintenance" ? "live" : "maintenance";
      window.OwnerUI.confirmCritical({
        title: `${nextSt === "maintenance" ? "Enable" : "Disable"} Maintenance on ${c.name}?`,
        message: `Portal "${c.name}" ka status "${nextSt.toUpperCase()}" kar diya jayega.`,
        confirmLabel: "Yes, Apply",
        danger: nextSt === "maintenance",
        onConfirm: () => {
          c.status = nextSt;
          window.OwnerStore.addAudit("COACHING_STATUS", `${c.name} -> ${nextSt.toUpperCase()}`);
          window.OwnerUI.toast(`${c.name} is now ${nextSt.toUpperCase()}`, "info");
          window.SlideRouter.refresh();
        }
      });
    },
    setCourseMode(coachingId, courseId, newMode) {
      const c = window.OwnerStore.state.coachings.find(x => x.id === coachingId);
      const cr = c && (c.courses || []).find(x => String(x.id) === String(courseId));
      if (!cr) return;
      cr.mode = newMode;
      if (newMode === "free") cr.price = 0;
      else if (cr.price <= 0) cr.price = 499;
      window.OwnerStore.addAudit("COURSE_MODE", `${cr.title} -> ${newMode.toUpperCase()}`);
      window.OwnerUI.toast(`✅ ${cr.title}: ${newMode.toUpperCase()}`, "success");
      window.SlideRouter.refresh();
    },
    toggleSubjectDemo(coachingId, courseId, subId) {
      const c = window.OwnerStore.state.coachings.find(x => x.id === coachingId);
      const cr = c && (c.courses || []).find(x => String(x.id) === String(courseId));
      const sub = cr && (cr.subjects || []).find(s => s.id === subId);
      if (!sub) return;
      sub.demo = !sub.demo;
      if (sub.demo && sub.demoCount === 0) sub.demoCount = 3;
      window.OwnerStore.addAudit("SUBJECT_DEMO", `${cr.title} / ${sub.name} demo=${sub.demo}`);
      window.SlideRouter.refresh();
    },
    saveShareUrl(cid) {
      const c = window.OwnerStore.state.coachings.find(x => x.id === cid);
      const inp = document.getElementById("coachShareUrlInp");
      if (!c || !inp) return;
      c.shareUrl = inp.value.trim();
      window.OwnerStore.addAudit("SHARE_URL_UPDATE", `${c.name} share URL updated to ${c.shareUrl}`);
      window.OwnerUI.toast("📤 Share URL Saved!", "success");
    }
  };

  // SLIDE 1: ALL COACHINGS LIST
  window.SlideRouter.register("coachings_list", {
    title: "🏫 All Coachings & Portals",
    subtitle: "Module 04 • Click any Coaching to Open Full Workspace",
    headerRight() {
      return `<button onclick="SlideRouter.open('creator_studio', { tab: 'coaching' })" class="btn-3d b-green py-1.5 px-3 text-xs">➕ Add</button>`;
    },
    render() {
      const st = window.OwnerStore.state;
      return `
        <div class="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          ${st.coachings.map(c => `
            <div onclick="SlideRouter.open('coaching_detail', { coachingId: '${esc(c.id)}' })" class="card-3d clickable space-y-3 border-blue-500/40">
              <div class="flex items-start justify-between gap-2">
                <div class="flex items-center gap-3 min-w-0">
                  <div class="ico-3d g-blue">🏫</div>
                  <div class="min-w-0">
                    <div class="font-black text-base text-white truncate">${esc(c.name)}</div>
                    <div class="text-[11px] text-sky-300 font-bold truncate">${esc(c.url)}</div>
                  </div>
                </div>
                <span class="px-2.5 py-0.5 rounded-full text-[10px] font-black shrink-0 ${c.status === "live" ? "bg-emerald-500/20 text-emerald-300" : "bg-rose-500/20 text-rose-300"}">${esc(c.status.toUpperCase())}</span>
              </div>
              <div class="grid grid-cols-3 gap-2 text-center text-xs">
                <div class="row-3d py-2"><div class="text-[9.5px] text-slate-400 font-bold">COURSES</div><b class="text-sky-400">${c.coursesCount}</b></div>
                <div class="row-3d py-2"><div class="text-[9.5px] text-slate-400 font-bold">STUDENTS</div><b class="text-indigo-400">${c.students.toLocaleString("en-IN")}</b></div>
                <div class="row-3d py-2"><div class="text-[9.5px] text-slate-400 font-bold">REVENUE</div><b class="text-emerald-400">₹${c.revenue.toLocaleString("en-IN")}</b></div>
              </div>
              <div class="text-right text-xs font-black text-sky-300">Open Full-Screen Workspace →</div>
            </div>`).join("")}
        </div>`;
    }
  });

  // SLIDE 2: SINGLE COACHING WORKSPACE
  window.SlideRouter.register("coaching_detail", {
    title(p) {
      const c = window.OwnerStore.state.coachings.find(x => x.id === p.coachingId);
      return c ? c.name : "Coaching Workspace";
    },
    subtitle: "Full-Screen Single Coaching Command Center",
    render(params) {
      const c = window.OwnerStore.state.coachings.find(x => x.id === params.coachingId);
      if (!c) return `<div class="card-3d text-center py-10 text-rose-400 font-bold">Coaching nahi mili.</div>`;
      return `
        <div class="card-3d flex flex-wrap items-center justify-between gap-3 border-indigo-500/40">
          <div>
            <div class="text-xs font-bold text-sky-300">${esc(c.url)}</div>
            <div class="text-xs text-slate-400 mt-0.5">Slug: <b>${esc(c.slug)}</b> • Courses: <b>${c.coursesCount}</b> • Revenue: <b class="text-emerald-400">₹${c.revenue.toLocaleString("en-IN")}</b></div>
          </div>
          <button onclick="OwnerCoaching.toggleMaintenance('${esc(c.id)}')" class="btn-3d ${c.status === "maintenance" ? "b-green" : "b-rose"} py-2 px-3.5 text-xs">
            ${c.status === "maintenance" ? "🟢 Disable Maintenance" : "🚧 Maintenance Mode"}
          </button>
        </div>

        <!-- FEATURE SUB-FOLDERS FOR THIS COACHING -->
        <div class="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div onclick="SlideRouter.open('coaching_courses', { coachingId: '${esc(c.id)}' })" class="folder-3d">
            <div class="ico-3d g-indigo">🎓</div>
            <div class="font-black text-xs text-white">Courses & Demo</div>
            <span class="text-[10px] text-sky-300 font-bold">${(c.courses || []).length} Sampled / ${c.coursesCount}</span>
          </div>
          <div onclick="SlideRouter.open('users_list')" class="folder-3d">
            <div class="ico-3d g-cyan">👥</div>
            <div class="font-black text-xs text-white">Students (HP11)</div>
            <span class="text-[10px] text-sky-300 font-bold">${c.students.toLocaleString("en-IN")} Total</span>
          </div>
          <div onclick="SlideRouter.open('utr_list', { filter: 'Pending' })" class="folder-3d">
            <div class="ico-3d g-green">💳</div>
            <div class="font-black text-xs text-white">UTR & Revenue</div>
            <span class="text-[10px] text-amber-300 font-bold">${c.pendingUtrs} Pending</span>
          </div>
          <div onclick="SlideRouter.open('audit_list')" class="folder-3d">
            <div class="ico-3d g-purple">📜</div>
            <div class="font-black text-xs text-white">Activity Audit</div>
            <span class="text-[10px] text-slate-400 font-bold">Immutable Log</span>
          </div>
        </div>

        <!-- DIRECT APP SHARE URL CONTROL -->
        <div class="card-3d space-y-2.5 border-cyan-500/40">
          <div class="font-black text-xs text-cyan-300 uppercase">📤 Direct App Share / Refer URL</div>
          <div class="flex flex-wrap gap-2">
            <input id="coachShareUrlInp" type="text" value="${esc(c.shareUrl || "")}" placeholder="https://t.me/..." class="inp-3d flex-1 min-w-[200px]">
            <button onclick="OwnerCoaching.saveShareUrl('${esc(c.id)}')" class="btn-3d b-green px-4 text-xs">💾 Save URL</button>
          </div>
        </div>
      `;
    }
  });

  // SLIDE 3: COURSES & SUBJECT-WISE DEMO FULL-SCREEN SLIDE
  window.SlideRouter.register("coaching_courses", {
    title: "🎓 Courses & Subject-Wise Demo",
    subtitle: "Full-Screen Course Access Control",
    render(params) {
      const c = window.OwnerStore.state.coachings.find(x => x.id === params.coachingId);
      const courses = (c && c.courses) || [];
      if (!courses.length) {
        return `<div class="card-3d text-center py-10 text-xs text-slate-400 font-bold">Is coaching mein abhi koi sample course nahi hai — Live Mode connect karke Cloudflare Vault se load karein.</div>`;
      }
      return `
        <div class="space-y-3.5">
          ${courses.map(cr => `
            <div class="card-3d space-y-3 border-indigo-500/40">
              <div class="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <div class="text-[10px] font-black text-sky-400 uppercase">${esc(cr.server)} • ID #${esc(cr.id)}</div>
                  <div class="font-black text-sm text-white">${esc(cr.title)}</div>
                </div>
                <span class="px-2.5 py-1 rounded-full text-[10px] font-black ${cr.mode === "free" ? "bg-emerald-500 text-white" : (cr.mode === "demo" ? "bg-amber-400 text-slate-950" : "bg-rose-600 text-white")}">
                  ${cr.mode.toUpperCase()} ${cr.price > 0 ? `• ₹${cr.price}` : ""}
                </span>
              </div>

              <div class="grid grid-cols-3 gap-2">
                <button onclick="OwnerCoaching.setCourseMode('${esc(c.id)}','${esc(cr.id)}','free')" class="btn-3d ${cr.mode === "free" ? "b-green" : "b-slate"} py-2 text-xs">🆓 Free</button>
                <button onclick="OwnerCoaching.setCourseMode('${esc(c.id)}','${esc(cr.id)}','demo')" class="btn-3d ${cr.mode === "demo" ? "b-amber" : "b-slate"} py-2 text-xs">🎁 Demo</button>
                <button onclick="OwnerCoaching.setCourseMode('${esc(c.id)}','${esc(cr.id)}','paid')" class="btn-3d ${cr.mode === "paid" ? "b-rose" : "b-slate"} py-2 text-xs">🔒 Paid</button>
              </div>

              ${cr.mode === "demo" ? `
                <div class="row-3d space-y-2 border-amber-500/40">
                  <div class="text-[10.5px] font-black text-amber-300 uppercase">Subject-Wise Demo Control (Tap Switch to Toggle Demo per Subject)</div>
                  ${(cr.subjects || []).map(s => `
                    <div class="flex items-center justify-between gap-2 py-1.5 border-b border-slate-800 last:border-0 text-xs">
                      <div>
                        <div class="font-bold text-white">${esc(s.name)}</div>
                        <div class="text-[10px] text-slate-400">🎬 ${s.videos} Vid • 📄 ${s.pdfs} PDF • ${s.demo ? `🎁 ${s.demoCount} Demo Free` : "🔒 Locked"}</div>
                      </div>
                      <div onclick="OwnerCoaching.toggleSubjectDemo('${esc(c.id)}','${esc(cr.id)}','${esc(s.id)}')" class="sw-3d ${s.demo ? "on" : ""}"></div>
                    </div>`).join("")}
                </div>` : ""}
            </div>`).join("")}
        </div>`;
    }
  });
})();
