import type { Locale } from './config';

export interface UIStrings {
  nav: {
    posts: string;
    archive: string;
    tags: string;
    legacy: string;
    about: string;
  };
  home: {
    heroEyebrow: string;
    latestPosts: string;
    viewAllArchive: string;
    emptyPosts: string;
    postCount: (n: number) => string;
  };
  legacy: {
    badge: string;
    title: string;
    description: string;
    meta: string;
    cta: string;
  };
  post: {
    publishedOn: string;
    updatedOn: string;
    readingTime: (mins: number) => string;
    alsoIn: string;
    tocTitle: string;
    prevPost: string;
    nextPost: string;
    backToList: string;
  };
  archive: {
    title: string;
    description: string;
    totalPosts: (n: number) => string;
    legacyNote: string;
    legacyLink: string;
  };
  tags: {
    title: string;
    description: string;
    postsTaggedWith: (tag: string) => string;
    allTags: string;
    empty: string;
  };
  about: {
    title: string;
    intro: string;
    languagesTitle: string;
    languagesBody: string;
    legacyTitle: string;
    legacyBody: string;
    legacyButton: string;
    linksTitle: string;
  };
  footer: {
    legacyLink: string;
    rss: string;
    poweredBy: string;
  };
  a11y: {
    switchLanguage: string;
    toggleTheme: string;
    skipToContent: string;
  };
}

export const UI: Record<Locale, UIStrings> = {
  zh: {
    nav: {
      posts: '文章',
      archive: '归档',
      tags: '标签',
      legacy: '旧博文',
      about: '关于',
    },
    home: {
      heroEyebrow: '中文版 · CHINESE',
      latestPosts: '近期文章',
      viewAllArchive: '全部归档',
      emptyPosts: '中文区暂时还没有新文章。',
      postCount: (n) => `共 ${n} 篇`,
    },
    legacy: {
      badge: '2022–2023 · 旧站存档',
      title: '旧博文档案馆（失败青年的摆烂编年史）',
      description: '完整保留自原 Hexo + NexT 博客的全部 8 篇旧博文（包含 4 篇加密文章，原密码依然有效），以原始排版归档存留。',
      meta: 'Hexo 6.1 · NexT · 8 篇旧文',
      cta: '进入旧博文档案馆',
    },
    post: {
      publishedOn: '发布于',
      updatedOn: '更新于',
      readingTime: (mins) => `约 ${mins} 分钟阅读`,
      alsoIn: '其他语言版本',
      tocTitle: '目录',
      prevPost: '上一篇',
      nextPost: '下一篇',
      backToList: '返回文章列表',
    },
    archive: {
      title: '文章归档',
      description: '按年份整理的中文区全部文章。',
      totalPosts: (n) => `中文区共收录 ${n} 篇文章`,
      legacyNote: '寻找 2022–2023 年的旧博文？',
      legacyLink: '前往旧博文档案馆 →',
    },
    tags: {
      title: '标签',
      description: '按主题浏览中文区文章。',
      postsTaggedWith: (tag) => `标签：#${tag}`,
      allTags: '全部标签',
      empty: '暂无标签。',
    },
    about: {
      title: '关于',
      intro: '你好，我是 jdh。这里是我的个人博客，记录技术折腾、留学生活与日常随想。',
      languagesTitle: '三语分栏',
      languagesBody: '本站支持中文、English 与 日本語三个独立语区。每篇文章放置在对应的语言目录下；若某篇文章存在多语版本，顶部与页首语言切换栏会自动直达对应译文。',
      legacyTitle: '关于旧博文（2022–2023）',
      legacyBody: '2022 至 2023 年间使用 Hexo + NexT 编写的 8 篇旧文（含 4 篇密码保护文章）已原样保留在旧博文档案馆中，随时可以访问。',
      legacyButton: '访问旧博文档案馆 →',
      linksTitle: '找到我',
    },
    footer: {
      legacyLink: '旧博文档案馆',
      rss: 'RSS 订阅',
      poweredBy: 'Built with Astro',
    },
    a11y: {
      switchLanguage: '切换语言',
      toggleTheme: '切换深浅色主题',
      skipToContent: '跳至正文',
    },
  },
  en: {
    nav: {
      posts: 'Posts',
      archive: 'Archive',
      tags: 'Tags',
      legacy: 'Legacy',
      about: 'About',
    },
    home: {
      heroEyebrow: 'ENGLISH EDITION',
      latestPosts: 'Recent Posts',
      viewAllArchive: 'Full archive',
      emptyPosts: 'No English posts yet.',
      postCount: (n) => `${n} ${n === 1 ? 'post' : 'posts'}`,
    },
    legacy: {
      badge: '2022–2023 · ARCHIVE',
      title: 'Legacy Blog Archive (Hexo + NexT)',
      description: 'The original Chinese Hexo blog preserved verbatim — all 8 legacy posts from 2022–2023, including 4 password-protected entries that still unlock with their original passwords.',
      meta: 'Hexo 6.1 · NexT · 8 legacy posts',
      cta: 'Open Legacy Archive',
    },
    post: {
      publishedOn: 'Published',
      updatedOn: 'Updated',
      readingTime: (mins) => `${mins} min read`,
      alsoIn: 'Also available in',
      tocTitle: 'Contents',
      prevPost: 'Previous',
      nextPost: 'Next',
      backToList: 'Back to all posts',
    },
    archive: {
      title: 'Archive',
      description: 'All English posts organized by year.',
      totalPosts: (n) => `${n} ${n === 1 ? 'post' : 'posts'} in English`,
      legacyNote: 'Looking for the 2022–2023 Hexo posts?',
      legacyLink: 'Visit Legacy Archive →',
    },
    tags: {
      title: 'Tags',
      description: 'Browse English posts by topic.',
      postsTaggedWith: (tag) => `Tag: #${tag}`,
      allTags: 'All tags',
      empty: 'No tags yet.',
    },
    about: {
      title: 'About',
      intro: "Hi, I'm jdh. This is my personal notebook for software, life abroad, and occasional thoughts.",
      languagesTitle: 'Trilingual Editions',
      languagesBody: 'Posts are organized into dedicated Chinese, English, and Japanese editions. Articles written in multiple languages are linked directly via the language switcher.',
      legacyTitle: 'Legacy Archive (2022–2023)',
      legacyBody: 'My earlier Hexo + NexT blog (8 Chinese posts, including 4 encrypted entries) is preserved intact in the Legacy Archive.',
      legacyButton: 'Open Legacy Archive →',
      linksTitle: 'Links',
    },
    footer: {
      legacyLink: 'Legacy Archive',
      rss: 'RSS Feed',
      poweredBy: 'Built with Astro',
    },
    a11y: {
      switchLanguage: 'Switch language',
      toggleTheme: 'Toggle color theme',
      skipToContent: 'Skip to content',
    },
  },
  ja: {
    nav: {
      posts: '記事',
      archive: 'アーカイブ',
      tags: 'タグ',
      legacy: '旧ブログ',
      about: '概要',
    },
    home: {
      heroEyebrow: '日本語版 · JAPANESE',
      latestPosts: '最新の記事',
      viewAllArchive: 'すべてのアーカイブ',
      emptyPosts: '日本語の記事はまだありません。',
      postCount: (n) => `全 ${n} 件`,
    },
    legacy: {
      badge: '2022–2023 · 旧アーカイブ',
      title: '旧ブログアーカイブ（Hexo + NexT 時代）',
      description: '以前の Hexo + NexT ブログをそのまま保存しています。2022〜2023年の全8記事（パスワード保護された4記事も含め元のパスワードで閲覧可能）をご覧いただけます。',
      meta: 'Hexo 6.1 · NexT · 全8記事',
      cta: '旧アーカイブを開く',
    },
    post: {
      publishedOn: '公開日',
      updatedOn: '更新日',
      readingTime: (mins) => `読了目安 約${mins}分`,
      alsoIn: '他の言語で読む',
      tocTitle: '目次',
      prevPost: '前の記事',
      nextPost: '次の記事',
      backToList: '記事一覧に戻る',
    },
    archive: {
      title: 'アーカイブ',
      description: '日本語の記事を年別にまとめています。',
      totalPosts: (n) => `日本語記事 全 ${n} 件`,
      legacyNote: '2022〜2023年の旧ブログ記事をお探しですか？',
      legacyLink: '旧ブログアーカイブへ →',
    },
    tags: {
      title: 'タグ',
      description: 'トピック別に日本語記事を探す。',
      postsTaggedWith: (tag) => `タグ：#${tag}`,
      allTags: 'すべてのタグ',
      empty: 'タグはまだありません。',
    },
    about: {
      title: '概要',
      intro: 'こんにちは、jdh です。開発のこと、留学生活、日々のメモを気ままに書き留める個人ブログです。',
      languagesTitle: '三言語構成について',
      languagesBody: 'このブログは中国語・英語・日本語の3言語それぞれ独立した記事一覧を持っています。翻訳版が存在する記事は、言語切替から直接移動できます。',
      legacyTitle: '旧ブログ（2022–2023）について',
      legacyBody: '2022〜2023年に Hexo + NexT で書いていた全8記事（パスワード付き4記事を含む）は、旧アーカイブとしてそのまま残しています。',
      legacyButton: '旧アーカイブを開く →',
      linksTitle: 'リンク',
    },
    footer: {
      legacyLink: '旧アーカイブ',
      rss: 'RSS フィード',
      poweredBy: 'Built with Astro',
    },
    a11y: {
      switchLanguage: '言語を切り替える',
      toggleTheme: 'テーマを切り替える',
      skipToContent: '本文へスキップ',
    },
  },
};

export function useTranslations(locale: Locale): UIStrings {
  return UI[locale];
}
