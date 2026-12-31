import { createTranslator } from "next-intl";
import de from "@/messages/get-started/de.json";
import en from "@/messages/get-started/en.json";
import es from "@/messages/get-started/es.json";
import fr from "@/messages/get-started/fr.json";
import tr from "@/messages/get-started/tr.json";
import { toLocale } from "@/i18n/locales";

/**
 * The words of the partner landing page (`/get-started`).
 *
 * They live outside the main message files on purpose: the root layout hands
 * those files to every page's client bundle, while this page renders on the
 * server only. Its copy never reaches the browser as JSON.
 */
export const GET_STARTED_COPY = { en, de, fr, es, tr } as const;

export function getStartedTranslator(locale: string) {
  const lang = toLocale(locale);
  return createTranslator({ locale: lang, messages: GET_STARTED_COPY[lang], namespace: "getStarted" });
}
