import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { PluginsHubPage } from "@/components/solutions/plugins/plugins-hub-page";
import { alternateLanguageUrls, canonicalUrl, OG_IMAGE } from "@/lib/seo";
import { seoTranslator } from "@/lib/seo-copy";
import { buildBreadcrumbSchema, homeCrumb, buildServiceSchema } from "@/lib/jsonld";

const PATH = "/solutions/plugins";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "pluginsPage" });
  const title = t("metaTitle");
  const description = t("metaDescription");
  return {
    title,
    description,
    openGraph: { title, description, url: canonicalUrl(locale, PATH), images: [OG_IMAGE] },
    twitter: { card: "summary_large_image", title, description, images: [OG_IMAGE.url] },
    alternates: {
      canonical: canonicalUrl(locale, PATH),
      languages: alternateLanguageUrls(PATH),
    },
  };
}

export default async function PluginsSolutionPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);

  const t = await getTranslations({ locale, namespace: "pluginsPage" });
  const pageUrl = canonicalUrl(locale, PATH);
  const seo = seoTranslator(locale);

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      buildServiceSchema({
        name: t("metaTitle"),
        description: t("metaDescription"),
        url: pageUrl,
        locale,
      }),
      buildBreadcrumbSchema([
        homeCrumb(locale),
        { name: seo("solutions"), url: canonicalUrl(locale, "/solutions") },
        { name: t("breadcrumbPlugins"), url: pageUrl },
      ]),
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <PluginsHubPage locale={locale} />
    </>
  );
}
