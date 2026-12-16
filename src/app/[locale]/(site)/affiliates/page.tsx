import type { Metadata } from "next";
import { setRequestLocale } from "next-intl/server";
import { AffiliatesPage } from "@/components/affiliates/affiliates-page";
import { affiliateValues } from "@/lib/affiliate";
import { affiliatesTranslator } from "@/lib/affiliates-copy";
import { buildBreadcrumbSchema, SITE_URL } from "@/lib/jsonld";
import { alternateLanguageUrls, canonicalUrl } from "@/lib/seo";

export const dynamic = "force-static";

const PATH = "/affiliates";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = affiliatesTranslator(locale);
  const values = affiliateValues(locale);
  const title = t("metaTitle", values);
  const description = t("metaDescription", values);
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

export default async function AffiliatesRoutePage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = affiliatesTranslator(locale);
  const jsonLd = buildBreadcrumbSchema([
    { name: t("breadcrumbHome"), url: SITE_URL },
    { name: t("breadcrumb"), url: canonicalUrl(locale, PATH) },
  ]);

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <AffiliatesPage locale={locale} />
    </>
  );
}
