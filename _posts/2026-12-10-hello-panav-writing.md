---
title: "A Calm Room for Writing: Themes, Typography, and Full Control"
subtitle: "Why this blog runs on hand-crafted Jekyll templates with four built-in themes and zero lock-in."
date: 2026-12-10 10:00:00 +0530
categories: [Meta]
tags: [writing, design, themes, jekyll]
featured: true
toc: true
dropcap: true
---

Great writing deserves a quiet interface. This blog is built around a single editorial column (`680px` wide), calibrated line height, and full ownership over every color token, font stack, and layout file in the repository.

Instead of fighting a pre-packaged third-party theme, every layout, include, stylesheet, and script lives directly here. Want to change the accent color, switch the default theme, or redesign the home hero? It is all plain CSS, HTML, and Liquid.

<div class="callout">
  <strong>Try the live Theme Studio in the top-right bar</strong>
  Switch between <strong>Light</strong>, <strong>Dark</strong>, <strong>Sepia</strong>, and <strong>High-Contrast</strong> palettes, or swap typography between <strong>Editorial (Serif)</strong>, <strong>Modern (Sans)</strong>, and <strong>Mono</strong>. Press <kbd>/</kbd> or <kbd>Ctrl+K</kbd> anytime to search across all essays.
</div>

## Writing a new post

Every article is just a Markdown file inside `_posts/` named `YYYY-MM-DD-title.md`. Thanks to front matter defaults in `_config.yml`, you only need a short header:

```yaml
---
title: "Your Essay Title"
subtitle: "Optional one-line deck shown under the title."
date: 2026-12-12 09:30:00 +0530
categories: [Engineering]
tags: [ai, systems]
toc: true       # Optional table of contents
dropcap: true   # Optional editorial drop cap
featured: false # Optional featured badge on home
---
```

## Customizing themes and visuals

All visual variables live inside `assets/css/themes.css`. Each theme (`light`, `dark`, `sepia`, `contrast`) overrides semantic tokens like `--bg`, `--text`, `--accent`, and `--code-bg`, while `assets/css/syntax.css` adapts Rouge syntax highlighting to match.

```css
/* Example: change the Light theme accent color in assets/css/themes.css */
:root {
  --accent: #1a8917;
  --accent-hover: #156d12;
  --measure-max: 680px;
}
```

You can also change the default theme or font mode site-wide from `_config.yml`:

| Setting | Options | Purpose |
| :--- | :--- | :--- |
| `default_theme` | `light`, `dark`, `sepia`, `contrast`, `system` | Initial color palette for first-time visitors |
| `default_font` | `editorial`, `modern`, `mono` | Default reading typography |
| `show_reading_progress` | `true`, `false` | Top scroll progress bar inside posts |

> "Good tools get out of the way when you want to think, and give you complete control when you want to shape the medium."

## Code blocks & reading ergonomics

Fenced code blocks automatically pick up syntax highlighting, a language badge, and a one-click copy button:

```python
def reading_minutes(word_count: int, wpm: int = 220) -> int:
    """Estimate calm reading duration in minutes."""
    return max(1, (word_count + wpm - 1) // wpm)
```

Everything builds automatically on GitHub Pages when you push to `main`.
