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

  function findMatches(posts, query) {
    var q = (query || "").trim().toLowerCase();
    if (!q) return [];
    var terms = q.split(/\s+/).filter(Boolean);

    return posts
      .map(function (post) {
        var title = (post.title || "").toLowerCase();
        var tags = (post.tags || []).join(" ").toLowerCase();
        var categories = (post.categories || []).join(" ").toLowerCase();
        var excerpt = (post.excerpt || "").toLowerCase();
        var content = (post.content || "").toLowerCase();

        var score = 0;
        for (var i = 0; i < terms.length; i++) {
          var term = terms[i];
          var hit = false;
          if (title.indexOf(term) !== -1) { score += 10; hit = true; }
          if (tags.indexOf(term) !== -1 || categories.indexOf(term) !== -1) { score += 6; hit = true; }
          if (excerpt.indexOf(term) !== -1) { score += 4; hit = true; }
          if (content.indexOf(term) !== -1) { score += 2; hit = true; }
          if (!hit) return { post: post, score: 0 };
        }
        return { post: post, score: score };
      })
      .filter(function (item) {
        return item.score > 0;
      })
      .sort(function (a, b) {
        return b.score - a.score;
      })
      .map(function (item) {
        return item.post;
      });
  }

  function renderHeaderDropdown(dropdown, posts, query) {
    var q = (query || "").trim();
    if (!q) {
      dropdown.classList.remove("is-open");
      dropdown.innerHTML = "";
      return;
    }

    var matches = findMatches(posts, q).slice(0, 6);
    if (!matches.length) {
      dropdown.innerHTML =
        '<div class="search-dropdown-item"><div class="search-dropdown-meta">No stories found for "' +
        escapeHtml(q) +
        '"</div></div>';
      dropdown.classList.add("is-open");
      return;
    }

    dropdown.innerHTML = matches
      .map(function (post) {
        return (
          '<a class="search-dropdown-item" href="' + escapeHtml(post.url) + '">' +
          '<div class="search-dropdown-title">' + escapeHtml(post.title) + "</div>" +
          '<div class="search-dropdown-meta">' + escapeHtml(post.date) + " · " + escapeHtml(post.readingTime) + "</div>" +
          "</a>"
        );
      })
      .join("");
    dropdown.classList.add("is-open");
  }

  function renderPageResults(container, posts, query) {
    var q = (query || "").trim();
    var list = q ? findMatches(posts, q) : posts;

    if (!list.length) {
      container.innerHTML = '<p style="color: var(--text-muted);">No matching stories found.</p>';
      return;
    }

    container.innerHTML = list
      .map(function (post) {
        var topic = (post.tags && post.tags[0]) ? '<span class="topic-pill">' + escapeHtml(post.tags[0]) + "</span>" : "";
        return (
          '<article class="story-row">' +
          '<a href="' + escapeHtml(post.url) + '">' +
          '<h2 class="story-title">' + escapeHtml(post.title) + "</h2>" +
          '<p class="story-excerpt">' + escapeHtml(post.excerpt) + "</p>" +
          "</a>" +
          '<div class="story-footer"><div class="story-meta">' +
          topic +
          "<span>" + escapeHtml(post.readingTime) + "</span>" +
          "<span>&middot;</span>" +
          "<span>" + escapeHtml(post.date) + "</span>" +
          "</div></div></article>"
        );
      })
      .join("");
  }

  document.addEventListener("DOMContentLoaded", function () {
    // Medium top-left inline search pill
    var headerInput = document.getElementById("header-search-input");
    var headerDropdown = document.getElementById("header-search-dropdown");

    if (headerInput && headerDropdown) {
      headerInput.addEventListener("input", function () {
        loadIndex().then(function (posts) {
          renderHeaderDropdown(headerDropdown, posts, headerInput.value);
        });
      });

      headerInput.addEventListener("keydown", function (e) {
        if (e.key === "Enter" && headerInput.value.trim()) {
          window.location.href = "/search/?q=" + encodeURIComponent(headerInput.value.trim());
        } else if (e.key === "Escape") {
          headerDropdown.classList.remove("is-open");
          headerInput.blur();
        }
      });

      document.addEventListener("click", function (e) {
        if (!headerDropdown.contains(e.target) && e.target !== headerInput) {
          headerDropdown.classList.remove("is-open");
        }
      });
    }

    // Dedicated /search/ page
    var pageInput = document.getElementById("page-search-input");
    var pageResults = document.getElementById("page-search-results");
    if (pageInput && pageResults) {
      var params = new URLSearchParams(window.location.search);
      var initialQ = params.get("q");
      if (initialQ) pageInput.value = initialQ;

      var updatePage = function () {
        loadIndex().then(function (posts) {
          renderPageResults(pageResults, posts, pageInput.value);
        });
      };

      pageInput.addEventListener("input", updatePage);
      updatePage();
    }
  });
})();
