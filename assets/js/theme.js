(function () {
  "use strict";

  var THEME_KEY = "panav-theme";
  var FONT_KEY = "panav-font";

  var THEME_LABELS = {
    light: "Light",
    dark: "Dark",
    sepia: "Sepia",
    contrast: "Contrast"
  };

  var GISCUS_THEMES = {
    light: "noborder_light",
    dark: "transparent_dark",
    sepia: "gruvbox_light",
    contrast: "dark_high_contrast"
  };

  function getCurrentTheme() {
    return document.documentElement.getAttribute("data-theme") || "light";
  }

  function getCurrentFont() {
    return document.documentElement.getAttribute("data-font") || "editorial";
  }

  function syncGiscusTheme(theme) {
    var giscusTheme = GISCUS_THEMES[theme] || "light";
    var iframe = document.querySelector("iframe.giscus-frame");
    if (iframe && iframe.contentWindow) {
      iframe.contentWindow.postMessage(
        { giscus: { setConfig: { theme: giscusTheme } } },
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

  function updateUI() {
    var activeTheme = getCurrentTheme();
    var activeFont = getCurrentFont();

    var label = document.getElementById("active-theme-label");
    if (label) {
      label.textContent = THEME_LABELS[activeTheme] || "Theme";
    }

    document.querySelectorAll("[data-set-theme]").forEach(function (btn) {
      var isMatch = btn.getAttribute("data-set-theme") === activeTheme;
      btn.classList.toggle("is-active", isMatch);
      btn.setAttribute("aria-pressed", String(isMatch));
    });

    document.querySelectorAll("[data-set-font]").forEach(function (btn) {
      var isMatch = btn.getAttribute("data-set-font") === activeFont;
      btn.classList.toggle("is-active", isMatch);
      btn.setAttribute("aria-pressed", String(isMatch));
    });
  }

  function setTheme(theme) {
    if (!THEME_LABELS[theme]) return;
    document.documentElement.setAttribute("data-theme", theme);
    try {
      localStorage.setItem(THEME_KEY, theme);
    } catch (e) {}
    updateUI();
    syncGiscusTheme(theme);
  }

  function setFont(font) {
    if (["editorial", "modern", "mono"].indexOf(font) === -1) return;
    document.documentElement.setAttribute("data-font", font);
    try {
      localStorage.setItem(FONT_KEY, font);
    } catch (e) {}
    updateUI();
  }

  document.addEventListener("DOMContentLoaded", function () {
    updateUI();
    mountGiscus();

    var toggleBtn = document.getElementById("theme-menu-btn");
    var popover = document.getElementById("theme-popover");

    function closePopover() {
      if (!popover || !toggleBtn) return;
      popover.classList.remove("is-open");
      toggleBtn.setAttribute("aria-expanded", "false");
    }

    if (toggleBtn && popover) {
      toggleBtn.addEventListener("click", function (e) {
        e.stopPropagation();
        var open = popover.classList.toggle("is-open");
        toggleBtn.setAttribute("aria-expanded", String(open));
      });

      document.addEventListener("click", function (e) {
        if (!popover.contains(e.target) && e.target !== toggleBtn) {
          closePopover();
        }
      });

      document.addEventListener("keydown", function (e) {
        if (e.key === "Escape") {
          closePopover();
        }
      });
    }

    document.querySelectorAll("[data-set-theme]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        setTheme(btn.getAttribute("data-set-theme"));
      });
    });

    document.querySelectorAll("[data-set-font]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        setFont(btn.getAttribute("data-set-font"));
      });
    });
  });
})();
