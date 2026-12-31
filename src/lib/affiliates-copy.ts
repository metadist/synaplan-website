import { createTranslator } from "next-intl";
import de from "@/messages/affiliates/de.json";
import en from "@/messages/affiliates/en.json";
import es from "@/messages/affiliates/es.json";
import fr from "@/messages/affiliates/fr.json";
import tr from "@/messages/affiliates/tr.json";
import { toLocale } from "@/i18n/locales";

/**
 * The words of the affiliate page (`/affiliates`).
 *
 * Kept out of the main message files, which the root layout hands to every
 * page's client bundle: this page renders on the server only.
 */
export const AFFILIATES_COPY = { en, de, fr, es, tr } as const;

export function affiliatesTranslator(locale: string) {
  const lang = toLocale(locale);
  return createTranslator({ locale: lang, messages: AFFILIATES_COPY[lang], namespace: "affiliates" });
}
