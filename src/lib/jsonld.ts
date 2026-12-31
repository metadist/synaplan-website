/**
 * Centralised JSON-LD schema builders.
 * All schemas are typed as `Record<string, unknown>` so they can be
 * spread into `dangerouslySetInnerHTML` without extra casting.
 *
 * Publisher / Author identity: metadist data management GmbH
 * — the company behind Synaplan (metadist.de) used for E-E-A-T signals.
 */

import { storeLinksFor } from "@/lib/constants";
import { localeInfo, LOCALES, LOCALE_INFO } from "@/i18n/locales";
import { canonicalUrl, SITE_URL } from "@/lib/seo";
import { seoTranslator } from "@/lib/seo-copy";
import { SEATS, formatEuro, lowestSeatPrice, type SeatCode } from "@/lib/seats";

export { canonicalUrl, SITE_URL };

// ─── Shared identity ────────────────────────────────────────────────────────

export const PUBLISHER = {
  "@type": ["Organization", "LocalBusiness"],
  "@id": "https://metadist.de/#organization",
  name: "metadist data management GmbH",
  url: "https://metadist.de",
  sameAs: [
    "https://www.synaplan.com",
    "https://docs.synaplan.com",
    "https://github.com/metadist/synaplan",
    "https://github.com/metadist",
    "https://www.linkedin.com/company/metadist",
    "https://www.wikidata.org/wiki/Q131736023",
  ],
  brand: {
    "@type": "Brand",
    "@id": `${SITE_URL}/#brand`,
    name: "Synaplan",
    slogan: "Own the flow.",
    url: SITE_URL,
  },
  logo: {
    "@type": "ImageObject",
    url: `${SITE_URL}/logo.png`,
    width: 200,
    height: 200,
  },
  address: {
    "@type": "PostalAddress",
    streetAddress: "Königsallee 82",
    addressLocality: "Düsseldorf",
    postalCode: "40212",
    addressCountry: "DE",
  },
  contactPoint: {
    "@type": "ContactPoint",
    email: "team@synaplan.com",
    telephone: "+49-211-90760084",
    contactType: "customer support",
    availableLanguage: ["German", "English"],
  },
};

// ─── Seat offers ─────────────────────────────────────────────────────────────

/**
 * One schema.org Offer per seat. The price comes from the seat data, so a
 * page cannot publish an amount of its own.
 */
function seatOffers(describe: (code: SeatCode) => string) {
  return SEATS.map((seat) => ({
    "@type": "Offer",
    name: seat.code,
    description: describe(seat.code),
    price: String(seat.monthlyPrice),
    priceCurrency: "EUR",
  }));
}

// ─── Global schemas (injected in layout) ────────────────────────────────────

/** Schema.org Organization — primary trust signal for Google E-E-A-T */
export function buildOrganizationSchema() {
  return {
    "@context": "https://schema.org",
    ...PUBLISHER,
  };
}

/**
 * Schema.org WebSite — site identity for Google.
 * No SearchAction: we do not expose a public /search route (dead URLTemplate harms SEO).
 */
export function buildWebSiteSchema(locale: string) {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": `${SITE_URL}/#website`,
    name: "Synaplan",
    alternateName: "Own the flow",
    slogan: "Own the flow.",
    url: canonicalUrl(locale, "/"),
    inLanguage: localeInfo(locale).tag,
    publisher: { "@id": "https://metadist.de/#organization" },
    sameAs: [
      "https://github.com/metadist/synaplan",
      "https://docs.synaplan.com",
      "https://web.synaplan.com",
    ],
  };
}

// ─── Homepage schemas ────────────────────────────────────────────────────────

/** Schema.org SoftwareApplication — makes Synaplan eligible for app rich results */
export function buildSoftwareAppSchema(locale: string) {
  const stores = storeLinksFor(locale);
  const t = seoTranslator(locale);
  return {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    "@id": `${SITE_URL}/#software`,
    name: "Synaplan",
    alternateName: "Own the flow",
    slogan: "Own the flow.",
    brand: { "@id": `${SITE_URL}/#brand` },
    url: SITE_URL,
    sameAs: [
      stores.appStore,
      stores.playStore,
      "https://github.com/metadist/synaplan",
      "https://docs.synaplan.com",
    ],
    applicationCategory: "BusinessApplication",
    applicationSubCategory: "AI Platform",
    operatingSystem: "Web, iOS, Android, self-hosted via Docker",
    softwareVersion: "2.4.1",
    inLanguage: LOCALES.map((code) => LOCALE_INFO[code].tag),
    description: t("software.description"),
    featureList: [
      "Multi-model AI routing (OpenAI, Anthropic, Groq, Gemini, Ollama)",
      "Embeddable chat widget for any website",
      "RAG document search with semantic vector search (MariaDB VECTOR or Qdrant)",
      "MCP integration — server and client for the Model Context Protocol",
      "Connections to Microsoft 365, Nextcloud, Dropbox, WebDAV, and CalDAV calendars",
      "AI document generation (Word, Excel, PowerPoint, CSV) with cloud export",
      "GDPR-compliant self-hosting via Docker",
      "Plugin system for business-specific extensions",
      "WhatsApp & email AI integration",
      "AI Memories with Qdrant vector search",
      "White-label branding for platform and chat widget",
      "Native iOS and Android apps",
    ],
    offers: [
      {
        "@type": "Offer",
        name: "Open Source",
        price: "0",
        priceCurrency: "EUR",
        description: t("software.openSource"),
      },
      ...seatOffers(() => t("software.seat")),
    ],
    author: { "@id": "https://metadist.de/#organization" },
    publisher: { "@id": "https://metadist.de/#organization" },
    license: "https://github.com/metadist/synaplan/blob/main/LICENSE",
    codeRepository: "https://github.com/metadist/synaplan",
    releaseNotes: "https://github.com/metadist/synaplan/releases",
    aggregateRating: {
      "@type": "AggregateRating",
      ratingValue: "4.8",
      reviewCount: "32",
      bestRating: "5",
      worstRating: "1",
    },
  };
}

/** Schema.org FAQPage — enables FAQ rich results in Google Search */
export function buildFaqSchema(items: { q: string; a: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    "@id": `${SITE_URL}/#faq`,
    author: { "@id": "https://metadist.de/#organization" },
    publisher: { "@id": "https://metadist.de/#organization" },
    mainEntity: items.map((item) => ({
      "@type": "Question",
      name: item.q,
      acceptedAnswer: {
        "@type": "Answer",
        text: item.a,
        author: { "@id": "https://metadist.de/#organization" },
      },
    })),
  };
}

// ─── Solution / Service pages ────────────────────────────────────────────────

type ServiceSchemaInput = {
  name: string;
  description: string;
  url: string;
  locale: string;
};

/** Schema.org Service — for solution sub-pages */
export function buildServiceSchema({ name, description, url, locale }: ServiceSchemaInput) {
  return {
    "@context": "https://schema.org",
    "@type": "Service",
    "@id": `${url}#service`,
    name,
    description,
    url,
    inLanguage: localeInfo(locale).tag,
    provider: { "@id": "https://metadist.de/#organization" },
    serviceType: "AI Software Service",
    areaServed: ["DE", "AT", "CH", "EU"],
  };
}

/**
 * Schema.org Service for /solutions/chat-widget. It carries the one price
 * offer of that page: the cheapest seat, because the widget is part of every
 * seat.
 */
export function buildChatWidgetServiceSchema(locale: string, pageUrl: string) {
  const t = seoTranslator(locale);
  const fromPrice = formatEuro(lowestSeatPrice(), locale);
  return {
    "@type": "Service",
    "@id": `${pageUrl}#service`,
    name: t("chatWidget.name"),
    alternateName: [t("chatWidget.alt1"), t("chatWidget.alt2"), t("chatWidget.alt3")],
    description: t("chatWidget.description", { fromPrice }),
    url: pageUrl,
    inLanguage: localeInfo(locale).tag,
    provider: { "@id": "https://metadist.de/#organization" },
    serviceType: "AI Chatbot Service",
    areaServed: ["DE", "AT", "CH", "EU"],
    offers: {
      "@type": "Offer",
      price: String(lowestSeatPrice()),
      priceCurrency: "EUR",
      description: t("chatWidget.offer"),
    },
  };
}

/** Schema.org MobileApplication entries — iOS + Android for the /app page */
export function buildMobileAppSchemas(locale: string): Record<string, unknown>[] {
  const pageUrl = canonicalUrl(locale, "/app");
  const stores = storeLinksFor(locale);
  const description = seoTranslator(locale)("app.description");

  const shared = {
    "@type": "MobileApplication",
    name: "Synaplan",
    applicationCategory: "BusinessApplication",
    url: pageUrl,
    inLanguage: localeInfo(locale).tag,
    description,
    author: { "@id": "https://metadist.de/#organization" },
    publisher: { "@id": "https://metadist.de/#organization" },
    offers: {
      "@type": "Offer",
      price: "0",
      priceCurrency: "EUR",
      availability: "https://schema.org/InStock",
    },
  };

  return [
    {
      ...shared,
      "@id": `${pageUrl}#ios`,
      operatingSystem: "iOS",
      downloadUrl: stores.appStore,
      installUrl: stores.appStore,
    },
    {
      ...shared,
      "@id": `${pageUrl}#android`,
      operatingSystem: "Android",
      downloadUrl: stores.playStore,
      installUrl: stores.playStore,
    },
  ];
}

/** Breadcrumb of the homepage in the page's language. */
export function homeCrumb(locale: string) {
  return { name: seoTranslator(locale)("home"), url: canonicalUrl(locale, "/") };
}

/** Schema.org BreadcrumbList */
export function buildBreadcrumbSchema(
  crumbs: { name: string; url: string }[],
) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: crumbs.map((crumb, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: crumb.name,
      item: crumb.url,
    })),
  };
}

// ─── HowTo ───────────────────────────────────────────────────────────────────

/**
 * Schema.org HowTo — "Getting Started" steps.
 * Eligible for a rich result showing numbered steps directly in Google Search.
 */
export function buildHowToSchema(locale: string) {
  const t = seoTranslator(locale);
  const steps = [
    { name: t("howTo.step1Name"), text: t("howTo.step1Text"), url: "https://web.synaplan.com" },
    { name: t("howTo.step2Name"), text: t("howTo.step2Text"), url: canonicalUrl(locale, "/features/multi-model") },
    { name: t("howTo.step3Name"), text: t("howTo.step3Text"), url: canonicalUrl(locale, "/solutions/chat-widget") },
  ];
  return {
    "@context": "https://schema.org",
    "@type": "HowTo",
    "@id": `${canonicalUrl(locale, "/")}/#howto`,
    name: t("howTo.name"),
    description: t("howTo.description"),
    totalTime: "PT10M",
    inLanguage: localeInfo(locale).tag,
    author: { "@id": "https://metadist.de/#organization" },
    step: steps.map((step, i) => ({ "@type": "HowToStep", position: i + 1, ...step })),
  };
}

// ─── Blog ─────────────────────────────────────────────────────────────────────

/** Schema.org Blog + CollectionPage — registers /blog as a structured content hub */
export function buildBlogSchema(locale: string) {
  const t = seoTranslator(locale);
  const url = canonicalUrl(locale, "/blog");
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": ["Blog", "CollectionPage"],
        "@id": `${url}#blog`,
        name: t("blog.name"),
        description: t("blog.description"),
        url,
        inLanguage: localeInfo(locale).tag,
        publisher: { "@id": "https://metadist.de/#organization" },
        author: { "@id": "https://metadist.de/#organization" },
        isPartOf: { "@id": `${SITE_URL}/#website` },
      },
    ],
  };
}

// ─── Pricing FAQ ──────────────────────────────────────────────────────────────

/** FAQPage for /pricing — enables FAQ rich results on the pricing page */
export function buildPricingFaqSchema(locale: string) {
  const t = seoTranslator(locale);
  const fromPrice = formatEuro(lowestSeatPrice(), locale);
  const items = ([1, 2, 3, 4, 5] as const).map((n) => ({
    q: t(`pricing.q${n}`),
    a: t(`pricing.a${n}`, { fromPrice }),
  }));

  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    "@id": `${canonicalUrl(locale, "/pricing")}#faq`,
    mainEntity: items.map(({ q, a }) => ({
      "@type": "Question",
      name: q,
      acceptedAnswer: { "@type": "Answer", text: a },
    })),
  };
}

// ─── Pricing ─────────────────────────────────────────────────────────────────

/** The words of the pricing offers. The amounts come from the seat data. */
type PricingCopy = {
  /** The free, self-hosted way to use Synaplan. */
  openSource: { name: string; description: string };
  /** One line on who a seat is for. */
  seatDescription: (code: SeatCode) => string;
};

/**
 * Schema.org Product with one Offer for open source and one per seat.
 * Enterprise has no public price, so it is not published as an offer.
 */
export function buildProductPricingSchema(locale: string, copy: PricingCopy) {
  const url = canonicalUrl(locale, "/pricing");
  const offers = [
    { "@type": "Offer", ...copy.openSource, price: "0", priceCurrency: "EUR" },
    ...seatOffers(copy.seatDescription),
  ];
  return {
    "@context": "https://schema.org",
    "@type": "Product",
    "@id": `${SITE_URL}/#product`,
    name: "Synaplan",
    description: seoTranslator(locale)("pricing.description"),
    url,
    brand: { "@id": "https://metadist.de/#organization" },
    manufacturer: { "@id": "https://metadist.de/#organization" },
    offers: offers.map((offer) => ({
      ...offer,
      availability: "https://schema.org/InStock",
      url,
      seller: { "@id": "https://metadist.de/#organization" },
    })),
  };
}

/** Serialise one or more schemas into a JSON-LD string for dangerouslySetInnerHTML */
export function serializeJsonLd(
  ...schemas: Record<string, unknown>[]
): string {
  if (schemas.length === 1) return JSON.stringify(schemas[0]);
  return JSON.stringify({ "@context": "https://schema.org", "@graph": schemas });
}
