(function () {
  "use strict";

  function copyText(text, onDone) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(onDone).catch(function () {
        fallbackCopy(text, onDone);
      });
    } else {
      fallbackCopy(text, onDone);
    }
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
      if (cb) cb();
    } catch (e) {}
    document.body.removeChild(ta);
  }

  function initTopicFilters() {
    var filterWrap = document.getElementById("home-tag-filters");
    var postList = document.getElementById("home-post-list");
    var filterBar = document.getElementById("active-filter-bar");
    var filterName = document.getElementById("active-filter-name");
    var clearBtn = document.getElementById("clear-filter-btn");

    if (!filterWrap || !postList) return;

    var pills = filterWrap.querySelectorAll("[data-filter]");
    var cards = postList.querySelectorAll(".story-row");
    var activeFilter = null;

    function applyFilter(slug, label) {
      activeFilter = slug;
      pills.forEach(function (pill) {
        pill.classList.toggle("is-active", pill.getAttribute("data-filter") === slug);
      });

      cards.forEach(function (card) {
        if (!slug) {
          card.classList.remove("is-hidden");
          return;
        }
        var tags = (card.getAttribute("data-tags") || "").split(/\s+/).filter(Boolean);
        card.classList.toggle("is-hidden", tags.indexOf(slug) === -1);
      });

      if (filterBar && filterName) {
        filterBar.classList.toggle("is-visible", Boolean(slug));
        filterName.textContent = label || slug || "";
      }
    }

    pills.forEach(function (pill) {
      pill.addEventListener("click", function () {
        var slug = pill.getAttribute("data-filter");
        var label = pill.getAttribute("data-label") || pill.textContent;
        if (activeFilter === slug) {
          applyFilter(null, "");
        } else {
          applyFilter(slug, label);
        }
      });
    });

    if (clearBtn) {
      clearBtn.addEventListener("click", function () {
        applyFilter(null, "");
      });
    }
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

      var wrapper = document.createElement("div");
      wrapper.className = "code-block-wrap";

      var copyBtn = document.createElement("button");
      copyBtn.type = "button";
      copyBtn.className = "copy-code-btn";
      copyBtn.textContent = "Copy";
      copyBtn.setAttribute("aria-label", "Copy code");

      copyBtn.addEventListener("click", function () {
        var text = pre.innerText || pre.textContent || "";
        copyText(text, function () {
          copyBtn.textContent = "Copied";
          copyBtn.classList.add("is-copied");
          setTimeout(function () {
            copyBtn.textContent = "Copy";
            copyBtn.classList.remove("is-copied");
          }, 1600);
        });
      });

      block.parentNode.insertBefore(wrapper, block);
      wrapper.appendChild(copyBtn);
      wrapper.appendChild(block);
    });
  }

  function initCopyLinkButtons() {
    document.querySelectorAll(".copy-link-btn").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var url = btn.getAttribute("data-url") || window.location.href;
        copyText(url, function () {
          var label = btn.querySelector("span");
          if (label) {
            var prev = label.textContent;
            label.textContent = "Copied";
            setTimeout(function () {
              label.textContent = prev;
            }, 1500);
          } else {
            btn.style.color = "var(--accent)";
            setTimeout(function () {
              btn.style.color = "";
            }, 1500);
          }
        });
      });
    });
  }

  document.addEventListener("DOMContentLoaded", function () {
    initTopicFilters();
    enhanceCodeBlocks();
    initCopyLinkButtons();
  });
})();
