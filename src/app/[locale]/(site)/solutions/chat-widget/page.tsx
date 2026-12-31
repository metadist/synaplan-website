import type { Metadata } from "next";
import { setRequestLocale } from "next-intl/server";
import { ChatWidgetHubPage } from "@/components/solutions/chat-widget/hub-page";
import { alternateLanguageUrls, canonicalUrl } from "@/lib/seo";
import { seoTranslator } from "@/lib/seo-copy";
import { buildBreadcrumbSchema, homeCrumb, buildChatWidgetServiceSchema } from "@/lib/jsonld";

export const dynamic = "force-static";

const PATH = "/solutions/chat-widget";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const seo = seoTranslator(locale);

  // Target keywords: ki chatbot (2.100 SV), ki kundenservice (350 SV, €15 CPC), chatbot website (€26.50 CPC)
  const title = seo("chatWidget.metaTitle");
  const description = seo("chatWidget.metaDescription");

  return {
    title,
    description,
    keywords: seo("chatWidget.keywords"),
    openGraph: {
      title,
      description,
      url: canonicalUrl(locale, PATH),
      images: [
        {
          url: `/api/og?title=${encodeURIComponent(title)}&description=${encodeURIComponent(description)}&locale=${locale}`,
          width: 1200,
          height: 630,
          alt: title,
        },
      ],
    },
    twitter: { card: "summary_large_image", title, description },
    alternates: {
      canonical: canonicalUrl(locale, PATH),
      languages: alternateLanguageUrls(PATH),
    },
  };
}

export default async function ChatWidgetSolutionPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);

  const pageUrl = canonicalUrl(locale, PATH);
  const seo = seoTranslator(locale);

  // Rich JSON-LD targeting ki chatbot + ki kundenservice
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      buildChatWidgetServiceSchema(locale, pageUrl),
      buildBreadcrumbSchema([
        homeCrumb(locale),
        { name: seo("solutions"), url: canonicalUrl(locale, "/solutions") },
        { name: seo("chatbot"), url: pageUrl },
      ]),
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <ChatWidgetHubPage locale={locale} />
    </>
  );
}
