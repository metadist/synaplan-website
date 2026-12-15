import { createTranslator } from "next-intl";
import de from "@/messages/get-started/de.json";
import en from "@/messages/get-started/en.json";

/**
 * The words of the partner landing page (`/get-started`).
 *
 * They live outside the main message files on purpose: the root layout hands
 * those files to every page's client bundle, while this page renders on the
 * server only. Its copy never reaches the browser as JSON.
 */
export const GET_STARTED_COPY = { en, de } as const;

export type GetStartedLocale = keyof typeof GET_STARTED_COPY;

export function getStartedLocale(locale: string): GetStartedLocale {
  return locale === "de" ? "de" : "en";
}

export function getStartedTranslator(locale: string) {
  const lang = getStartedLocale(locale);
  return createTranslator({ locale: lang, messages: GET_STARTED_COPY[lang], namespace: "getStarted" });
}
