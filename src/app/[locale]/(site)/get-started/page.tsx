import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { GetStartedPage, type FaqItem } from "@/components/get-started/get-started-page";
import { getStartedTranslator } from "@/lib/get-started-copy";
import { buildBreadcrumbSchema, SITE_URL } from "@/lib/jsonld";
import { priceValues, reloadSentenceKey, seatCurrency } from "@/lib/seats";
import { alternateLanguageUrls, canonicalUrl } from "@/lib/seo";

export const dynamic = "force-static";

const PATH = "/get-started";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = getStartedTranslator(locale);
  const prices = priceValues(locale, seatCurrency(locale));
  const title = t("metaTitle", prices);
  const description = t("metaDescription", prices);
  return {
    title,
    description,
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

/** The questions of the page, with the reload answer of the pricing page so both stay the same. */
async function faqItems(locale: string): Promise<FaqItem[]> {
  const t = getStartedTranslator(locale);
  const tp = await getTranslations({ locale, namespace: "pricingPage" });
  const prices = priceValues(locale, seatCurrency(locale));
  const items = (t.raw("faq.items") as FaqItem[]).map((item) => ({
    q: item.q,
    a: item.a.replace(/\{markup\}/g, prices.markup),
  }));
  const reload = { q: tp("faqReloadQ"), a: `${tp(reloadSentenceKey())} ${tp("faqReloadDefault", prices)}` };
  return [...items.slice(0, 2), reload, ...items.slice(2)];
}

export default async function GetStartedRoutePage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = getStartedTranslator(locale);
  const faq = await faqItems(locale);

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "FAQPage",
        mainEntity: faq.map((item) => ({
          "@type": "Question",
          name: item.q,
          acceptedAnswer: { "@type": "Answer", text: item.a },
        })),
      },
      buildBreadcrumbSchema([
        { name: t("breadcrumbHome"), url: SITE_URL },
        { name: t("breadcrumb"), url: canonicalUrl(locale, PATH) },
      ]),
    ],
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <GetStartedPage locale={locale} faq={faq} />
    </>
  );
}
