---
title: "博客迁徙至 Astro：重新开始的三语记录"
description: "从 Hexo + NexT 迁移到 Astro，支持中文、English、日本語三语独立分栏，并完整保留 2022–2023 年旧博文档案馆。"
pubDate: 2026-12-10
tags: ["随笔", "博客搭建"]
translationKey: "blog-reboot"
---

时隔多年，终于给 `failedfailure.github.io` 换上了新的框架。

旧站一直停留在 2022–2023 年的 Hexo + NexT 时代，这次决定重构为 **Astro**，主要为了解决两件一直想做的事：

## 1. 中 / 英 / 日三语独立分栏

现在博客按语言拆分为三个完全独立的目录：

- 中文文章放在 `src/content/blog/zh/`，发布在 `/zh/`
- 英文文章放在 `src/content/blog/en/`，发布在 `/en/`
- 日文文章放在 `src/content/blog/ja/`，发布在 `/ja/`

每篇文章只出现在对应语言的首页、归档、标签和 RSS 中。如果一篇文章写了多语言版本，只需在 Frontmatter 里填上相同的 `translationKey`，右上角的语言切换栏和文首提示就会自动直达对应的译文。

```markdown
---
title: "文章标题"
description: "简短摘要"
pubDate: 2026-12-10
tags: ["技术", "笔记"]
translationKey: "optional-shared-key"
---
```

## 2. 完整保留旧博文档案馆

2022 至 2023 年在旧博客写下的 8 篇文章（包括其中 4 篇使用 `hexo-blog-encrypt` 加密的文章）都已完整归档至 [旧博文档案馆](/legacy/)。旧站的原始排版和密码解锁功能均保持原样，首页也留好了固定入口。

接下来就在这里慢慢写点新东西吧。
