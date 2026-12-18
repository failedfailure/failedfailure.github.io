import rss from '@astrojs/rss';
import type { APIContext } from 'astro';
import { LOCALES, SUPPORTED_LOCALES, type Locale } from '../../i18n/config';
import { getPostEntryUrl, getPostsByLocale } from '../../i18n/utils';

export function getStaticPaths() {
  return SUPPORTED_LOCALES.map((lang) => ({ params: { lang } }));
}

export async function GET(context: APIContext) {
  const lang = context.params.lang as Locale;
  const config = LOCALES[lang];
  const posts = await getPostsByLocale(lang);

  return rss({
    title: `${config.siteTitle} (${config.label})`,
    description: config.siteDescription,
    site: context.site!,
    items: posts.map((post) => ({
      title: post.data.title,
      pubDate: post.data.pubDate,
      description: post.data.description,
      link: getPostEntryUrl(post),
    })),
    customData: `<language>${config.htmlLang}</language>`,
  });
}
