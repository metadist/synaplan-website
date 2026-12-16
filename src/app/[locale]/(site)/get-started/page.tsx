import type { Metadata } from "next";
import { setRequestLocale } from "next-intl/server";
import { GetStartedPage } from "@/components/get-started/get-started-page";
import { getStartedTranslator } from "@/lib/get-started-copy";
import { buildBreadcrumbSchema, SITE_URL } from "@/lib/jsonld";
import { priceValues, seatCurrency } from "@/lib/seats";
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

export default async function GetStartedRoutePage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = getStartedTranslator(locale);

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      buildBreadcrumbSchema([
        { name: t("breadcrumbHome"), url: SITE_URL },
        { name: t("breadcrumb"), url: canonicalUrl(locale, PATH) },
      ]),
    ],
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <GetStartedPage locale={locale} />
    </>
  );
}
