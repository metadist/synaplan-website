import type { Metadata } from "next";
import Link from "next/link";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { prisma } from "@/lib/prisma";
import { buildBlogSchema, buildBreadcrumbSchema, canonicalUrl, homeCrumb } from "@/lib/jsonld";
import { postLocale } from "@/i18n/locales";
import { blogPath, formatPostDate, postLang } from "@/lib/posts";
import { OG_IMAGE, postListAlternates } from "@/lib/seo";

export const dynamic = "force-dynamic";

const PATH = "/blog";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "blogPage" });
  const title = t("metaTitle");
  const description = t("metaDescription");
  const canonical = canonicalUrl(postLocale(locale), PATH);

  return {
    title,
    description,
    alternates: {
      canonical,
      languages: postListAlternates(PATH),
    },
    openGraph: {
      title,
      description,
      url: canonical,
      images: [OG_IMAGE],
    },
    twitter: { card: "summary_large_image", title, description, images: [OG_IMAGE.url] },
  };
}

export default async function BlogListPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: "blogPage" });

  const posts = await prisma.post.findMany({
    where: { status: "PUBLISHED", locale: postLocale(locale) },
    orderBy: { publishedAt: "desc" },
    select: {
      slug: true,
      title: true,
      excerpt: true,
      coverImage: true,
      publishedAt: true,
      tags: true,
      author: { select: { name: true } },
    },
  });

  const lang = postLang(locale);
  const blogUrl = canonicalUrl(postLocale(locale), PATH);

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      ...((buildBlogSchema(postLocale(locale)) as { "@graph": unknown[] })["@graph"]),
      buildBreadcrumbSchema([
        homeCrumb(locale),
        { name: "Blog", url: blogUrl },
      ]),
      ...(posts.length > 0
        ? [
            {
              "@type": "ItemList",
              "@id": `${blogUrl}#list`,
              name: t("latest"),
              itemListElement: posts.map((post, i) => ({
                "@type": "ListItem",
                position: i + 1,
                url: `${blogUrl}/${post.slug}`,
                name: post.title,
              })),
            },
          ]
        : []),
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
    <main className="container-narrow section-padding">
      {/* Header */}
      <div className="mb-12 text-center">
        <h1 className="text-4xl font-bold tracking-tight lg:text-5xl">
          {t("title")}
        </h1>
        <p className="mt-4 text-lg text-muted-foreground">
          {t("lead")}
        </p>
        {lang && posts.length > 0 ? (
          <p className="mt-3 text-sm font-medium text-muted-foreground">{t("postsInEnglish")}</p>
        ) : null}
      </div>

      {posts.length === 0 ? (
        <div className="rounded-2xl border border-dashed bg-muted/20 p-16 text-center">
          <p className="text-muted-foreground">
            {t("empty")}
          </p>
        </div>
      ) : (
        <div className="mb-8 grid gap-8 md:grid-cols-2">
          {posts.map((post) => (
            <article
              key={post.slug}
              lang={lang}
              className="group rounded-2xl border bg-background transition-shadow hover:shadow-md"
            >
              {post.coverImage && (
                <div className="aspect-video overflow-hidden rounded-t-2xl">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={post.coverImage}
                    alt={post.title}
                    className="size-full object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                </div>
              )}
              <div className="p-6">
                {/* Tags */}
                {post.tags.length > 0 && (
                  <div className="mb-3 flex flex-wrap gap-1.5">
                    {post.tags.slice(0, 3).map((tag) => (
                      <span
                        key={tag}
                        className="rounded-full bg-brand-50 px-2.5 py-0.5 text-xs font-medium text-brand-700 dark:bg-brand-950/40 dark:text-brand-300"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                )}

                <h2 className="mb-2 text-xl font-semibold leading-snug group-hover:text-brand-600 transition-colors">
                  <Link href={blogPath(locale, post.slug)}>{post.title}</Link>
                </h2>

                {post.excerpt && (
                  <p className="mb-4 line-clamp-3 text-sm text-muted-foreground">
                    {post.excerpt}
                  </p>
                )}

                <div className="flex items-center justify-between text-xs text-muted-foreground">
                  <span>{post.author.name}</span>
                  {post.publishedAt && (
                    <time lang={lang ? locale : undefined} dateTime={post.publishedAt.toISOString()}>
                      {formatPostDate(post.publishedAt, locale)}
                    </time>
                  )}
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </main>
    </>
  );
}
