import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { PricingPage } from "@/components/pricing/pricing-page";
import { alternateLanguageUrls, canonicalUrl } from "@/lib/seo";
import { buildBreadcrumbSchema, buildPricingFaqSchema, buildProductPricingSchema, SITE_URL } from "@/lib/jsonld";
import { priceValues } from "@/lib/seats";

export const dynamic = "force-static";

const PATH = "/pricing";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "pricingPage" });
  const title = t("metaTitle", priceValues(locale));
  const description = t("metaDescription", priceValues(locale));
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

export default async function PricingRoutePage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: "pricingPage" });
  const pageUrl = canonicalUrl(locale, PATH);

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      buildProductPricingSchema(locale, {
        openSource: { name: t("pathOpenSourceTitle"), description: t("pathOpenSourceTagline") },
        seatDescription: (code) => t(`seats.${code}.audience`),
      }),
      buildPricingFaqSchema(locale),
      buildBreadcrumbSchema([
        { name: t("breadcrumbHome"), url: SITE_URL },
        { name: t("breadcrumbPricing"), url: pageUrl },
      ]),
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <PricingPage />
    </>
  );
}
