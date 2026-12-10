(function () {
  "use strict";

  var THEME_KEY = "panav-theme";
  var THEMES = ["light", "dark", "sepia"];

  var GISCUS_THEMES = {
    light: "noborder_light",
    dark: "transparent_dark",
    sepia: "gruvbox_light"
  };

  function getCurrentTheme() {
    return document.documentElement.getAttribute("data-theme") || "light";
  }

  function syncGiscusTheme(theme) {
    var iframe = document.querySelector("iframe.giscus-frame");
    if (iframe && iframe.contentWindow) {
      iframe.contentWindow.postMessage(
        { giscus: { setConfig: { theme: GISCUS_THEMES[theme] || "light" } } },
        "https://giscus.app"
      );
    }
  }

  function mountGiscus() {
    var container = document.getElementById("giscus-container");
    if (!container || container.getAttribute("data-mounted") === "true") return;

    var repoId = container.getAttribute("data-repo-id");
    var categoryId = container.getAttribute("data-category-id");
    if (!repoId || !categoryId) return;

    container.setAttribute("data-mounted", "true");
    var currentTheme = getCurrentTheme();

    var script = document.createElement("script");
    script.src = "https://giscus.app/client.js";
    script.async = true;
    script.crossOrigin = "anonymous";
    script.setAttribute("data-repo", container.getAttribute("data-repo"));
    script.setAttribute("data-repo-id", repoId);
    script.setAttribute("data-category", container.getAttribute("data-category") || "General");
    script.setAttribute("data-category-id", categoryId);
    script.setAttribute("data-mapping", container.getAttribute("data-mapping") || "pathname");
    script.setAttribute("data-strict", "0");
    script.setAttribute("data-reactions-enabled", container.getAttribute("data-reactions") || "1");
    script.setAttribute("data-emit-metadata", "0");
    script.setAttribute("data-input-position", container.getAttribute("data-input-position") || "top");
    script.setAttribute("data-theme", GISCUS_THEMES[currentTheme] || "light");
    script.setAttribute("data-lang", container.getAttribute("data-lang") || "en");
    container.appendChild(script);
  }

  function updateButtonTitle(btn, theme) {
    if (!btn) return;
    var label = theme.charAt(0).toUpperCase() + theme.slice(1);
    btn.setAttribute("title", "Theme: " + label + " (click to switch)");
    btn.setAttribute("aria-label", "Current theme: " + label + ". Switch theme");
  }

  document.addEventListener("DOMContentLoaded", function () {
    mountGiscus();

    var cycleBtn = document.getElementById("theme-cycle-btn");
    updateButtonTitle(cycleBtn, getCurrentTheme());

    if (cycleBtn) {
      cycleBtn.addEventListener("click", function () {
        var current = getCurrentTheme();
        var next = THEMES[(THEMES.indexOf(current) + 1) % THEMES.length];
        document.documentElement.setAttribute("data-theme", next);
        try {
          localStorage.setItem(THEME_KEY, next);
        } catch (e) {}
        updateButtonTitle(cycleBtn, next);
        syncGiscusTheme(next);
      });
    }
  });
})();
