---
title: "Setting Up My Writing Space on GitHub Pages"
subtitle: "Why I wanted a Medium-inspired reading room that I fully own in code."
date: 2026-12-10 10:00:00 +0530
published: false
categories: [Writing]
tags: [writing, design, jekyll]
featured: true
dropcap: true
---

Great writing needs a quiet room. Most personal blog templates get weighed down by dashboards, badges, and widgets that distract from the actual words on the page.

This site is built directly on GitHub Pages with custom Jekyll layouts modeled around Medium's reading ergonomics: a `680px` reading column, serif body typography paired with crisp sans-serif headings, generous whitespace, and simple navigation.

## Writing new stories

Every post lives as a plain Markdown file inside `_posts/` following `YYYY-MM-DD-title.md`:

```yaml
---
title: "Your Story Title"
subtitle: "One-sentence summary shown below the title."
date: 2026-12-12 09:30:00 +0530
categories: [Engineering]
tags: [ai, systems]
---
```

Once pushed to `main`, GitHub Pages builds the post, adds it to `/archive/`, updates `/tags/` and `/search.json`, and publishes it to `/feed.xml` automatically.

---

Code blocks keep a clean, quiet aesthetic too—hovering any snippet reveals a subtle copy action without cluttering the page:

```python
def reading_minutes(word_count: int, wpm: int = 220) -> int:
    return max(1, (word_count + wpm - 1) // wpm)
```

> "Simplicity is about subtracting the obvious and adding the meaningful."

If you'd like to read my other essays, check out [Medium](https://medium.com/@panav-payappagoudar) or [panav.xyz](https://panav.xyz).
