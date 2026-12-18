# failedfailure.github.io

基于 **Astro 5** 构建的中 / 英 / 日三语极简个人博客，完整保留了 2022–2023 年原 Hexo + NexT 旧站存档。

## 目录结构

```text
├── .github/workflows/deploy.yml   # GitHub Pages 自动构建部署
├── public/
│   ├── CNAME                      # failedfailure.github.io
│   ├── images/                    # 头像与公共图片资源
│   └── legacy/                    # 2022–2023 Hexo 旧站完整存档（含加密文章）
└── src/
    ├── content/blog/
    │   ├── zh/                    # 中文文章 -> /zh/posts/<slug>/
    │   ├── en/                    # 英文文章 -> /en/posts/<slug>/
    │   └── ja/                    # 日文文章 -> /ja/posts/<slug>/
    ├── i18n/                      # 三语配置、UI 文案与工具函数
    ├── components/                # 头部导航、语言切换、旧站入口卡片等组件
    ├── layouts/                   # 基础布局与文章排版布局
    ├── pages/                     # 路由页面（含分语言归档、标签、RSS）
    └── styles/global.css          # 极简排版与深浅色主题样式
```

## 如何写新文章

只需将 `.md` 或 `.mdx` 文件放入对应语言目录即可自动归入对应语区：

- 中文：`src/content/blog/zh/my-post.md` → `/zh/posts/my-post/`
- 英文：`src/content/blog/en/my-post.md` → `/en/posts/my-post/`
- 日文：`src/content/blog/ja/my-post.md` → `/ja/posts/my-post/`

### Frontmatter 示例

```markdown
---
title: "文章标题"
description: "可选摘要，显示在列表与 SEO meta 中"
pubDate: 2026-12-10
updatedDate: 2026-12-12        # 可选
tags: ["标签1", "标签2"]
draft: false                   # 设为 true 时仅本地预览可见，生产构建自动隐藏
translationKey: "my-topic"     # 可选：多语同主题文章填相同值即可互相跳转
---

正文内容……
```

> **提示**：如果某篇文章只写了单一语言，省略 `translationKey` 即可；点击顶部语言切换栏时会自动跳转到目标语言首页，不会出现 404。

## 本地开发与预览

```bash
npm install
npm run dev      # 启动本地开发服务器 (http://localhost:4321)
npm run build    # 类型检查 + 构建静态站点到 dist/
npm run preview  # 预览构建后的 dist/
```

## 部署到 GitHub Pages

1. 将本仓库推送到 `FailedFailure/failedfailure.github.io` 的 `main`（或 `master`）分支。
2. 在 GitHub 仓库的 **Settings → Pages → Build and deployment → Source** 中选择 **GitHub Actions**。
3. 之后每次推送新文章，`.github/workflows/deploy.yml` 会自动完成构建并发布到 `https://failedfailure.github.io`。
