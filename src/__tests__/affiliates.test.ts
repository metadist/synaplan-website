import { existsSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

import {
  BANNERS,
  COLORS,
  KIT,
  LOGOS,
  bannerFile,
  buttonFile,
} from "@/components/affiliates/partner-kit-section";
import {
  COMMISSION_PERCENT,
  DUB_WORDMARK,
  affiliateValues,
  commissionExample,
} from "@/lib/affiliate";
import { AFFILIATES_COPY } from "@/lib/affiliates-copy";

const LOCALES = ["en", "de"] as const;
const PUBLIC = join(process.cwd(), "public");

/** Every string of a message tree, keyed by its path. */
function strings(node: unknown, path = ""): Map<string, string> {
  const out = new Map<string, string>();
  if (typeof node === "string") {
    out.set(path, node);
  } else if (Array.isArray(node)) {
    node.forEach((child, i) => strings(child, `${path}[${i}]`).forEach((v, k) => out.set(k, v)));
  } else if (node && typeof node === "object") {
    for (const [key, child] of Object.entries(node)) {
      strings(child, path ? `${path}.${key}` : key).forEach((v, k) => out.set(k, v));
    }
  }
  return out;
}

function placeholders(text: string): string[] {
  return [...text.matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort();
}

describe("affiliate page copy", () => {
  const en = strings(AFFILIATES_COPY.en);
  const de = strings(AFFILIATES_COPY.de);

  it("has the same keys and placeholders in English and German", () => {
    expect([...de.keys()].sort()).toEqual([...en.keys()].sort());
    for (const [key, text] of en) {
      expect(placeholders(de.get(key) ?? ""), key).toEqual(placeholders(text));
    }
  });

  it("can fill every placeholder it uses", () => {
    for (const locale of LOCALES) {
      const values = affiliateValues(locale);
      for (const [key, text] of strings(AFFILIATES_COPY[locale])) {
        for (const name of placeholders(text)) {
          expect(values, `${locale} ${key}`).toHaveProperty(name);
        }
      }
    }
  });

  it("writes no amount, share or count itself: those come from src/lib/affiliate.ts", () => {
    for (const locale of LOCALES) {
      for (const [key, text] of strings(AFFILIATES_COPY[locale])) {
        expect(text.replace(/Apache 2\.0/g, ""), `${locale} ${key}`).not.toMatch(/€|\$|%|\d/);
      }
    }
  });
});

describe("affiliate numbers", () => {
  it("are the reward Dub shows: 30% of each sale for the customer's lifetime", () => {
    expect(COMMISSION_PERCENT).toBe(30);
  });

  it("promise no end date: the commission runs as long as the customer pays", () => {
    const phrase = { en: "as long as", de: "solange" } as const;
    for (const [locale, words] of Object.entries(phrase) as [keyof typeof phrase, string][]) {
      const copy = AFFILIATES_COPY[locale].affiliates;
      for (const text of [copy.metaTitle, copy.metaDescription, copy.hero.title, copy.hero.lead, copy.terms.countsItems[0]]) {
        expect(text, `${locale}: ${text}`).toContain(words);
      }
    }
  });

  it("work out one CORE customer in Germany from the net price", () => {
    expect(commissionExample("CORE", 19)).toEqual({ gross: 30, net: 25.21, monthly: 7.56, yearly: 90.72 });
  });

  it("are written the way each language writes them", () => {
    expect(affiliateValues("en")).toMatchObject({ percent: "30%", monthly: "€7.56", yearly: "€90.72" });
    expect(affiliateValues("de")).toMatchObject({
      percent: "30 %",
      monthly: "7,56 €",
      yearly: "90,72 €",
    });
  });
});

describe("partner kit links", () => {
  it("point at files the site serves", () => {
    const files = [
      DUB_WORDMARK.src,
      ...LOGOS.map((logo) => `${KIT}${logo.file}`),
      ...LOCALES.flatMap((lang) => [
        ...BANNERS.flatMap((banner) => COLORS.map((color) => bannerFile(banner, color, lang))),
        ...COLORS.flatMap((color) => [buttonFile(color, lang), buttonFile(color, lang, true)]),
      ]),
    ];
    for (const file of files) {
      expect(existsSync(join(PUBLIC, file)), file).toBe(true);
    }
  });
});
