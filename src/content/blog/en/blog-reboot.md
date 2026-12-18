---
title: "Rebuilding This Blog with Astro: Now in Three Languages"
description: "Moving failedfailure.github.io from Hexo + NexT to Astro with dedicated Chinese, English, and Japanese editions — plus a preserved archive of all legacy posts."
pubDate: 2026-12-10
tags: ["meta", "astro"]
translationKey: "blog-reboot"
---

After a long hiatus, `failedfailure.github.io` has a new home built on **Astro**.

## Dedicated Editions for Chinese, English, and Japanese

Rather than mixing languages into a single feed, posts are organized cleanly by directory:

- `src/content/blog/zh/` → `/zh/` (Chinese)
- `src/content/blog/en/` → `/en/` (English)
- `src/content/blog/ja/` → `/ja/` (Japanese)

Each language maintains its own homepage, chronological archive, tags, and RSS feed. When an article exists in multiple languages, sharing a `translationKey` in frontmatter connects them automatically:

```yaml
---
title: "Post Title"
description: "A short summary."
pubDate: 2026-12-10
tags: ["engineering"]
translationKey: "optional-shared-key"
---
```

## Preserving the 2022–2023 Legacy Archive

All 8 original posts from the Hexo + NexT era (including the 4 client-side encrypted posts) remain untouched and accessible via the [Legacy Blog Archive](/legacy/) linked directly from the homepage.
