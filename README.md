# Panav. — GitHub Pages Blog

Personal blog at **[panav-payappagoudar.github.io](https://panav-payappagoudar.github.io)** built with custom Jekyll templates featuring a clean Medium-inspired layout, typography, and Light / Dark / Sepia reading modes.

## Structure

- `_config.yml` — Site title, author details, navigation links, and optional Giscus config.
- `assets/css/style.css` — Color palettes (Light, Dark, Sepia), Rouge syntax highlighting, layout, and typography.
- `_layouts/` — `default.html`, `home.html`, `post.html`, and `page.html`.
- `_includes/` — `head.html`, `header.html`, `footer.html`, `post-card.html`, `reading-time.html`, and `comments.html`.
- `_posts/` — Markdown posts (`YYYY-MM-DD-title.md`).

## Writing a Post

Create a file inside `_posts/`:

```markdown
---
title: "Post Title"
subtitle: "Optional one-line summary"
date: 2026-12-12 10:00:00 +0530
categories: [Engineering]
tags: [ai, systems]
---

Write your post in Markdown here.
```

## Enabling Comments (Giscus)

1. Enable **Discussions** in repository Settings.
2. Install the [Giscus app](https://github.com/apps/giscus).
3. Generate `repo-id` and `category-id` at [giscus.app](https://giscus.app), add them to `_config.yml` under `giscus:`, and set `enabled: true`.

## Publishing

Commit and push to `main` (with `Settings -> Pages -> Source` set to **Deploy from a branch** on `main`). For local preview:

```bash
bundle install
bundle exec jekyll serve
```
