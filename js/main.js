/* main.js - Boot: wires the app shell once the DOM is ready. */
(function () {
  "use strict";
  const M4R = (globalThis.M4R = globalThis.M4R || {});

  function start() {
    if (M4R.UI && typeof M4R.UI.boot === "function") {
      M4R.UI.boot();
    }
  }

  if (typeof globalThis.document !== "undefined") {
    if (globalThis.document.readyState === "loading") {
      globalThis.document.addEventListener("DOMContentLoaded", start);
    } else {
      start();
    }
  }
})();
