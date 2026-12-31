import { defineRouting } from "next-intl/routing";
import { DEFAULT_LOCALE, LOCALES } from "./locales";

export const routing = defineRouting({
  locales: LOCALES,
  defaultLocale: DEFAULT_LOCALE,
  localePrefix: "as-needed",
  // The URL is the ONLY source of truth for the visitor's chosen language.
  //
  // - `localeDetection: false` → never redirect based on Accept-Language.
  // - `localeCookie: false`    → never write a NEXT_LOCALE cookie.
  //
  // Together these guarantee that choosing English on a /de page actually
  // lands the visitor on the English page, instead of being silently
  // re-routed back to German by a leftover cookie or a browser-language
  // sniffer. If you ever feel tempted to flip these on for "convenience",
  // DON'T — it's the exact bug we removed.
  localeDetection: false,
  localeCookie: false,
  // Every page names its own hreflang alternates in its metadata. The Link
  // header of next-intl would claim all five languages for every address,
  // also for blog posts that exist only in English and German.
  alternateLinks: false,
});
