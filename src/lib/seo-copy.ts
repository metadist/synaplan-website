import { createTranslator } from "next-intl";
import { toLocale } from "@/i18n/locales";
import de from "@/messages/seo/de.json";
import en from "@/messages/seo/en.json";
import es from "@/messages/seo/es.json";
import fr from "@/messages/seo/fr.json";
import tr from "@/messages/seo/tr.json";

/**
 * The words of structured data, search metadata and feeds.
 *
 * Kept out of the main message files, which the root layout hands to every
 * page's client bundle: only the server and crawlers read these.
 */
export const SEO_COPY = { en, de, fr, es, tr } as const;

export function seoTranslator(locale: string) {
  const lang = toLocale(locale);
  return createTranslator({ locale: lang, messages: SEO_COPY[lang], namespace: "seo" });
}
