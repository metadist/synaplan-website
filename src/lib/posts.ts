import { localeInfo, localePrefix, postLocale } from "@/i18n/locales";

/**
 * What a visitor sees of the blog in a language no post is written in: the
 * English posts inside the page frame of their own language, marked as
 * English. The canonical URL of such a page is the English one, so the same
 * posts are never offered to search engines twice.
 */
export function postsAreForeign(locale: string): boolean {
  return postLocale(locale) !== locale;
}

/** Path of a post, or of the blog without a slug, in the language of the page. */
export function blogPath(locale: string, slug?: string): string {
  return `${localePrefix(locale)}/blog${slug ? `/${slug}` : ""}`;
}

/** The `lang` of post texts, set only where it differs from the page. */
export function postLang(locale: string): string | undefined {
  return postsAreForeign(locale) ? postLocale(locale) : undefined;
}

export function formatPostDate(date: Date, locale: string): string {
  return new Date(date).toLocaleDateString(locale === "en" ? "en-GB" : localeInfo(locale).tag, {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}
