(function () {
  "use strict";

  var cachedPosts = null;
  var fetchPromise = null;

  function escapeHtml(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function escapeRegExp(str) {
    return str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  }

  function highlightText(text, query) {
    var safe = escapeHtml(text);
    if (!query) return safe;
    var terms = query.trim().split(/\s+/).filter(Boolean).map(escapeRegExp);
    if (!terms.length) return safe;
    var regex = new RegExp("(" + terms.join("|") + ")", "gi");
    return safe.replace(regex, "<mark>$1</mark>");
  }

  function loadIndex() {
    if (cachedPosts) return Promise.resolve(cachedPosts);
    if (fetchPromise) return fetchPromise;

    var url = (window.BLOG_CONFIG && window.BLOG_CONFIG.searchUrl) || "/search.json";
    fetchPromise = fetch(url)
      .then(function (res) {
        if (!res.ok) throw new Error("Failed to load search index");
        return res.json();
      })
      .then(function (data) {
        cachedPosts = Array.isArray(data) ? data : [];
        return cachedPosts;
      })
      .catch(function () {
        cachedPosts = [];
        return cachedPosts;
      });

    return fetchPromise;
  }

  function scorePost(post, terms) {
    var title = (post.title || "").toLowerCase();
    var tags = (post.tags || []).join(" ").toLowerCase();
    var categories = (post.categories || []).join(" ").toLowerCase();
    var excerpt = (post.excerpt || "").toLowerCase();
    var content = (post.content || "").toLowerCase();

    var score = 0;
    for (var i = 0; i < terms.length; i++) {
      var term = terms[i];
      var hit = false;
      if (title.indexOf(term) !== -1) {
        score += 10;
        hit = true;
      }
      if (tags.indexOf(term) !== -1 || categories.indexOf(term) !== -1) {
        score += 6;
        hit = true;
      }
      if (excerpt.indexOf(term) !== -1) {
        score += 4;
        hit = true;
      }
      if (content.indexOf(term) !== -1) {
        score += 2;
        hit = true;
      }
      if (!hit) return 0;
    }
    return score;
  }

  function renderResults(container, posts, query) {
    if (!container) return;
    var q = (query || "").trim();

    if (!q) {
      if (!posts.length) {
        container.innerHTML = '<p style="padding: 12px; color: var(--text-muted); margin: 0;">No posts published yet.</p>';
        return;
      }
      container.innerHTML = posts.slice(0, 5).map(function (post) {
        return renderItem(post, "");
      }).join("");
      return;
    }

    var terms = q.toLowerCase().split(/\s+/).filter(Boolean);
    var matches = posts
      .map(function (post) {
        return { post: post, score: scorePost(post, terms) };
      })
      .filter(function (entry) {
        return entry.score > 0;
      })
      .sort(function (a, b) {
        return b.score - a.score;
      });

    if (!matches.length) {
      container.innerHTML =
        '<p style="padding: 16px 12px; color: var(--text-muted); margin: 0;">No posts matched "' +
        escapeHtml(q) +
        '".</p>';
      return;
    }

    container.innerHTML = matches.map(function (entry) {
      return renderItem(entry.post, q);
    }).join("");
  }

  function renderItem(post, query) {
    var tagsText = (post.tags || []).slice(0, 3).map(function (t) {
      return "#" + escapeHtml(t);
    }).join(" ");

    return (
      '<a class="search-result-item" href="' + escapeHtml(post.url) + '">' +
      '<h3 class="search-result-title">' + highlightText(post.title, query) + "</h3>" +
      '<div class="search-result-meta">' +
      escapeHtml(post.date) + " &middot; " + escapeHtml(post.readingTime) +
      (tagsText ? " &middot; " + tagsText : "") +
      "</div>" +
      '<p class="search-result-snippet">' + highlightText(post.excerpt, query) + "</p>" +
      "</a>"
    );
  }

  function bindSearch(inputEl, resultsEl) {
    if (!inputEl || !resultsEl) return;

    function run() {
      loadIndex().then(function (posts) {
        renderResults(resultsEl, posts, inputEl.value);
      });
    }

    inputEl.addEventListener("input", run);
    run();
  }

  document.addEventListener("DOMContentLoaded", function () {
    // Dedicated /search/ page
    var pageInput = document.getElementById("page-search-input");
    var pageResults = document.getElementById("page-search-results");
    if (pageInput && pageResults) {
      var params = new URLSearchParams(window.location.search);
      var initialQ = params.get("q");
      if (initialQ) pageInput.value = initialQ;
      bindSearch(pageInput, pageResults);
    }

    // Quick search modal (Ctrl+K / Cmd+K / '/')
    var modalBackdrop = document.getElementById("search-modal-backdrop");
    var modalInput = document.getElementById("modal-search-input");
    var modalResults = document.getElementById("modal-search-results");
    var openBtn = document.getElementById("open-search-btn");

    if (!modalBackdrop || !modalInput || !modalResults) return;

    var modalBound = false;

    function openModal() {
      modalBackdrop.classList.add("is-open");
      if (!modalBound) {
        bindSearch(modalInput, modalResults);
        modalBound = true;
      }
      setTimeout(function () {
        modalInput.focus();
      }, 20);
    }

    function closeModal() {
      modalBackdrop.classList.remove("is-open");
    }

    if (openBtn) {
      openBtn.addEventListener("click", openModal);
    }

    modalBackdrop.addEventListener("click", function (e) {
      if (e.target === modalBackdrop) closeModal();
    });

    document.addEventListener("keydown", function (e) {
      var targetTag = (e.target && e.target.tagName) || "";
      var isTyping =
        targetTag === "INPUT" ||
        targetTag === "TEXTAREA" ||
        (e.target && e.target.isContentEditable);

      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        if (modalBackdrop.classList.contains("is-open")) closeModal();
        else openModal();
      } else if (e.key === "/" && !isTyping) {
        e.preventDefault();
        openModal();
      } else if (e.key === "Escape" && modalBackdrop.classList.contains("is-open")) {
        closeModal();
      }
    });
  });
})();
