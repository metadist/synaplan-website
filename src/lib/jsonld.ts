/**
 * Centralised JSON-LD schema builders.
 * All schemas are typed as `Record<string, unknown>` so they can be
 * spread into `dangerouslySetInnerHTML` without extra casting.
 *
 * Publisher / Author identity: metadist data management GmbH
 * — the company behind Synaplan (metadist.de) used for E-E-A-T signals.
 */

import { storeLinksFor } from "@/lib/constants";
import { SEATS, formatEuro, lowestSeatPrice, type SeatCode } from "@/lib/seats";

export const SITE_URL = "https://www.synaplan.com";

/** Build a canonical URL for a given locale + path. */
export function canonicalUrl(locale: string, path: string): string {
  const prefix = locale === "de" ? "/de" : "";
  return `${SITE_URL}${prefix}${path}`;
}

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
    url: locale === "de" ? `${SITE_URL}/de` : SITE_URL,
    inLanguage: locale === "de" ? "de-DE" : "en-US",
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
    inLanguage: ["de-DE", "en-US"],
    description:
      locale === "de"
        ? "Own the flow. Offene KI-Plattform: die Dateien bleiben, das Modell wählen Sie, der Preis steht auf der Antwort. DSGVO-konform, selbst gehostet."
        : "Own the flow. Open AI platform: the files stay put, you choose the model, and the price is on the answer. GDPR-compliant, self-hosted.",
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
        description: "Self-hosted, free forever",
      },
      ...seatOffers(() =>
        locale === "de"
          ? "Sitz auf der gehosteten Plattform, Preis pro Monat"
          : "Seat on the hosted platform, price per month",
      ),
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
    inLanguage: locale === "de" ? "de-DE" : "en-US",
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
  const isDE = locale === "de";
  const fromPrice = formatEuro(lowestSeatPrice(), locale);
  return {
    "@type": "Service",
    "@id": `${pageUrl}#service`,
    name: isDE ? "KI Chatbot & Chat-Widget für Websites" : "AI Chatbot & Chat Widget for Websites",
    alternateName: isDE
      ? ["KI Kundenservice", "Chatbot Website", "DSGVO Chatbot"]
      : ["AI customer service", "website chatbot", "GDPR chatbot"],
    description: isDE
      ? `Einbettbarer KI-Chatbot für Websites. DSGVO-konform, RAG auf Ihren Dokumenten, White-Label-Design, ab ${fromPrice}/Monat.`
      : `Embeddable AI chatbot for websites. GDPR-compliant, RAG on your documents, white-label design, from ${fromPrice}/month.`,
    url: pageUrl,
    inLanguage: isDE ? "de-DE" : "en-US",
    provider: { "@id": "https://metadist.de/#organization" },
    serviceType: "AI Chatbot Service",
    areaServed: ["DE", "AT", "CH", "EU"],
    offers: {
      "@type": "Offer",
      price: String(lowestSeatPrice()),
      priceCurrency: "EUR",
      description: isDE ? "Monatliches Abonnement, jederzeit kündbar" : "Monthly subscription, cancel anytime",
    },
  };
}

/** Schema.org MobileApplication entries — iOS + Android for the /app page */
export function buildMobileAppSchemas(locale: string): Record<string, unknown>[] {
  const isDE = locale === "de";
  const pageUrl = isDE ? `${SITE_URL}/de/app` : `${SITE_URL}/app`;
  const stores = storeLinksFor(locale);
  const description = isDE
    ? "Die Synaplan-App für iPhone und Android. Gleiches Konto, gleiche Chats und Dokumente — unterwegs."
    : "The Synaplan app for iPhone and Android. Same account, same chats and documents — on the go.";

  const shared = {
    "@type": "MobileApplication",
    name: "Synaplan",
    applicationCategory: "BusinessApplication",
    url: pageUrl,
    inLanguage: isDE ? "de-DE" : "en-US",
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
  const isDE = locale === "de";
  return {
    "@context": "https://schema.org",
    "@type": "HowTo",
    "@id": `${SITE_URL}${isDE ? "/de" : ""}/#howto`,
    name: isDE
      ? "Synaplan einrichten: KI-Chatbot in 3 Schritten"
      : "Set up Synaplan: AI chatbot in 3 steps",
    description: isDE
      ? "So richtest du Synaplan als KI-Plattform oder Chat-Widget für deine Website ein."
      : "How to set up Synaplan as an AI platform or chat widget for your website.",
    totalTime: "PT10M",
    inLanguage: isDE ? "de-DE" : "en-US",
    author: { "@id": "https://metadist.de/#organization" },
    step: isDE
      ? [
          {
            "@type": "HowToStep",
            position: 1,
            name: "Konto erstellen",
            text: "Registriere dich auf web.synaplan.com mit einem kostenpflichtigen Tarif oder einem Einladungscode, oder lade die Open-Source-Version von GitHub herunter und starte sie per Docker.",
            url: "https://web.synaplan.com",
          },
          {
            "@type": "HowToStep",
            position: 2,
            name: "KI-Modell verbinden",
            text: "Wähle dein bevorzugtes KI-Modell (OpenAI, Claude, Groq, Gemini oder lokal via Ollama) und verbinde es mit deinem API-Schlüssel.",
            url: `${SITE_URL}/de/features/multi-model`,
          },
          {
            "@type": "HowToStep",
            position: 3,
            name: "Chat-Widget einbinden",
            text: "Kopiere einen einzeiligen Script-Tag und füge ihn in deine Website ein. Das Widget ist sofort einsatzbereit — kein Coding nötig.",
            url: `${SITE_URL}/de/solutions/chat-widget`,
          },
        ]
      : [
          {
            "@type": "HowToStep",
            position: 1,
            name: "Create an account",
            text: "Sign up at web.synaplan.com with a paid plan or an invitation code, or download the open-source version from GitHub and run it via Docker.",
            url: "https://web.synaplan.com",
          },
          {
            "@type": "HowToStep",
            position: 2,
            name: "Connect an AI model",
            text: "Choose your preferred AI model (OpenAI, Claude, Groq, Gemini, or local via Ollama) and connect it with your API key.",
            url: `${SITE_URL}/features/multi-model`,
          },
          {
            "@type": "HowToStep",
            position: 3,
            name: "Embed the chat widget",
            text: "Copy a one-line script tag and paste it into your website. The widget is ready immediately — no coding required.",
            url: `${SITE_URL}/solutions/chat-widget`,
          },
        ],
  };
}

// ─── Blog ─────────────────────────────────────────────────────────────────────

/** Schema.org Blog + CollectionPage — registers /blog as a structured content hub */
export function buildBlogSchema(locale: string) {
  const isDE = locale === "de";
  const url = isDE ? `${SITE_URL}/de/blog` : `${SITE_URL}/blog`;
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": ["Blog", "CollectionPage"],
        "@id": `${url}#blog`,
        name: isDE ? "Synaplan Blog — KI-Insights & Neuigkeiten" : "Synaplan Blog — AI Insights & News",
        description: isDE
          ? "Artikel zu KI-Strategie, Multi-Model-Routing, DSGVO-Compliance und mehr vom Synaplan-Team."
          : "Articles on AI strategy, multi-model routing, GDPR compliance and more from the Synaplan team.",
        url,
        inLanguage: isDE ? "de-DE" : "en-US",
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
  const isDE = locale === "de";
  const fromPrice = formatEuro(lowestSeatPrice(), locale);
  const items = isDE
    ? [
        {
          q: "Ist Synaplan wirklich kostenlos?",
          a: `Die Open-Source-Version von Synaplan ist komplett kostenlos. Du kannst sie von GitHub herunterladen und auf deiner eigenen Infrastruktur betreiben. Für das verwaltete Chat-Widget auf web.synaplan.com fallen ab ${fromPrice}/Monat Kosten an.`,
        },
        {
          q: "Was kostet das Chat-Widget?",
          a: `Das Synaplan Chat-Widget für Websites ist ab ${fromPrice}/Monat erhältlich. Der Preis beinhaltet Hosting, Updates und Support. Modellnutzung über das hinaus, was der Sitz enthält, wird extra berechnet. Das Abonnement ist monatlich kündbar.`,
        },
        {
          q: "Gibt es eine kostenlose Testphase?",
          a: "Die Open-Source-Version kannst du kostenlos selbst hosten. Auf web.synaplan.com registrierst du dich mit einem kostenpflichtigen Tarif. Freunde und Partner können einen Einladungscode anfragen, um die Plattform zu testen.",
        },
        {
          q: "Was kostet die Enterprise-Lösung?",
          a: "Der Preis für die Enterprise-Installation (On-Premise auf eurer eigenen Infrastruktur) ist individuell und hängt von Unternehmensgröße, Anforderungen und gewünschten Plugins ab. Kontaktiert uns für ein Angebot.",
        },
        {
          q: "Welche Zahlungsmethoden werden akzeptiert?",
          a: "Für die Platform-Pläne akzeptieren wir Kreditkarte und SEPA-Lastschrift. Enterprise-Kunden können per Rechnung zahlen.",
        },
      ]
    : [
        {
          q: "Is Synaplan really free?",
          a: `The open-source version of Synaplan is completely free. You can download it from GitHub and run it on your own infrastructure. The managed chat widget on web.synaplan.com starts at ${fromPrice}/month.`,
        },
        {
          q: "How much does the chat widget cost?",
          a: `The Synaplan chat widget for websites starts at ${fromPrice}/month. The price includes hosting, updates and support. Model usage beyond what the seat includes is billed separately. Cancel anytime.`,
        },
        {
          q: "Is there a free trial?",
          a: "The open-source version is free to self-host. On web.synaplan.com you sign up with a paid plan. Friends and partners can ask for an invitation code to try the platform.",
        },
        {
          q: "How much does the Enterprise solution cost?",
          a: "The price for an Enterprise installation (on-premise on your own infrastructure) is individual and depends on company size, requirements and desired plugins. Contact us for a quote.",
        },
        {
          q: "What payment methods are accepted?",
          a: "For platform plans we accept credit card and SEPA direct debit. Enterprise customers can pay by invoice.",
        },
      ];

  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    "@id": `${SITE_URL}${isDE ? "/de" : ""}/pricing#faq`,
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
  const url = locale === "de" ? `${SITE_URL}/de/pricing` : `${SITE_URL}/pricing`;
  const offers = [
    { "@type": "Offer", ...copy.openSource, price: "0", priceCurrency: "EUR" },
    ...seatOffers(copy.seatDescription),
  ];
  return {
    "@context": "https://schema.org",
    "@type": "Product",
    "@id": `${SITE_URL}/#product`,
    name: "Synaplan",
    description:
      locale === "de"
        ? "Open-Source-KI-Plattform für Unternehmen — Chat-Widget, RAG, Multi-Model-Routing, DSGVO-konform."
        : "Open-source AI platform for businesses — chat widget, RAG, multi-model routing, GDPR-compliant.",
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
