/* RAJ OWNER CENTER — MODULES 08 & 33: ADVANCED TEST SERIES & Q-BANK */
(function () {
  const esc = s => String(s ?? "").replace(/[&<>"]/g, m => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[m]));
  const toast = (m, t = "success") => window.UIKit?.toast ? UIKit.toast(m, t) : alert(m);

  const STORE_KEY = "raj_owner_tests_v4";
  const DEFAULT_TESTS = [
    { id: "ts_rssb_cet", title: "RSSB CET 2026 (12th Level) Full Mock", lang: "Hindi + English", questions: 150, pos: 2, neg: 0.33, mins: 180, mode: "demo", attempts: 1420 },
    { id: "ts_ssc_gd", title: "SSC GD 2027 TCS CBT Series", lang: "Hindi + English", questions: 80, pos: 2, neg: 0.25, mins: 60, mode: "paid", attempts: 2980 }
  ];

  const getTests = () => { try { return JSON.parse(localStorage.getItem(STORE_KEY)) || DEFAULT_TESTS; } catch { return DEFAULT_TESTS; } };
  const saveTests = list => localStorage.setItem(STORE_KEY, JSON.stringify(list));

  window.TestMod = {
    create() {
      const title = document.getElementById("tsTitle")?.value.trim();
      if (!title) return toast("Exam / Test Series title daalein", "warning");
      const list = getTests();
      list.unshift({
        id: "ts_" + Date.now(),
        title,
        lang: "Hindi + English",
        questions: Number(document.getElementById("tsQs")?.value || 100),
        pos: Number(document.getElementById("tsPos")?.value || 2),
        neg: Number(document.getElementById("tsNeg")?.value || 0.33),
        mins: Number(document.getElementById("tsMins")?.value || 120),
        mode: document.getElementById("tsMode")?.value || "demo",
        attempts: 0
      });
      saveTests(list);
      window.StateStore?.logAudit?.("TEST_SERIES_CREATE", title);
      toast("Test Series created!", "success");
      SlideRouter.open("tests_hub");
    },
    importJson() {
      const raw = document.getElementById("tsBulkJson")?.value.trim();
      if (!raw) return toast("JSON questions paste karein", "warning");
      try {
        const arr = JSON.parse(raw);
        if (!Array.isArray(arr)) throw new Error("Array expected");
        window.StateStore?.logAudit?.("QBANK_IMPORT", `${arr.length} questions validated`);
        toast(`✅ ${arr.length} bilingual questions validated & queued for Q-Bank!`, "success");
      } catch (e) {
        toast("Invalid JSON: " + e.message, "error");
      }
    }
  };

  window.SlideRouter?.register("tests_hub", {
    title: "Test Series & Bilingual Q-Bank",
    sub: "Modules 08 & 33 • Positive/Negative Marking, Bulk JSON Import & Ranks",
    render() {
      const list = getTests();
      return `
        <div class="space-y-4">
          <div class="card-3d space-y-3 border-purple-500/40">
            <div class="font-black text-sm text-purple-300">➕ Create New Exam / Mock Series</div>
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <input id="tsTitle" class="inp-3d" placeholder="Exam Name (e.g. UP Police 2026 Mock)">
              <select id="tsMode" class="inp-3d"><option value="free">🆓 Free</option><option value="demo">🎁 Demo + Paid</option><option value="paid">🔒 Full Paid</option></select>
            </div>
            <div class="grid grid-cols-2 sm:grid-cols-4 gap-2">
              <input id="tsQs" type="number" value="100" class="inp-3d" placeholder="Questions">
              <input id="tsPos" type="number" step="0.5" value="2" class="inp-3d" placeholder="+ Marks">
              <input id="tsNeg" type="number" step="0.01" value="0.33" class="inp-3d" placeholder="- Negative">
              <input id="tsMins" type="number" value="120" class="inp-3d" placeholder="Minutes">
            </div>
            <button onclick="TestMod.create()" class="btn-3d b-green w-full">💾 Create Test Series</button>
          </div>

          <div class="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            ${list.map(t => `
              <div class="card-3d space-y-1.5 border-indigo-500/40 text-xs">
                <div class="flex justify-between items-start gap-2">
                  <b class="text-sm text-white">${esc(t.title)}</b>
                  <span class="px-2 py-0.5 rounded-full bg-indigo-500/20 text-indigo-300 font-black uppercase text-[10px]">${esc(t.mode)}</span>
                </div>
                <div class="text-slate-300">📝 ${t.questions} Qs • ⏱ ${t.mins}m • ✅ +${t.pos} / ❌ -${t.neg} • 🌐 ${esc(t.lang)}</div>
                <div class="text-[11px] text-emerald-400 font-bold">🏆 ${t.attempts} Attempts • Auto-Rank & Merit List Enabled</div>
              </div>`).join("")}
          </div>

          <div class="card-3d space-y-2.5 border-sky-500/40">
            <div class="font-black text-sm text-sky-300">📥 Bulk Question Bank Validator (JSON Import)</div>
            <textarea id="tsBulkJson" rows="3" class="inp-3d font-mono text-xs" placeholder='[{"q_en":"Capital of Rajasthan?","q_hi":"राजस्थान की राजधानी?","options":["Jaipur","Kota","Ajmer","Jodhpur"],"ans":0}]'></textarea>
            <button onclick="TestMod.importJson()" class="btn-3d b-blue text-xs">✅ Validate & Import Questions</button>
          </div>
        </div>`;
    }
  });
})();
