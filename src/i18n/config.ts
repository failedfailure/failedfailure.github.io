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
    siteTitle: '失败青年的摆烂编年史',
    siteSubtitle: '慎入',
    siteDescription: '记录一些没什么意义的东西',
    author: 'jdh',
  },
  en: {
    code: 'en',
    htmlLang: 'en',
    ogLocale: 'en_US',
    label: 'English',
    shortLabel: 'EN',
    siteTitle: "A Failed Youth's Slacking Chronicles",
    siteSubtitle: 'Enter at Your Own Risk',
    siteDescription: 'Recording some meaningless things.',
    author: 'jdh',
  },
  ja: {
    code: 'ja',
    htmlLang: 'ja',
    ogLocale: 'ja_JP',
    label: '日本語',
    shortLabel: '日本語',
    siteTitle: 'ダメ青年のサボり年代記',
    siteSubtitle: '閲覧注意',
    siteDescription: '特に意味のないことを書き留める場所',
    author: 'jdh',
  },
};

export const SITE_AUTHOR = {
  name: 'jdh',
  github: 'https://github.com/failedfailure',
  email: 'fa1lure_jdh@outlook.com',
  avatar: '/images/icon.gif',
  domain: 'failedfailure.github.io',
};

export function isValidLocale(value: string | undefined): value is Locale {
  return SUPPORTED_LOCALES.includes(value as Locale);
}
