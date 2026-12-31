import { toLocale } from "@/i18n/locales";

export const LINKS = {
  web: "https://web.synaplan.com/",
  sovereignEU: "https://www.synaplan.eu/",
  github: "https://github.com/metadist/synaplan",
  quickstart: "https://github.com/metadist/synaplan#quickstart",
  docs: "https://docs.synaplan.com/",
  demoDocs: "https://docs.synaplan.com/demo",
  discord: "https://discord.com/invite/kQB3eDjWfF",
  linkedin: "https://www.linkedin.com/showcase/synaplan/",
  instagram: "https://www.instagram.com/synaplan/",
  facebook: "https://www.facebook.com/people/Synaplan/61581362235207/",
  whatsappDE: "https://wa.me/4915116038214",
  whatsappUS: "https://wa.me/16282253244",
  contact: "mailto:info@metadist.de",
  osba: "https://osb-alliance.de/",
} as const;

/** The App Store page of the storefront that matches the language. English opens the US store. */
const APP_STORE_LINKS = {
  en: "https://apps.apple.com/us/app/synaplan-ai-control/id6784278288",
  de: "https://apps.apple.com/de/app/synaplan-ki-chat-wissen/id6784278288",
  fr: "https://apps.apple.com/fr/app/synaplan-ai-control/id6784278288",
  es: "https://apps.apple.com/es/app/synaplan-ai-control/id6784278288",
  tr: "https://apps.apple.com/tr/app/synaplan-ai-control/id6784278288",
} as const;

/** Trust center on the sovereignty site. It exists in German (no URL prefix there) and English. */
export function trustCenterUrl(locale: string): string {
  return locale === "de"
    ? "https://www.synaplan.eu/trust"
    : "https://www.synaplan.eu/en/trust";
}

export function storeLinksFor(locale: string) {
  const lang = toLocale(locale.split("-")[0]);
  return {
    appStore: APP_STORE_LINKS[lang],
    playStore: `https://play.google.com/store/apps/details?id=com.synaplan.app&hl=${lang}`,
  };
}

/**
 * The store badge artwork for a language. The stores draw their own badges;
 * the site holds the German and the English one.
 */
export function storeBadgesFor(locale: string) {
  const lang = locale === "de" ? "de" : "en";
  return {
    appStore: `/badges/app-store-${lang}.svg`,
    playStore: `/badges/google-play-${lang}.png`,
  };
}

/** Tags a store URL so installs can be attributed to a campaign. */
export function storeUrlWithCampaign(
  storeUrl: string,
  campaign = "website-app",
): string {
  const tagged = new URL(storeUrl);
  tagged.searchParams.set("ct", campaign);
  return tagged.toString();
}

/** Customers with a story. Their words are in the messages: `useCases.stories.<key>`. */
export const USE_CASES = [
  { key: "megaherz", company: "Megaherz Yoga" },
  { key: "sani", company: "SANI Pflegedienst" },
  { key: "nationalSecureCloud", company: "National Secure Cloud" },
  { key: "plateArt", company: "PlateArt" },
] as const;
