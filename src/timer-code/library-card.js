// Modal open/close: the library card's own script, from library.html.
(function () {
  function findCard(el) { return el.closest("[data-proto-card]"); }

  function readMs(name, fallback) {
    var raw = getComputedStyle(document.documentElement)
      .getPropertyValue(name).trim();
    if (!raw) return fallback;
    if (raw.slice(-2) === "ms") return parseFloat(raw);
    if (raw.slice(-1) === "s") return parseFloat(raw) * 1000;
    var n = parseFloat(raw);
    return isNaN(n) ? fallback : n;
  }

  document.addEventListener("click", function (e) {
    var animateBtn = e.target.closest("button[data-proto]");
    if (animateBtn) {
      var proto = animateBtn.getAttribute("data-proto");
      var card = findCard(animateBtn);
      if (!card) return;
      switch (proto) {
        case "7": {
          var modal = card.querySelector("[data-proto-modal]");
          if (modal.classList.contains("is-open")) {
            modal.classList.remove("is-open");
            modal.classList.add("is-closing");
            window.setTimeout(function () {
              modal.classList.remove("is-closing");
            }, readMs("--p7-close-dur", 150));
          } else {
            modal.classList.remove("is-closing");
            modal.classList.add("is-open");
          }
          break;
        }
      }
      return;
    }
  });
})();
