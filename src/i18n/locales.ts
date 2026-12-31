/**
 * Every language of the site and what differs between them outside the
 * message files. Adding a language starts here; the message files, the
 * sitemap, hreflang and the language menu follow from this list.
 *
 * No imports: `next.config.ts` reads this file too.
 */
export const LOCALES = ["en", "de", "fr", "es", "tr"] as const;

export type Locale = (typeof LOCALES)[number];

export const DEFAULT_LOCALE = "en" satisfies Locale;

type LocaleInfo = {
  /** The language's own name, shown in the language menu. */
  name: string;
  /** The English name, for instructions to an AI model. */
  englishName: string;
  /** BCP 47 tag for `Intl` and structured data. */
  tag: string;
  /** Open Graph locale. */
  og: string;
};

export const LOCALE_INFO: Record<Locale, LocaleInfo> = {
  en: { name: "English", englishName: "English", tag: "en-US", og: "en_US" },
  de: { name: "Deutsch", englishName: "German", tag: "de-DE", og: "de_DE" },
  fr: { name: "Français", englishName: "French", tag: "fr-FR", og: "fr_FR" },
  es: { name: "Español", englishName: "Spanish", tag: "es-ES", og: "es_ES" },
  tr: { name: "Türkçe", englishName: "Turkish", tag: "tr-TR", og: "tr_TR" },
};

export function isLocale(value: string | undefined): value is Locale {
  return (LOCALES as readonly string[]).includes(value ?? "");
}

/** The locale itself, or English for a language the site does not have. */
export function toLocale(value: string): Locale {
  return isLocale(value) ? value : DEFAULT_LOCALE;
}

export function localeInfo(locale: string): LocaleInfo {
  return LOCALE_INFO[toLocale(locale)];
}

/** Path prefix of a locale: none for English, `/de`, `/fr`, … for the others. */
export function localePrefix(locale: string): string {
  const known = toLocale(locale);
  return known === DEFAULT_LOCALE ? "" : `/${known}`;
}

/** The language a URL path is in: `/fr/support` is French, a path without a prefix English. */
export function localeFromPath(pathname: string): Locale {
  return toLocale(pathname.split("/")[1] ?? "");
}

/** The languages blog posts are written in. */
export const POST_LOCALES = ["en", "de"] as const satisfies readonly Locale[];

export type PostLocale = (typeof POST_LOCALES)[number];

/** The language of the posts a visitor sees: their own, or English when there are none in it. */
export function postLocale(locale: string): PostLocale {
  return (POST_LOCALES as readonly string[]).includes(locale) ? (locale as PostLocale) : "en";
}
