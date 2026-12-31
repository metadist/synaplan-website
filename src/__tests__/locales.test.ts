import { describe, expect, it, vi } from "vitest";
import { LOCALES, isLocale, localeFromPath, localePrefix, postLocale } from "@/i18n/locales";
import { routing } from "@/i18n/routing";
import { nextConfigLegacyRedirects } from "@/lib/legacy-redirects";
import { blogPath, formatPostDate, postLang } from "@/lib/posts";
import { alternateLanguageUrls, canonicalUrl, postListAlternates } from "@/lib/seo";

const db = vi.hoisted(() => ({ posts: [] as unknown[] }));
vi.mock("@/lib/prisma", () => ({ prisma: { post: { findMany: async () => db.posts } } }));

const SITE = "https://www.synaplan.com";

describe("the languages of the site", () => {
  it("are English without a prefix, and German, French, Spanish and Turkish with one", () => {
    expect(LOCALES).toEqual(["en", "de", "fr", "es", "tr"]);
    expect(LOCALES.map(localePrefix)).toEqual(["", "/de", "/fr", "/es", "/tr"]);
    expect(isLocale("it")).toBe(false);
  });

  it("are chosen by the URL alone", () => {
    expect(routing.localeDetection).toBe(false);
    expect(routing.localeCookie).toBe(false);
  });

  it("are read back from a path", () => {
    for (const locale of LOCALES) {
      expect(localeFromPath(localePrefix(locale) || "/")).toBe(locale);
      expect(localeFromPath(`${localePrefix(locale)}/try-chat`)).toBe(locale);
    }
  });

  it("are named as alternates by each page, not by a header that claims all five everywhere", () => {
    expect(routing.alternateLinks).toBe(false);
  });

  it("each have a canonical URL, and name each other as alternates", () => {
    expect(canonicalUrl("en", "/")).toBe(SITE);
    expect(canonicalUrl("fr", "/")).toBe(`${SITE}/fr`);
    expect(canonicalUrl("tr", "/support")).toBe(`${SITE}/tr/support`);
    expect(alternateLanguageUrls("/support")).toEqual({
      en: `${SITE}/support`,
      de: `${SITE}/de/support`,
      fr: `${SITE}/fr/support`,
      es: `${SITE}/es/support`,
      tr: `${SITE}/tr/support`,
      "x-default": `${SITE}/support`,
    });
  });

  it("all keep the old addresses of the classic menu", () => {
    const redirects = nextConfigLegacyRedirects();
    for (const prefix of LOCALES.map(localePrefix)) {
      expect(redirects).toContainEqual({
        source: `${prefix}/features`,
        destination: `${prefix}/product`,
        permanent: true,
      });
    }
  });
});

describe("the blog in a language without posts", () => {
  it("shows the English posts, marked as English, at an address in the visitor's language", () => {
    expect(LOCALES.map(postLocale)).toEqual(["en", "de", "en", "en", "en"]);
    expect(blogPath("fr")).toBe("/fr/blog");
    expect(blogPath("fr", "hello")).toBe("/fr/blog/hello");
    expect(blogPath("en", "hello")).toBe("/blog/hello");
    expect(postLang("fr")).toBe("en");
    expect(postLang("de")).toBeUndefined();
    expect(postLang("en")).toBeUndefined();
  });

  it("is not named as an alternate of the English blog", () => {
    expect(Object.keys(postListAlternates("/blog"))).toEqual(["en", "de", "x-default"]);
  });

  it("writes dates in the language of the page", () => {
    const date = new Date("2026-12-15T12:00:00Z");
    expect(LOCALES.map((locale) => formatPostDate(date, locale))).toEqual([
      "15 December 2026",
      "15. Dezember 2026",
      "15 décembre 2026",
      "15 de diciembre de 2026",
      "15 Aralık 2026",
    ]);
  });
});

describe("the sitemap", () => {
  it("lists every page in five languages, and lists of posts only where there are posts", async () => {
    db.posts = [
      { slug: "hallo", locale: "de", translationKey: "k", updatedAt: new Date(0) },
      { slug: "hello", locale: "en", translationKey: "k", updatedAt: new Date(0) },
    ];
    const { default: sitemap } = await import("@/app/sitemap");
    const entries = await sitemap();
    const urls = entries.map((entry) => entry.url);
    expect(new Set(urls).size).toBe(urls.length);
    for (const locale of LOCALES) {
      expect(urls).toContain(canonicalUrl(locale, "/support"));
      expect(urls).toContain(canonicalUrl(locale, "/privacy-policy"));
    }
    expect(urls.filter((url) => url.includes("/blog"))).toEqual([
      `${SITE}/blog`,
      `${SITE}/de/blog`,
      `${SITE}/de/blog/hallo`,
      `${SITE}/blog/hello`,
    ]);
    expect(entries.at(-1)?.alternates?.languages).toEqual({
      en: `${SITE}/blog/hello`,
      de: `${SITE}/de/blog/hallo`,
      "x-default": `${SITE}/blog/hello`,
    });
  });
});
