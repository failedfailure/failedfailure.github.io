---
title: "Astro でブログを刷新しました：中国語・英語・日本語の三言語対応"
description: "Hexo + NexT から Astro へ移行し、中・英・日の三言語をそれぞれ独立した構成にしました。2022〜2023年の旧記事もアーカイブとして保存しています。"
pubDate: 2026-12-10
tags: ["お知らせ", "ブログ構築"]
translationKey: "blog-reboot"
---

久しぶりに `failedfailure.github.io` を作り直し、フレームワークを Hexo から **Astro** に移行しました。

## 言語ごとのディレクトリ構成

記事は言語ごとのフォルダに整理され、それぞれの言語ページにのみ表示されます。

- `src/content/blog/zh/` → `/zh/`（中国語）
- `src/content/blog/en/` → `/en/`（英語）
- `src/content/blog/ja/` → `/ja/`（日本語）

複数の言語で同じ記事を書いた場合は、フロントマターに共通の `translationKey` を指定するだけで、ヘッダーの言語切替から直接翻訳版へ移動できます。

```yaml
---
title: "記事タイトル"
description: "記事の概要"
pubDate: 2026-12-10
tags: ["メモ"]
translationKey: "optional-shared-key"
---
```

## 旧ブログ（2022–2023）のアーカイブ

以前に Hexo + NexT で公開していた全8記事（パスワード保護された4記事を含む）は、トップページの専用入口から [旧ブログアーカイブ](/legacy/) としてそのまま閲覧できます。
