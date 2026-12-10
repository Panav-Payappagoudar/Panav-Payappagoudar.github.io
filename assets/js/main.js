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
    if (!filterWrap || !postList) return;

    var buttons = filterWrap.querySelectorAll("[data-filter]");
    var rows = postList.querySelectorAll(".story-row");

    buttons.forEach(function (btn) {
      btn.addEventListener("click", function () {
        var filter = btn.getAttribute("data-filter");
        buttons.forEach(function (b) {
          b.classList.toggle("is-active", b === btn);
        });

        rows.forEach(function (row) {
          if (filter === "all") {
            row.classList.remove("is-hidden");
            return;
          }
          var tags = (row.getAttribute("data-tags") || "").split(/\s+/).filter(Boolean);
          row.classList.toggle("is-hidden", tags.indexOf(filter) === -1);
        });
      });
    });
  }

  function enhanceCodeBlocks() {
    var prose = document.getElementById("article-prose");
    if (!prose) return;

    var blocks = prose.querySelectorAll("div.highlighter-rouge, pre");
    blocks.forEach(function (block) {
      if (block.tagName.toLowerCase() === "pre" && block.closest("div.highlighter-rouge")) return;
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

  function initShareButtons() {
    document.querySelectorAll(".copy-link-btn").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var url = btn.getAttribute("data-url") || window.location.href;
        copyText(url, function () {
          var prev = btn.textContent;
          btn.textContent = "Link copied";
          setTimeout(function () {
            btn.textContent = prev;
          }, 1600);
        });
      });
    });
  }

  document.addEventListener("DOMContentLoaded", function () {
    initTopicFilters();
    enhanceCodeBlocks();
    initShareButtons();
  });
})();
