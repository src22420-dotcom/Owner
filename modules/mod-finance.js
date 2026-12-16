// =========================================================================
// MODULE 07: FINANCE & STORE ENGINE (modules/mod-finance.js)
// Dual UPI Rotation, Custom QR, Discount Coupons, Activation Codes & Revenue
// =========================================================================
(function registerFinanceModule() {
  const esc = window.OwnerUI.esc;
  let finTab = "upi"; // upi | coupons | codes | revenue

  window.OwnerFinance = {
    setTab(t) { finTab = t; window.SlideRouter.refresh(); },

    async saveUpiConfig() {
      const pc = window.OwnerStore.state.finance.paymentConfig;
      pc.upi1 = (document.getElementById("finUpi1")?.value || "").trim();
      pc.upi2 = (document.getElementById("finUpi2")?.value || "").trim();
      pc.mode = document.getElementById("finUpiMode")?.value || "rotate";
      pc.qrLink = (document.getElementById("finQrLink")?.value || "").trim();
      pc.merchantName = (document.getElementById("finMerchant")?.value || "RWA Sky Portal").trim();
      pc.instructions = (document.getElementById("finInst")?.value || "").trim();

      if (window.OwnerStore.state.mode === "live") {
        const slug = window.OWNER_CONFIG.nodes.skySlug;
        await window.OwnerAPI.skyAdmin(`/api/v1/admin/sky/${slug}/config`, "POST", {
          payment_config: {
            upi1: pc.upi1, upi2: pc.upi2, mode: pc.mode, qrLink: pc.qrLink,
            merchant_name: pc.merchantName, instructions: pc.instructions
          }
        });
      }
      window.OwnerStore.addAudit("UPI_CONFIG_SAVED", `Updated Dual UPI (${pc.mode}) & QR settings`);
      window.OwnerUI.toast("💳 Dual UPI & QR Settings Saved!", "success");
    },

    async addCoupon() {
      const code = (document.getElementById("finCpCode")?.value || "").trim().toUpperCase();
      const discount = (document.getElementById("finCpDis")?.value || "").trim();
      const target = document.getElementById("finCpTarget")?.value || "ALL";
      const targetTxt = document.getElementById("finCpTarget")?.selectedOptions[0]?.textContent || target;
      if (!code || !discount) return window.OwnerUI.toast("Coupon Code aur Discount (e.g. 100 ya 20%) dalein!", "warning");

      if (window.OwnerStore.state.mode === "live") {
        const slug = window.OWNER_CONFIG.nodes.skySlug;
        await window.OwnerAPI.skyAdmin(`/api/v1/admin/sky/${slug}/coupons`, "POST", {
          code, discount, item_id: target, examName: targetTxt
        });
      }
      window.OwnerStore.state.finance.coupons.unshift({ code, discount, target, examName: targetTxt, status: "Active" });
      window.OwnerStore.addAudit("COUPON_ADDED", `Activated coupon ${code} (${discount} off)`);
      window.OwnerUI.toast(`🎟️ Coupon ${code} Activated!`, "success");
      window.SlideRouter.refresh();
    },

    async delCoupon(code) {
      if (window.OwnerStore.state.mode === "live") {
        const slug = window.OWNER_CONFIG.nodes.skySlug;
        await window.OwnerAPI.skyAdmin(`/api/v1/admin/sky/${slug}/coupons?code=${encodeURIComponent(code)}`, "DELETE");
      }
      window.OwnerStore.state.finance.coupons = window.OwnerStore.state.finance.coupons.filter(c => c.code !== code);
      window.OwnerStore.addAudit("COUPON_DELETED", `Removed coupon ${code}`);
      window.OwnerUI.toast(`🗑 Coupon ${code} Deleted`, "info");
      window.SlideRouter.refresh();
    },

    generateRandomCode() {
      const p = () => Math.random().toString(36).substring(2, 6).toUpperCase();
      const inp = document.getElementById("finAcCode");
      if (inp) inp.value = `${p()}-${p()}-${p()}-${p()}`;
    },

    async saveActivationCode() {
      const code = (document.getElementById("finAcCode")?.value || "").trim().toUpperCase();
      const sel = document.getElementById("finAcItem");
      const paidAmt = Number(document.getElementById("finAcAmt")?.value || 0);
      if (!code || !sel || !sel.value) return window.OwnerUI.toast("Code generate karein aur item choose karein!", "warning");
      const [itemId, examName] = sel.value.split("||");

      if (window.OwnerStore.state.mode === "live") {
        const slug = window.OWNER_CONFIG.nodes.skySlug;
        await window.OwnerAPI.skyAdmin(`/api/v1/admin/sky/${slug}/codes`, "POST", {
          code, item_type: "course", item_id: itemId, examName, finalPricePaid: paidAmt
        });
      }
      window.OwnerStore.state.finance.codes.unshift({ code, itemType: "course", itemId, examName, paidAmt, status: "Unused" });
      window.OwnerStore.addAudit("CODE_GENERATED", `Created activation code ${code} for ${examName}`);
      window.OwnerUI.toast(`🔑 Code ${code} Saved!`, "success");
      window.SlideRouter.refresh();
    },

    copyCode(code) {
      navigator.clipboard?.writeText(code).then(() => window.OwnerUI.toast(`📋 Copied: ${code}`, "success"));
    },

    async delCode(code) {
      if (window.OwnerStore.state.mode === "live") {
        const slug = window.OWNER_CONFIG.nodes.skySlug;
        await window.OwnerAPI.skyAdmin(`/api/v1/admin/sky/${slug}/codes?code=${encodeURIComponent(code)}`, "DELETE");
      }
      window.OwnerStore.state.finance.codes = window.OwnerStore.state.finance.codes.filter(c => c.code !== code);
      window.OwnerStore.addAudit("CODE_DELETED", `Deleted activation code ${code}`);
      window.SlideRouter.refresh();
    },

    submitRevenueDeduct() {
      const amt = Number(document.getElementById("finDeductAmt")?.value || 0);
      if (amt <= 0) return window.OwnerUI.toast("Valid ₹ amount dalein", "warning");
      window.OwnerUI.confirmCritical({
        title: `Deduct ₹${amt} from Revenue?`,
        message: "Refund ya expense adjustment ke liye total revenue se amount minus ho jayega.",
        confirmLabel: `Yes, Minus ₹${amt}`,
        danger: true,
        onConfirm: async () => {
          if (window.OwnerStore.state.mode === "live") {
            const slug = window.OWNER_CONFIG.nodes.skySlug;
            await window.OwnerAPI.skyAdmin(`/api/v1/admin/sky/${slug}/revenue`, "POST", { deduct_amount: amt });
          }
          const rev = window.OwnerStore.state.revenue;
          rev.deducted += amt;
          rev.total = Math.max(0, rev.total - amt);
          window.OwnerStore.addAudit("REVENUE_MINUS", `Manually deducted ₹${amt} (Refund/Expense)`);
          window.OwnerUI.toast(`📉 ₹${amt} Minus Applied!`, "success");
          window.SlideRouter.refresh();
        }
      });
    }
  };

  window.SlideRouter.register("finance_hub", {
    title: "💰 Finance, Dual UPI, Coupons & Codes",
    subtitle: "Module 07 • Complete Store & Revenue Control",
    headerRight() {
      return `<button onclick="SlideRouter.open('utr_list', { filter: 'Pending' })" class="btn-3d b-amber py-1.5 px-3 text-xs">💳 UTRs</button>`;
    },
    render() {
      const st = window.OwnerStore.state;
      const pc = st.finance.paymentConfig;
      const allCourses = st.coachings.flatMap(c => (c.courses || []).map(cr => ({ id: cr.id, title: `${cr.title} (${c.name})` })));

      let body = "";
      if (finTab === "upi") {
        body = `
          <div class="card-3d space-y-3 border-emerald-500/40 text-xs">
            <div class="font-black text-sm text-emerald-300">🏦 Dual UPI Auto-Rotation & Custom QR</div>
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <div><label class="font-bold text-emerald-300">UPI ID 1</label><input id="finUpi1" type="text" value="${esc(pc.upi1)}" class="inp-3d mt-1"></div>
              <div><label class="font-bold text-sky-300">UPI ID 2</label><input id="finUpi2" type="text" value="${esc(pc.upi2)}" class="inp-3d mt-1"></div>
              <div>
                <label class="font-bold text-slate-300">Rotation Mode</label>
                <select id="finUpiMode" class="inp-3d mt-1">
                  <option value="rotate" ${pc.mode === "rotate" ? "selected" : ""}>Automatic Rotation (UPI 1 ↔ UPI 2)</option>
                  <option value="upi1" ${pc.mode === "upi1" ? "selected" : ""}>Always UPI 1</option>
                  <option value="upi2" ${pc.mode === "upi2" ? "selected" : ""}>Always UPI 2</option>
                </select>
              </div>
              <div><label class="font-bold text-amber-300">Custom QR Image URL (Blank = Auto QR)</label><input id="finQrLink" type="text" value="${esc(pc.qrLink)}" class="inp-3d mt-1"></div>
              <div class="sm:col-span-2"><label class="font-bold text-slate-300">Merchant Display Name</label><input id="finMerchant" type="text" value="${esc(pc.merchantName)}" class="inp-3d mt-1"></div>
              <div class="sm:col-span-2"><label class="font-bold text-slate-300">Checkout Payment Instructions</label><textarea id="finInst" rows="2" class="inp-3d mt-1">${esc(pc.instructions)}</textarea></div>
            </div>
            <button onclick="OwnerFinance.saveUpiConfig()" class="btn-3d b-green w-full py-3 text-sm">💾 Save Dual UPI & QR Config</button>
          </div>`;
      } else if (finTab === "coupons") {
        body = `
          <div class="card-3d space-y-3 border-amber-500/40 text-xs">
            <div class="font-black text-sm text-amber-300">🎟️ Create Discount Coupon (Flat ₹ or %)</div>
            <div class="grid grid-cols-1 sm:grid-cols-3 gap-2">
              <input id="finCpCode" type="text" placeholder="Code e.g. NEWYEAR50" class="inp-3d uppercase">
              <input id="finCpDis" type="text" placeholder="Discount: 100 or 20%" class="inp-3d">
              <select id="finCpTarget" class="inp-3d">
                <option value="ALL">🌍 ALL Courses & Tests</option>
                ${allCourses.map(c => `<option value="${esc(c.id)}">${esc(c.title)}</option>`).join("")}
              </select>
            </div>
            <button onclick="OwnerFinance.addCoupon()" class="btn-3d b-amber w-full py-2.5">➕ Activate Coupon</button>
          </div>
          <div class="space-y-2">
            ${st.finance.coupons.map(c => `
              <div class="row-3d flex items-center justify-between gap-2 text-xs">
                <div><b class="text-amber-300 font-mono text-sm">${esc(c.code)}</b> • Off: <b class="text-emerald-400">${esc(c.discount)}</b><div class="text-[10.5px] text-slate-400">For: ${esc(c.examName)}</div></div>
                <button onclick="OwnerFinance.delCoupon('${esc(c.code)}')" class="btn-3d b-rose py-1.5 px-2.5 text-[10px]">🗑</button>
              </div>`).join("")}
          </div>`;
      } else if (finTab === "codes") {
        body = `
          <div class="card-3d space-y-3 border-purple-500/40 text-xs">
            <div class="font-black text-sm text-purple-300">🔑 Activation Codes Generator</div>
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <select id="finAcItem" class="inp-3d">
                <option value="">-- Choose Course / Test --</option>
                ${allCourses.map(c => `<option value="${esc(c.id)}||${esc(c.title)}">${esc(c.title)}</option>`).join("")}
              </select>
              <input id="finAcAmt" type="number" placeholder="Paid ₹ (For Revenue Report)" value="499" class="inp-3d">
            </div>
            <div class="flex gap-2">
              <input id="finAcCode" type="text" placeholder="Click Generate..." class="inp-3d font-mono text-center text-sky-300 flex-1">
              <button onclick="OwnerFinance.generateRandomCode()" class="btn-3d b-amber px-4 shrink-0">⚡ Gen</button>
              <button onclick="OwnerFinance.saveActivationCode()" class="btn-3d b-green px-4 shrink-0">💾 Save</button>
            </div>
          </div>
          <div class="space-y-2">
            ${st.finance.codes.map(c => `
              <div class="row-3d flex flex-wrap items-center justify-between gap-2 text-xs">
                <div>
                  <b class="font-mono text-sky-300 text-sm">${esc(c.code)}</b>
                  <span class="ml-1.5 px-2 py-0.5 rounded-full text-[9.5px] font-black ${c.status === "Unused" ? "bg-emerald-500/20 text-emerald-300" : "bg-slate-700 text-slate-300"}">${esc(c.status)}</span>
                  <div class="text-[10.5px] text-slate-400 mt-0.5">${esc(c.examName)} • ₹${c.paidAmt}</div>
                </div>
                <div class="flex gap-1.5">
                  <button onclick="OwnerFinance.copyCode('${esc(c.code)}')" class="btn-3d b-blue py-1 px-2.5 text-[10px]">📋</button>
                  <button onclick="OwnerFinance.delCode('${esc(c.code)}')" class="btn-3d b-rose py-1 px-2.5 text-[10px]">🗑</button>
                </div>
              </div>`).join("")}
          </div>`;
      } else {
        body = `
          <div class="grid grid-cols-1 sm:grid-cols-3 gap-3 text-center">
            <div class="card-3d border-emerald-500/40"><div class="text-[10px] font-black text-emerald-300">NET REVENUE</div><div class="text-2xl font-black text-emerald-400 mt-1">₹ ${st.revenue.total.toLocaleString("en-IN")}</div></div>
            <div class="card-3d border-sky-500/40"><div class="text-[10px] font-black text-sky-300">TODAY'S COLLECTION</div><div class="text-2xl font-black text-sky-400 mt-1">₹ ${st.revenue.today.toLocaleString("en-IN")}</div></div>
            <div class="card-3d border-rose-500/40"><div class="text-[10px] font-black text-rose-300">REFUNDS / MINUS</div><div class="text-2xl font-black text-rose-400 mt-1">₹ ${st.revenue.deducted.toLocaleString("en-IN")}</div></div>
          </div>
          <div class="card-3d space-y-2.5 border-rose-500/40 text-xs">
            <div class="font-black text-sm text-rose-400">📉 Manual Revenue Adjustment (Refund / Server Expense)</div>
            <div class="flex gap-2">
              <input id="finDeductAmt" type="number" placeholder="Amount to minus (₹)" class="inp-3d flex-1">
              <button onclick="OwnerFinance.submitRevenueDeduct()" class="btn-3d b-rose px-5">Minus (-)</button>
            </div>
          </div>`;
      }

      return `
        <div class="flex gap-2 overflow-x-auto pb-1">
          <button onclick="OwnerFinance.setTab('upi')" class="chip-3d ${finTab === "upi" ? "active" : ""}">🏦 Dual UPI & QR</button>
          <button onclick="OwnerFinance.setTab('coupons')" class="chip-3d ${finTab === "coupons" ? "active" : ""}">🎟️ Coupons (${st.finance.coupons.length})</button>
          <button onclick="OwnerFinance.setTab('codes')" class="chip-3d ${finTab === "codes" ? "active" : ""}">🔑 Activation Codes (${st.finance.codes.length})</button>
          <button onclick="OwnerFinance.setTab('revenue')" class="chip-3d ${finTab === "revenue" ? "active" : ""}">📊 Revenue Ledger</button>
        </div>
        ${body}
      `;
    }
  });
})();
