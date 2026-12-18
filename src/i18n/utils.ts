import { getCollection, type CollectionEntry } from 'astro:content';
import { SUPPORTED_LOCALES, isValidLocale, type Locale } from './config';

export type BlogEntry = CollectionEntry<'blog'>;

export function getPostLocale(post: BlogEntry): Locale {
  const [prefix] = post.id.split('/');
  if (isValidLocale(prefix)) return prefix;
  throw new Error(`Blog post "${post.id}" must be placed under src/content/blog/{zh,en,ja}/`);
}

export function getPostSlug(post: BlogEntry): string {
  const [, ...rest] = post.id.split('/');
  return rest.join('/');
}

export function getPostUrl(locale: Locale, slug: string): string {
  return `/${locale}/posts/${slug}/`;
}

export function getPostEntryUrl(post: BlogEntry): string {
  return getPostUrl(getPostLocale(post), getPostSlug(post));
}

export async function getAllPublishedPosts(): Promise<BlogEntry[]> {
  const posts = await getCollection('blog', ({ data }) => {
    return import.meta.env.PROD ? !data.draft : true;
  });
  return posts.sort((a, b) => b.data.pubDate.valueOf() - a.data.pubDate.valueOf());
}

export async function getPostsByLocale(locale: Locale): Promise<BlogEntry[]> {
  const all = await getAllPublishedPosts();
  return all.filter((post) => getPostLocale(post) === locale);
}

export interface PostTranslationLink {
  locale: Locale;
  url: string;
  title: string;
}

export function getTranslationsForPost(
  allPosts: BlogEntry[],
  currentPost: BlogEntry,
): PostTranslationLink[] {
  const key = currentPost.data.translationKey;
  if (!key) return [];
  const currentLocale = getPostLocale(currentPost);

  return SUPPORTED_LOCALES
    .filter((loc) => loc !== currentLocale)
    .map((loc) => {
      const match = allPosts.find(
        (p) => getPostLocale(p) === loc && p.data.translationKey === key,
      );
      if (!match) return null;
      return {
        locale: loc,
        url: getPostEntryUrl(match),
        title: match.data.title,
      };
    })
    .filter((item): item is PostTranslationLink => item !== null);
}

export function getAvailableLocaleBadges(
  allPosts: BlogEntry[],
  post: BlogEntry,
): Locale[] {
  const key = post.data.translationKey;
  if (!key) return [];
  const currentLocale = getPostLocale(post);
  return SUPPORTED_LOCALES.filter(
    (loc) =>
      loc !== currentLocale &&
      allPosts.some((p) => getPostLocale(p) === loc && p.data.translationKey === key),
  );
}

export function formatDate(date: Date, locale: Locale): string {
  if (locale === 'zh') {
    return new Intl.DateTimeFormat('zh-CN', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    }).format(date);
  }
  if (locale === 'ja') {
    return new Intl.DateTimeFormat('ja-JP', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    }).format(date);
  }
  return new Intl.DateTimeFormat('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  }).format(date);
}

export function formatShortDate(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

/**
 * Estimates reading time accurately for CJK + Latin mixed prose.
 */
export function estimateReadingTime(body: string | undefined): number {
  if (!body) return 1;
  const cleaned = body
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/`[^`]*`/g, ' ')
    .replace(/!\[[^\]]*\]\([^)]*\)/g, ' ')
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/[#>*_\-~|]/g, ' ');

  const cjkChars = (cleaned.match(/[\u3040-\u30ff\u3400-\u4dbf\u4e00-\u9fff\uf900-\ufaff]/g) || []).length;
  const nonCjkText = cleaned.replace(/[\u3040-\u30ff\u3400-\u4dbf\u4e00-\u9fff\uf900-\ufaff]/g, ' ');
  const latinWords = nonCjkText.trim().split(/\s+/).filter(Boolean).length;

  const minutes = cjkChars / 380 + latinWords / 220;
  return Math.max(1, Math.round(minutes));
}

export function groupPostsByYear(posts: BlogEntry[]): Array<{ year: number; posts: BlogEntry[] }> {
  const map = new Map<number, BlogEntry[]>();
  for (const post of posts) {
    const year = post.data.pubDate.getFullYear();
    const list = map.get(year) ?? [];
    list.push(post);
    map.set(year, list);
  }
  return Array.from(map.entries())
    .sort((a, b) => b[0] - a[0])
    .map(([year, items]) => ({ year, posts: items }));
}

export function getTagCounts(posts: BlogEntry[]): Array<{ tag: string; count: number }> {
  const map = new Map<string, number>();
  for (const post of posts) {
    for (const tag of post.data.tags) {
      map.set(tag, (map.get(tag) ?? 0) + 1);
    }
  }
  return Array.from(map.entries())
    .map(([tag, count]) => ({ tag, count }))
    .sort((a, b) => b.count - a.count || a.tag.localeCompare(b.tag));
}
