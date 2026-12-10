(function () {
  "use strict";

  function initMobileNav() {
    var btn = document.getElementById("mobile-nav-btn");
    var nav = document.getElementById("site-nav");
    if (!btn || !nav) return;

    btn.addEventListener("click", function () {
      var open = nav.classList.toggle("is-open");
      btn.setAttribute("aria-expanded", String(open));
    });
  }

  function initHomeFilters() {
    var filterBar = document.getElementById("home-tag-filters");
    var postList = document.getElementById("home-post-list");
    if (!filterBar || !postList) return;

    var buttons = filterBar.querySelectorAll("[data-filter]");
    var cards = postList.querySelectorAll(".post-card");

    buttons.forEach(function (btn) {
      btn.addEventListener("click", function () {
        var filter = btn.getAttribute("data-filter");

        buttons.forEach(function (b) {
          b.classList.toggle("is-active", b === btn);
        });

        cards.forEach(function (card) {
          if (filter === "all") {
            card.classList.remove("is-hidden");
            return;
          }
          var tags = (card.getAttribute("data-tags") || "").split(/\s+/).filter(Boolean);
          card.classList.toggle("is-hidden", tags.indexOf(filter) === -1);
        });
      });
    });
  }

  function initReadingProgress() {
    var bar = document.getElementById("reading-progress");
    var prose = document.getElementById("article-prose");
    if (!bar || !prose) return;

    function update() {
      var rect = prose.getBoundingClientRect();
      var total = prose.offsetHeight - window.innerHeight * 0.65;
      if (total <= 0) {
        bar.style.width = "100%";
        return;
      }
      var scrolled = -rect.top + window.innerHeight * 0.15;
      var pct = Math.max(0, Math.min(100, (scrolled / total) * 100));
      bar.style.width = pct.toFixed(1) + "%";
    }

    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update, { passive: true });
    update();
  }

  function initTableOfContents() {
    var tocBox = document.getElementById("article-toc-box");
    var tocList = document.getElementById("article-toc-list");
    var prose = document.getElementById("article-prose");
    if (!tocBox || !tocList || !prose) return;

    var headings = prose.querySelectorAll("h2, h3");
    if (headings.length < 2) return;

    var usedIds = {};
    headings.forEach(function (h) {
      if (!h.id) {
        var slug = h.textContent
          .toLowerCase()
          .trim()
          .replace(/[^\w\s-]/g, "")
          .replace(/\s+/g, "-");
        if (!slug) slug = "section";
        var unique = slug;
        var count = 2;
        while (usedIds[unique] || document.getElementById(unique)) {
          unique = slug + "-" + count++;
        }
        h.id = unique;
      }
      usedIds[h.id] = true;

      var li = document.createElement("li");
      li.className = h.tagName.toLowerCase() === "h3" ? "toc-h3" : "toc-h2";
      var link = document.createElement("a");
      link.href = "#" + h.id;
      link.textContent = h.textContent;
      li.appendChild(link);
      tocList.appendChild(li);
    });

    tocBox.hidden = false;
  }

  function detectLanguage(container) {
    var classes = (container.className || "").split(/\s+/);
    for (var i = 0; i < classes.length; i++) {
      if (classes[i].indexOf("language-") === 0) {
        return classes[i].replace("language-", "");
      }
    }
    var codeEl = container.querySelector("code");
    if (codeEl && codeEl.className) {
      var codeClasses = codeEl.className.split(/\s+/);
      for (var j = 0; j < codeClasses.length; j++) {
        if (codeClasses[j].indexOf("language-") === 0) {
          return codeClasses[j].replace("language-", "");
        }
      }
    }
    return "code";
  }

  function enhanceCodeBlocks() {
    var prose = document.getElementById("article-prose");
    if (!prose) return;

    var blocks = prose.querySelectorAll("div.highlighter-rouge, pre");
    blocks.forEach(function (block) {
      if (block.tagName.toLowerCase() === "pre" && block.closest("div.highlighter-rouge")) {
        return;
      }
      if (block.closest(".code-block-wrap")) return;

      var pre = block.tagName.toLowerCase() === "pre" ? block : block.querySelector("pre");
      if (!pre) return;

      var lang = detectLanguage(block);
      var wrapper = document.createElement("div");
      wrapper.className = "code-block-wrap";

      var bar = document.createElement("div");
      bar.className = "code-block-bar";

      var langLabel = document.createElement("span");
      langLabel.className = "code-lang";
      langLabel.textContent = lang;

      var copyBtn = document.createElement("button");
      copyBtn.type = "button";
      copyBtn.className = "copy-code-btn";
      copyBtn.textContent = "Copy";
      copyBtn.setAttribute("aria-label", "Copy code to clipboard");

      copyBtn.addEventListener("click", function () {
        var text = pre.innerText || pre.textContent || "";
        var done = function () {
          copyBtn.textContent = "Copied!";
          copyBtn.classList.add("is-copied");
          setTimeout(function () {
            copyBtn.textContent = "Copy";
            copyBtn.classList.remove("is-copied");
          }, 1800);
        };

        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(text).then(done).catch(function () {
            fallbackCopy(text, done);
          });
        } else {
          fallbackCopy(text, done);
        }
      });

      bar.appendChild(langLabel);
      bar.appendChild(copyBtn);

      block.parentNode.insertBefore(wrapper, block);
      wrapper.appendChild(bar);
      wrapper.appendChild(block);
    });
  }

  function fallbackCopy(text, cb) {
    var ta = document.createElement("textarea");
    ta.value = text;
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    try {
      document.execCommand("copy");
      cb();
    } catch (e) {}
    document.body.removeChild(ta);
  }

  document.addEventListener("DOMContentLoaded", function () {
    initMobileNav();
    initHomeFilters();
    initReadingProgress();
    initTableOfContents();
    enhanceCodeBlocks();
  });
})();
