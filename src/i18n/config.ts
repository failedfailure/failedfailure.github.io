export const SUPPORTED_LOCALES = ['zh', 'en', 'ja'] as const;
export type Locale = (typeof SUPPORTED_LOCALES)[number];
export const DEFAULT_LOCALE: Locale = 'zh';

export interface LocaleConfig {
  code: Locale;
  htmlLang: string;
  ogLocale: string;
  label: string;
  shortLabel: string;
  siteTitle: string;
  siteSubtitle: string;
  siteDescription: string;
  author: string;
}

export const LOCALES: Record<Locale, LocaleConfig> = {
  zh: {
    code: 'zh',
    htmlLang: 'zh-Hans',
    ogLocale: 'zh_CN',
    label: '中文',
    shortLabel: '中文',
    siteTitle: '失败青年的编年史',
    siteSubtitle: 'FailedFailure',
    siteDescription: '记录代码、留学生活与一些没什么意义但想留存的东西。',
    author: 'jdh',
  },
  en: {
    code: 'en',
    htmlLang: 'en',
    ogLocale: 'en_US',
    label: 'English',
    shortLabel: 'EN',
    siteTitle: 'FailedFailure',
    siteSubtitle: 'Chronicles by jdh',
    siteDescription: 'Notes on engineering, life abroad, and things worth keeping.',
    author: 'jdh',
  },
  ja: {
    code: 'ja',
    htmlLang: 'ja',
    ogLocale: 'ja_JP',
    label: '日本語',
    shortLabel: '日本語',
    siteTitle: 'FailedFailure の記録',
    siteSubtitle: 'jdh の個人ブログ',
    siteDescription: 'コード、日々の暮らし、そして少しだけ残しておきたいことのメモ。',
    author: 'jdh',
  },
};

export const SITE_AUTHOR = {
  name: 'jdh',
  github: 'https://github.com/FailedFailure',
  email: 'fa1lure_jdh@outlook.com',
  avatar: '/images/icon.gif',
  domain: 'failedfailure.github.io',
};

export function isValidLocale(value: string | undefined): value is Locale {
  return SUPPORTED_LOCALES.includes(value as Locale);
}
