/* pane-animate.js — ClaimMesh inspector pane transition helper */
(function () {
  var inspector = document.getElementById("inspector");
  if (!inspector) return;

  var prefersReduced =
    window.matchMedia &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  var STYLE_ID = "cm-pane-animate-style";
  if (!document.getElementById(STYLE_ID)) {
    var style = document.createElement("style");
    style.id = STYLE_ID;
    style.textContent =
      "@keyframes cmPaneIn {" +
      "  0% { opacity: 0.35; transform: translateY(6px); }" +
      "  100% { opacity: 1; transform: translateY(0); }" +
      "}" +
      "#inspector.cm-pane-anim {" +
      "  animation: cmPaneIn 220ms cubic-bezier(0.22, 1, 0.36, 1);" +
      "}";
    document.head.appendChild(style);
  }

  function isExcluded(target) {
    return !!(
      target &&
      target.closest &&
      target.closest("#live-state-root, [data-no-pane-animate]")
    );
  }

  function pulseInspector() {
    if (prefersReduced) return;
    inspector.classList.remove("cm-pane-anim");
    // Force reflow so repeated clicks re-trigger smoothly
    void inspector.offsetWidth;
    inspector.classList.add("cm-pane-anim");
  }

  document.addEventListener(
    "click",
    function (e) {
      if (isExcluded(e.target)) return;
      var trigger = e.target.closest(
        ".agent-circle, .peer-arrow, .item-btn"
      );
      if (!trigger) return;
      requestAnimationFrame(pulseInspector);
    },
    true
  );

  // Also guard any external/custom events dispatched from the Cross-Agent Ledger
  window.addEventListener("claimmesh:db-updated", function (e) {
    if (e && e.detail && e.detail.source === "ledger") return;
  });
})();