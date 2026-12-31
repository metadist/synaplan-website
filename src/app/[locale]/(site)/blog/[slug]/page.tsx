import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import Link from "next/link";
import { getTranslations, setRequestLocale } from "next-intl/server";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import rehypeHighlight from "rehype-highlight";
import "highlight.js/styles/github-dark.min.css";
import { prisma } from "@/lib/prisma";
import { localeInfo, POST_LOCALES, postLocale } from "@/i18n/locales";
import { canonicalUrl } from "@/lib/jsonld";
import { blogPath, formatPostDate, postLang } from "@/lib/posts";
import { ArrowLeft } from "lucide-react";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ locale: string; slug: string }> };

/** The published post with this slug, in the language the visitor gets posts in. */
function findPost(slug: string, locale: string) {
  return prisma.post.findFirst({
    where: { slug, status: "PUBLISHED", locale: postLocale(locale) },
    include: { author: { select: { name: true } } },
  });
}

/**
 * The slug of the translation a visitor should see when the slug in the URL
 * belongs to a post in another language, as after a language switch.
 */
async function translatedSlug(slug: string, locale: string): Promise<string | null> {
  const other = await prisma.post.findFirst({
    where: { slug, status: "PUBLISHED", translationKey: { not: null } },
    select: { translationKey: true },
  });
  if (!other) return null;
  const translation = await prisma.post.findFirst({
    where: { translationKey: other.translationKey, status: "PUBLISHED", locale: postLocale(locale) },
    select: { slug: true },
  });
  return translation?.slug ?? null;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, slug } = await params;
  const post = await findPost(slug, locale);

  if (!post) {
    const t = await getTranslations({ locale, namespace: "blogPage" });
    return { title: t("notFound") };
  }

  const canonical = canonicalUrl(post.locale, `/blog/${slug}`);

  // hreflang names the languages this post is written in. Posts from before
  // translationKey often share the same slug across languages: link those too.
  const siblings = await prisma.post.findMany({
    where: {
      status: "PUBLISHED",
      locale: { in: POST_LOCALES.filter((code) => code !== post.locale) },
      OR: [{ slug }, ...(post.translationKey ? [{ translationKey: post.translationKey }] : [])],
    },
    select: { slug: true, locale: true, translationKey: true },
  });
  const sibling =
    siblings.find((other) => post.translationKey && other.translationKey === post.translationKey) ?? siblings[0];
  const languages: Record<string, string> = { [post.locale]: canonical };
  if (sibling) languages[sibling.locale] = canonicalUrl(sibling.locale, `/blog/${sibling.slug}`);

  return {
    title: post.title,
    description: post.excerpt ?? undefined,
    alternates: { canonical, languages },
    openGraph: {
      title: post.title,
      description: post.excerpt ?? undefined,
      url: canonical,
      type: "article",
      images: post.coverImage ? [{ url: post.coverImage }] : undefined,
    },
    twitter: {
      card: "summary_large_image",
      title: post.title,
      description: post.excerpt ?? undefined,
      images: post.coverImage ? [post.coverImage] : undefined,
    },
  };
}

export default async function BlogPostPage({ params }: Props) {
  const { locale, slug } = await params;
  setRequestLocale(locale);

  const t = await getTranslations({ locale, namespace: "blogPage" });

  const post = await findPost(slug, locale);
  if (!post) {
    const translation = await translatedSlug(slug, locale);
    if (translation && translation !== slug) redirect(blogPath(locale, translation));
    notFound();
  }

  // Increment view count (fire-and-forget)
  prisma.post.update({ where: { id: post.id }, data: { views: { increment: 1 } } }).catch(() => {});

  const lang = postLang(locale);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: post.title,
    description: post.excerpt ?? undefined,
    image: post.coverImage ?? undefined,
    datePublished: post.publishedAt?.toISOString(),
    dateModified: post.updatedAt.toISOString(),
    author: {
      "@type": "Person",
      name: post.author.name,
      worksFor: { "@type": "Organization", name: "Synaplan", url: "https://www.synaplan.com" },
    },
    publisher: {
      "@type": "Organization",
      name: "Synaplan",
      url: "https://www.synaplan.com",
      logo: { "@type": "ImageObject", url: "https://www.synaplan.com/logo.png" },
    },
    url: canonicalUrl(post.locale, `/blog/${slug}`),
    inLanguage: localeInfo(post.locale).tag,
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <main className="container-narrow section-padding pb-20">
        {/* Back link */}
        <Link
          href={blogPath(locale)}
          className="mb-8 inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--mc-blue-deep)] underline decoration-[color-mix(in_srgb,var(--mc-blue-deep)_40%,transparent)] underline-offset-4 hover:text-[#001f6b]"
        >
          <ArrowLeft className="size-4" />
          {t("all")}
        </Link>

        {lang ? (
          <p className="mb-8 rounded-xl border border-border bg-muted/30 px-4 py-3 text-sm text-muted-foreground">
            {t("postInEnglish")}
          </p>
        ) : null}

        {/* Cover image */}
        {post.coverImage && (
          <div className="mb-10 aspect-video overflow-hidden rounded-2xl">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={post.coverImage}
              alt={post.title}
              className="size-full object-cover"
            />
          </div>
        )}

        {/* Header */}
        <header className="mb-10">
          {post.tags.length > 0 && (
            <div className="mb-4 flex flex-wrap gap-1.5">
              {post.tags.map((tag) => (
                <span
                  key={tag}
                  className="rounded-full bg-brand-50 px-2.5 py-0.5 text-xs font-medium text-brand-700 dark:bg-brand-950/40 dark:text-brand-300"
                >
                  {tag}
                </span>
              ))}
            </div>
          )}

          <h1 lang={lang} className="text-4xl font-bold tracking-tight lg:text-5xl">
            {post.title}
          </h1>

          <div className="mt-4 flex items-center gap-4 text-sm text-muted-foreground">
            <span>{post.author.name}</span>
            {post.publishedAt && (
              <time dateTime={post.publishedAt.toISOString()}>
                {formatPostDate(post.publishedAt, locale)}
              </time>
            )}
            <span>{t("views", { count: post.views })}</span>
          </div>
        </header>

        {/* Content */}
        <div lang={lang} className="prose max-w-none">
          <ReactMarkdown remarkPlugins={[remarkGfm]} rehypePlugins={[rehypeHighlight]}>
            {post.content}
          </ReactMarkdown>
        </div>

        {/* Footer */}
        <div className="mt-16 border-t pt-8">
          <Link
            href={blogPath(locale)}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--mc-blue-deep)] underline decoration-[color-mix(in_srgb,var(--mc-blue-deep)_40%,transparent)] underline-offset-4 hover:text-[#001f6b]"
          >
            <ArrowLeft className="size-4" />
            {t("back")}
          </Link>
        </div>
      </main>
    </>
  );
}
