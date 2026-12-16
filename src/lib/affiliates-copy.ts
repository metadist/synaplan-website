import { createTranslator } from "next-intl";
import de from "@/messages/affiliates/de.json";
import en from "@/messages/affiliates/en.json";

/**
 * The words of the affiliate page (`/affiliates`).
 *
 * Kept out of the main message files, which the root layout hands to every
 * page's client bundle: this page renders on the server only.
 */
export const AFFILIATES_COPY = { en, de } as const;

export type AffiliatesLocale = keyof typeof AFFILIATES_COPY;

export function affiliatesLocale(locale: string): AffiliatesLocale {
  return locale === "de" ? "de" : "en";
}

export function affiliatesTranslator(locale: string) {
  const lang = affiliatesLocale(locale);
  return createTranslator({ locale: lang, messages: AFFILIATES_COPY[lang], namespace: "affiliates" });
}
