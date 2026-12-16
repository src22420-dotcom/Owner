// =========================================================================
// FULL-SCREEN SLIDE STACK ROUTER (core/slide-router.js)
// Every feature, every User click, and every UTR click opens as its own
// dedicated Full-Screen Slide with back-stack navigation!
// =========================================================================
window.SlideRouter = (function() {
  const registry = {};
  const stack = [];

  function register(slideId, handlerObj) {
    registry[slideId] = handlerObj;
  }

  function current() {
    return stack.length ? stack[stack.length - 1] : null;
  }

  function renderTop(isRoot = false) {
    const vp = document.getElementById("slideViewport");
    const entry = current();
    if (!vp || !entry) return;
    const def = registry[entry.id];
    if (!def) {
      window.OwnerUI.toast(`Module "${entry.id}" abhi plug nahi hua hai`, "warning");
      return;
    }

    const title = typeof def.title === "function" ? def.title(entry.params) : (def.title || entry.id);
    const subtitle = typeof def.subtitle === "function" ? def.subtitle(entry.params) : (def.subtitle || "Command Center");
    const headerRight = typeof def.headerRight === "function" ? def.headerRight(entry.params) : "";
    const bodyHtml = def.render(entry.params || {});

    const canGoBack = stack.length > 1;
    const esc = window.OwnerUI.esc;

    vp.innerHTML = `
      <section class="fs-slide ${isRoot ? "root-slide" : ""}" data-slide="${esc(entry.id)}">
        <header class="fs-slide-header">
          <div class="fs-container flex items-center justify-between gap-2.5">
            <div class="flex items-center gap-2.5 min-w-0">
              ${canGoBack
                ? `<button onclick="SlideRouter.back()" class="btn-3d b-slate py-2 px-3 text-xs shrink-0" title="Back">← Back</button>`
                : `<div class="w-10 h-10 rounded-2xl g-blue flex items-center justify-center text-xl shrink-0">👑</div>`}
              <div class="min-w-0">
                <div class="text-[10px] font-black uppercase tracking-wider text-sky-300 truncate">${esc(subtitle)}</div>
                <h1 class="font-black text-sm sm:text-base text-white truncate m-0 leading-tight">${esc(title)}</h1>
              </div>
            </div>
            <div class="flex items-center gap-1.5 shrink-0">
              ${canGoBack ? `<button onclick="SlideRouter.goHome()" class="btn-3d b-purple py-2 px-2.5 text-xs" title="Central Dashboard">🏠</button>` : ""}
              ${headerRight}
            </div>
          </div>
        </header>
        <div class="fs-slide-body" id="activeSlideScrollBody">
          <div class="fs-container space-y-4">
            ${bodyHtml}
          </div>
        </div>
      </section>`;

    if (typeof def.onMount === "function") {
      try { def.onMount(entry.params || {}); } catch (e) { console.error(e); }
    }
  }

  function open(slideId, params = {}) {
    if (!registry[slideId]) {
      window.OwnerUI.toast(`Slide "${slideId}" register nahi hai`, "error");
      return;
    }
    stack.push({ id: slideId, params });
    try { history.pushState({ slideIdx: stack.length - 1, id: slideId }, ""); } catch {}
    renderTop(stack.length === 1);
  }

  function replace(slideId, params = {}) {
    if (!registry[slideId]) return;
    if (stack.length) stack[stack.length - 1] = { id: slideId, params };
    else stack.push({ id: slideId, params });
    renderTop(stack.length === 1);
  }

  function back() {
    if (stack.length <= 1) return;
    stack.pop();
    renderTop(stack.length === 1);
  }

  function goHome() {
    stack.length = 0;
    stack.push({ id: "dashboard", params: {} });
    renderTop(true);
  }

  function refresh() {
    renderTop(true);
  }

  // Hardware / Browser back button pops the full-screen slide stack smoothly
  window.addEventListener("popstate", () => {
    if (stack.length > 1) {
      stack.pop();
      renderTop(stack.length === 1);
    }
  });

  return { register, open, replace, back, goHome, refresh, current, stack };
})();
