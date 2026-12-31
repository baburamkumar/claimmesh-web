(function () {
  var MODE = "flow"; // "fade" or "flow"
  var PANE_SELECTOR = "#right-pane, .right-pane, .detail-pane, aside, main > :nth-child(2)";
  var ITEM_SELECTOR = "button, a, li, .item, .card, [data-item]";

  var style = document.createElement("style");
  style.textContent =
    ".cm-pane-docked {" +
    "  position: fixed !important;" +
    "  top: 20px !important;" +
    "  z-index: 30 !important;" +
    "  max-height: calc(100vh - 40px) !important;" +
    "  overflow-y: auto !important;" +
    "  margin-top: 0 !important;" +
    "}" +
    ".cm-anim-fade-out { opacity: 0.25; transition: opacity 140ms ease; }" +
    ".cm-anim-fade-in  { opacity: 1;    transition: opacity 220ms ease; }" +
    ".cm-anim-flow-prep { opacity: 0.15; filter: blur(1px); transition: none; }" +
    ".cm-anim-flow-in   { opacity: 1;    filter: blur(0);   transition: opacity 260ms ease, filter 260ms ease; }";
  document.head.appendChild(style);

  var placeholder = null;
  var lockedRect = null;
  var scrollContainer = null;

  function getScrollTop() {
    if (scrollContainer) return scrollContainer.scrollTop;
    return window.scrollY || window.pageYOffset || document.documentElement.scrollTop || 0;
  }

  function detectScrollContainer(pane) {
    var cur = pane ? pane.parentElement : null;
    while (cur && cur !== document.body && cur !== document.documentElement) {
      var cs = window.getComputedStyle(cur);
      if (/(auto|scroll)/.test(cs.overflowY) && cur.scrollHeight > cur.clientHeight + 40) {
        return cur;
      }
      cur = cur.parentElement;
    }
    return null;
  }

  function undock(pane) {
    if (!pane) return;
    pane.classList.remove("cm-pane-docked");
    pane.style.left = "";
    pane.style.width = "";
    if (placeholder) {
      placeholder.style.display = "none";
      placeholder.style.height = "0px";
    }
    lockedRect = null;
  }

  function syncDock() {
    var pane = document.querySelector(PANE_SELECTOR);
    if (!pane || window.innerWidth < 900) {
      undock(pane);
      return;
    }

    if (!scrollContainer) {
      scrollContainer = detectScrollContainer(pane);
    }

    if (!placeholder) {
      placeholder = document.createElement("div");
      placeholder.id = "cm-pane-placeholder";
      placeholder.style.display = "none";
      placeholder.style.flexShrink = "0";
      pane.parentNode.insertBefore(placeholder, pane);
    }

    var scrollTop = getScrollTop();
    var refEl = pane.classList.contains("cm-pane-docked") ? placeholder : pane;
    var refRect = refEl.getBoundingClientRect();

    // Dock once the natural top of the pane reaches/passes 20px from the viewport top
    var shouldDock = !pane.classList.contains("cm-pane-docked")
      ? refRect.top <= 20 && scrollTop > 0
      : scrollTop > 10 && refRect.top <= 20;

    if (shouldDock) {
      if (!lockedRect) {
        lockedRect = {
          left: Math.round(refRect.left),
          width: Math.round(refRect.width),
          height: Math.round(refRect.height)
        };
      }
      placeholder.style.display = "block";
      placeholder.style.width = lockedRect.width + "px";
      placeholder.style.height = lockedRect.height + "px";

      pane.classList.add("cm-pane-docked");
      pane.style.left = lockedRect.left + "px";
      pane.style.width = lockedRect.width + "px";
    } else if (pane.classList.contains("cm-pane-docked")) {
      undock(pane);
    }
  }

  window.addEventListener("scroll", syncDock, { passive: true });
  window.addEventListener("resize", function () {
    var pane = document.querySelector(PANE_SELECTOR);
    undock(pane);
    scrollContainer = null;
    syncDock();
  });

  // Also listen on inner scroll containers once the DOM is ready
  setTimeout(function () {
    var pane = document.querySelector(PANE_SELECTOR);
    scrollContainer = pane ? detectScrollContainer(pane) : null;
    if (scrollContainer) {
      scrollContainer.addEventListener("scroll", syncDock, { passive: true });
    }
  }, 400);

  document.addEventListener("click", function (e) {
    var trigger = e.target.closest(ITEM_SELECTOR);
    if (!trigger) return;

    var pane = document.querySelector(PANE_SELECTOR);
    if (!pane || pane.contains(trigger)) return;

    if (MODE === "fade") {
      pane.classList.remove("cm-anim-fade-in");
      pane.classList.add("cm-anim-fade-out");
      setTimeout(function () {
        pane.classList.remove("cm-anim-fade-out");
        pane.classList.add("cm-anim-fade-in");
      }, 150);
    } else {
      pane.classList.remove("cm-anim-flow-in");
      pane.classList.add("cm-anim-flow-prep");
      void pane.offsetWidth;
      pane.classList.remove("cm-anim-flow-prep");
      pane.classList.add("cm-anim-flow-in");
    }
  }, true);
})();