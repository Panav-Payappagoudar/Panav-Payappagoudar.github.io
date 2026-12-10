# Panav — GitHub Pages Blog

Personal blog at **[panav-payappagoudar.github.io](https://panav-payappagoudar.github.io)** built with custom Jekyll templates styled after Medium's profile and article layout.

## Structure

- `_config.yml` — Author bio, social links, Medium handle, navigation tabs, and Giscus config.
- `assets/css/themes.css` — Light (default Medium white), Dark, and Sepia color tokens.
- `assets/css/main.css` — Top bar, 2-column profile feed + sidebar, and `680px` serif article layout.
- `_layouts/home.html` — Profile header, underline tabs, story feed, and right author sidebar.
- `_layouts/post.html` — Medium-style article view with sans title, serif prose, tags, author footer, and optional Giscus responses.
- `_posts/` — Markdown articles (`YYYY-MM-DD-title.md`).

## Writing a Post

Create a file inside `_posts/`:

```markdown
---
title: "Post Title"
subtitle: "Short deck shown under the title"
date: 2026-12-12 10:00:00 +0530
categories: [Engineering]
tags: [ai, robotics]
---

Article content in Markdown.
```

## Enabling Responses (Giscus)

1. Enable **Discussions** in repository Settings.
2. Install the [Giscus app](https://github.com/apps/giscus).
3. Generate `repo-id` and `category-id` at [giscus.app](https://giscus.app), add them to `_config.yml` under `giscus:`, and set `enabled: true`.

## Publishing

Commit and push to `main` (with `Settings -> Pages -> Source` set to **Deploy from a branch** on `main`). For local preview:

```bash
bundle install
bundle exec jekyll serve
```
