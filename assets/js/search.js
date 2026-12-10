(function () {
  "use strict";

  var cachedPosts = null;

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
    var url = (window.BLOG_CONFIG && window.BLOG_CONFIG.searchUrl) || "/search.json";
    return fetch(url)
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
  }

  function findMatches(posts, query) {
    var q = (query || "").trim().toLowerCase();
    if (!q) return posts;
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
      .filter(function (item) { return item.score > 0; })
      .sort(function (a, b) { return b.score - a.score; })
      .map(function (item) { return item.post; });
  }

  function renderResults(container, posts, query) {
    var list = findMatches(posts, query);
    if (!list.length) {
      container.innerHTML = '<p class="empty-state">No matching posts found.</p>';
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
          '<div class="story-meta">' +
          topic +
          "<span>" + escapeHtml(post.readingTime) + "</span>" +
          "<span>&middot;</span>" +
          "<span>" + escapeHtml(post.date) + "</span>" +
          "</div></article>"
        );
      })
      .join("");
  }

  document.addEventListener("DOMContentLoaded", function () {
    var input = document.getElementById("page-search-input");
    var results = document.getElementById("page-search-results");
    if (!input || !results) return;

    var params = new URLSearchParams(window.location.search);
    var initialQ = params.get("q");
    if (initialQ) input.value = initialQ;

    function update() {
      loadIndex().then(function (posts) {
        renderResults(results, posts, input.value);
      });
    }

    input.addEventListener("input", update);
    update();
  });
})();
