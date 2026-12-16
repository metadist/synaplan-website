import { LINKS } from "@/lib/constants";

/** The languages the app can show; a page in any other language links in English. */
const APP_LANGUAGES = ["de", "en", "es", "fr", "tr"] as const;

/** The language the app opens in for a page of the site in `locale`. */
export function appLanguage(locale: string): string {
  const base = locale.toLowerCase().split("-")[0];
  return (APP_LANGUAGES as readonly string[]).includes(base) ? base : "en";
}

/**
 * A link into the hosted app (web.synaplan.com) in the language of the page
 * it is on. The app opens in the language a link names (`?lang=`), over the
 * one a visitor saved on an earlier visit, so a visitor who reads the site
 * in English signs up in English. Every link from the site to the app is
 * built here, English included.
 */
export function appUrl(locale: string, path: string = "", params: Record<string, string> = {}): string {
  const url = new URL(path, LINKS.web);
  for (const [name, value] of Object.entries(params)) url.searchParams.set(name, value);
  url.searchParams.set("lang", appLanguage(locale));
  return url.toString();
}
