import { DEFAULT_LOCALE, LOCALES, POST_LOCALES, localePrefix, type Locale } from "@/i18n/locales";

export const SITE_URL = "https://www.synaplan.com";

/** Absolute URL of a path in a language. The path starts with `/`; the homepage is `/`. */
export function canonicalUrl(locale: string, path: string): string {
  const p = path === "/" ? "" : path.startsWith("/") || path === "" ? path : `/${path}`;
  return `${SITE_URL}${localePrefix(locale)}${p}`;
}

export const OG_IMAGE = {
  url: "/og/homepage.png",
  width: 1200,
  height: 630,
  type: "image/png",
  alt: "Synaplan — Own the flow.",
};

/** hreflang-style alternate URLs for `alternates.languages`. */
export function alternateLanguageUrls(
  path: string,
  locales: readonly Locale[] = LOCALES,
): Record<string, string> {
  return {
    ...Object.fromEntries(locales.map((locale) => [locale, canonicalUrl(locale, path)])),
    "x-default": canonicalUrl(DEFAULT_LOCALE, path),
  };
}

/** hreflang of a page whose content is posts: only the languages posts are written in. */
export function postListAlternates(path: string): Record<string, string> {
  return alternateLanguageUrls(path, POST_LOCALES);
}
