# Panav. — Writing

Personal blog at **[panav-payappagoudar.github.io](https://panav-payappagoudar.github.io)** built with a custom, zero-lock-in Jekyll architecture designed for full visual and editorial control.

## What's Included

- **Multi-theme studio (`assets/css/themes.css`)**: Live switcher for **Light**, **Dark**, **Sepia**, and **High-Contrast**, plus **Editorial (Serif)**, **Modern (Sans)**, and **Mono** typography modes with `localStorage` persistence and zero flash-of-wrong-theme.
- **Medium-inspired reading experience**: `680px` reading column, reading progress bar, automatic reading time, optional drop caps (`dropcap: true`), optional table of contents (`toc: true`), and callout blocks.
- **Discovery & navigation**: Home topic filter pills, chronological `/archive/`, `/tags/` directory, instant client-side search (`/search/` + `Ctrl+K` or `/` modal), RSS (`/feed.xml`), sitemap (`/sitemap.xml`), and SEO/OpenGraph metadata.
- **Developer features**: Theme-aware Rouge syntax highlighting (`assets/css/syntax.css`), automatic language labels + Copy Code buttons, and Giscus comments (`_includes/comments.html`) synced dynamically to the active theme.

---

## Writing a New Post

Create a Markdown file in `_posts/` named `YYYY-MM-DD-your-slug.md`:

```markdown
---
title: "Post Title"
subtitle: "Optional deck shown below the title"
date: 2026-12-12 10:00:00 +0530
categories: [Engineering]
tags: [ai, systems]
toc: true
dropcap: false
featured: false
---

Write your post in Markdown here.
```

---

## Customizing Aesthetics & Visuals

You own 100% of the design system inside this repo:

- **Colors, accents, fonts, spacing**: Edit CSS custom properties in `assets/css/themes.css`.
- **Syntax highlighting colors**: Edit Rouge token variables in `assets/css/syntax.css`.
- **Layout & components**: Edit `assets/css/main.css`, `_layouts/`, and `_includes/`.
- **Default theme, font, nav, bio & links**: Edit `_config.yml`.

---

## Enabling Comments (Giscus)

1. Enable **Discussions** in your GitHub repository settings (`Settings -> General -> Features -> Discussions`).
2. Install the [Giscus app](https://github.com/apps/giscus) on `Panav-Payappagoudar/Panav-Payappagoudar.github.io`.
3. Generate your `repo-id` and `category-id` at [giscus.app](https://giscus.app).
4. Paste them into `_config.yml` under `giscus:` and set `enabled: true`.

---

## Publishing & Local Preview

- **Publish on GitHub Pages**: Commit and push to `main` (ensure `Settings -> Pages -> Source` is set to **Deploy from a branch** on `main` `/ (root)`). GitHub Pages builds and deploys automatically.
- **Preview locally** (requires Ruby + Bundler):
  ```bash
  bundle install
  bundle exec jekyll serve
  ```
  Then open `http://localhost:4000`.
