import { readdirSync, readFileSync } from "node:fs";
import { extname, join, resolve } from "node:path";
import { createTranslator } from "next-intl";
import { describe, expect, it } from "vitest";

import { LINKS } from "@/lib/constants";
import {
  buildChatWidgetServiceSchema,
  buildMobileAppSchemas,
  buildProductPricingSchema,
  buildSoftwareAppSchema,
} from "@/lib/jsonld";
import {
  AUTO_RELOAD_LIVE,
  RECOMMENDED_SEAT,
  USD_CHECKOUT_LIVE,
  SEATS,
  fillPrices,
  formatEuro,
  formatPercent,
  formatSeatAmount,
  lowestSeatPrice,
  priceValues,
  reloadSentenceKey,
  seatCurrency,
  seatUrl,
  seatValues,
} from "@/lib/seats";
import { GET_STARTED_COPY } from "@/lib/get-started-copy";
import de from "@/messages/de.json";
import en from "@/messages/en.json";

const ROOT = process.cwd();
const LOCALES = ["en", "de"] as const;
const MESSAGES = { en, de };

/** The amounts of the offer that is no longer sold, in either decimal form. */
const OLD_PRICE = /(?<!\d)(19|49|99)[.,]95(?!\d)/;
/** Written in two parts so that this file passes its own scan. */
const OLD_LINK_PARTS = ["/" + "register", "app." + "synaplan.com"];

const BINARY = new Set([".ico", ".png", ".jpg", ".jpeg", ".gif", ".webp", ".avif", ".woff", ".woff2", ".pdf"]);

/** Every text file under the folder, without the generated database client. */
function sourceFiles(folder: string): string[] {
  const found: string[] = [];
  for (const entry of readdirSync(resolve(ROOT, folder), { withFileTypes: true })) {
    const path = join(folder, entry.name);
    if (entry.isDirectory()) {
      if (path !== join("src", "generated")) found.push(...sourceFiles(path));
    } else if (!BINARY.has(extname(entry.name).toLowerCase())) {
      found.push(path);
    }
  }
  return found;
}

const SOURCES = [...sourceFiles("src"), ...sourceFiles("scripts")].map((file) => ({
  file,
  text: readFileSync(resolve(ROOT, file), "utf8"),
}));

type Json = string | number | boolean | null | Json[] | { [key: string]: Json };

/** Every schema.org Offer inside a structured-data tree. */
function offersIn(node: Json, found: { [key: string]: Json }[] = []) {
  if (Array.isArray(node)) {
    node.forEach((child) => offersIn(child, found));
  } else if (node && typeof node === "object") {
    if (node["@type"] === "Offer") found.push(node);
    Object.values(node).forEach((child) => offersIn(child, found));
  }
  return found;
}

/** Every message as a flat list of path and text. */
function flatten(node: Json, path = "", found: [string, string][] = []) {
  if (typeof node === "string") {
    found.push([path, node]);
  } else if (Array.isArray(node)) {
    node.forEach((child, i) => flatten(child, `${path}[${i}]`, found));
  } else if (node && typeof node === "object") {
    for (const [key, child] of Object.entries(node)) flatten(child, path ? `${path}.${key}` : key, found);
  }
  return found;
}

const placeholders = (text: string) =>
  [...text.matchAll(/\{([A-Za-z0-9_]+)[},]/g)].map((match) => match[1]).sort();

const pricingCopy = {
  openSource: { name: "Open Source", description: "Free" },
  seatDescription: (code: string) => `Seat ${code}`,
};

describe("the seats", () => {
  it("are EDU, CORE and PRO with their price, included usage and default reload", () => {
    expect(SEATS).toEqual([
      { code: "EDU", monthlyPrice: 10, includedUsage: 3, defaultReload: 10 },
      { code: "CORE", monthlyPrice: 30, includedUsage: 10, defaultReload: 30 },
      { code: "PRO", monthlyPrice: 50, includedUsage: 20, defaultReload: 50 },
    ]);
    expect(lowestSeatPrice()).toBe(10);
  });

  it("recommend CORE", () => {
    expect(RECOMMENDED_SEAT).toBe("CORE");
  });

  it("write amounts the way each language reads them", () => {
    expect(formatEuro(10, "en")).toBe("€10");
    expect(formatEuro(10, "de")).toBe("10\u00a0€");
    expect(formatEuro(12.5, "en")).toBe("€12.50");
    expect(formatEuro(12.5, "de")).toBe("12,50\u00a0€");
    expect(formatPercent(2.5, "en")).toBe("2.5%");
    expect(formatPercent(2.5, "de")).toBe("2,5\u00a0%");
  });
});

describe("seat links", () => {
  it("open the start page of the app with that seat, in the language of the page", () => {
    expect(seatUrl("EDU", "en")).toBe("https://web.synaplan.com/start?plan=EDU&lang=en");
    expect(seatUrl("CORE", "en")).toBe("https://web.synaplan.com/start?plan=CORE&lang=en");
    expect(seatUrl("PRO", "de")).toBe("https://web.synaplan.com/start?plan=PRO&lang=de");
  });

  it("never point at the register page or the old app", () => {
    const links = [...Object.values(LINKS), ...SEATS.map((seat) => seatUrl(seat.code, "en"))];
    for (const part of OLD_LINK_PARTS) {
      expect(links.join(" ")).not.toContain(part);
      for (const { file, text } of SOURCES) expect(text.includes(part), `${file} holds ${part}`).toBe(false);
    }
  });
});

describe("prices", () => {
  it("of the old offer are gone from src/ and scripts/", () => {
    expect(SOURCES.length).toBeGreaterThan(100);
    for (const { file, text } of SOURCES) {
      expect(OLD_PRICE.test(text), `${file} holds a price of the old offer`).toBe(false);
    }
  });

  it("are published as structured data from the seat data only", () => {
    for (const locale of LOCALES) {
      const pricing = offersIn(buildProductPricingSchema(locale, pricingCopy) as Json);
      expect(pricing.map((offer) => [offer.name, offer.price])).toEqual([
        ["Open Source", "0"],
        ...SEATS.map((seat) => [seat.code, String(seat.monthlyPrice)]),
      ]);

      const app = offersIn(buildSoftwareAppSchema(locale) as Json);
      expect(app.map((offer) => [offer.name, offer.price])).toEqual([
        ["Open Source", "0"],
        ...SEATS.map((seat) => [seat.code, String(seat.monthlyPrice)]),
      ]);

      const widget = offersIn(buildChatWidgetServiceSchema(locale, "https://example.test/widget") as Json);
      expect(widget.map((offer) => offer.price)).toEqual([String(lowestSeatPrice())]);

      const mobile = offersIn(buildMobileAppSchemas(locale) as Json);
      expect(mobile.map((offer) => offer.price)).toEqual(["0", "0"]);
    }
  });

  it("are never typed into an offer by hand: a written price is 0", () => {
    const written = /\bprice\s*:\s*["'`]([^"'`]*)["'`]/g;
    for (const { file, text } of SOURCES) {
      if (file.includes("__tests__")) continue;
      for (const match of text.matchAll(written)) expect(match[1], file).toBe("0");
    }
  });
});

describe("the reload sentence", () => {
  it("is the one-click sentence until the automatic reload is live", () => {
    expect(AUTO_RELOAD_LIVE).toBe(false);
    expect(reloadSentenceKey()).toBe("reloadOneClick");
    expect(reloadSentenceKey(false)).toBe("reloadOneClick");
    expect(reloadSentenceKey(true)).toBe("reloadAuto");
  });

  it("exists in both forms in both languages", () => {
    for (const locale of LOCALES) {
      expect(MESSAGES[locale].pricingPage.reloadOneClick).not.toBe("");
      expect(MESSAGES[locale].pricingPage.reloadAuto).not.toBe("");
      expect(MESSAGES[locale].pricingPage.reloadOneClick).not.toBe(MESSAGES[locale].pricingPage.reloadAuto);
    }
  });
});

describe("the message files", () => {
  it("hold the same keys and the same placeholders in English and German", () => {
    const english = new Map(flatten(en as Json));
    const german = new Map(flatten(de as Json));
    expect([...german.keys()].sort()).toEqual([...english.keys()].sort());
    for (const [path, text] of english) {
      expect(placeholders(german.get(path) ?? ""), path).toEqual(placeholders(text));
    }
  });

  it("say the sentence with the amounts of the seat data", () => {
    const sentence = (locale: "en" | "de") =>
      createTranslator({ locale, messages: MESSAGES[locale], namespace: "pricingPage" })(
        "seatSentence",
        priceValues(locale),
      );
    expect(sentence("en")).toBe("EDU €10, CORE €30, PRO €50 a month.");
    expect(sentence("de")).toBe("EDU 10\u00a0€, CORE 30\u00a0€, PRO 50\u00a0€ im Monat.");
  });

  it("fill every price placeholder from the seat data", () => {
    for (const locale of LOCALES) {
      const values: Record<string, string> = { ...seatValues(SEATS[0], locale), ...priceValues(locale) };
      const known = Object.keys(values);
      const priced = flatten(MESSAGES[locale] as Json).filter(([, text]) =>
        placeholders(text).some((name) => known.includes(name)),
      );
      expect(priced.length).toBeGreaterThan(8);
      for (const [path, text] of priced) {
        const t = createTranslator({
          locale,
          messages: { probe: { text } },
          namespace: "probe",
          onError: (error) => {
            throw error;
          },
        });
        expect(t("text", values), path).not.toMatch(/[{}]/);
      }
    }
  });

  it("fill the placeholders of a text that a page reads as raw data", () => {
    expect(fillPrices("Seats from {fromPrice} a month, {other} stays.", "en")).toBe(
      "Seats from €10 a month, {other} stays.",
    );
    for (const locale of LOCALES) {
      const sections = MESSAGES[locale].mission.pages.product.sections;
      const line = sections.flatMap((section) => section.items).find((item) => item.text.includes("{fromPrice}"));
      expect(fillPrices(line?.text ?? "", locale)).toContain(formatEuro(lowestSeatPrice(), locale));
    }
  });

  it("say that anyone can buy EDU", () => {
    expect(en.pricingPage.faqEduA).toContain("Anyone can buy EDU");
    expect(de.pricingPage.faqEduA).toContain("Jeder kann EDU kaufen");
  });

  it("name the list price in US dollars and the one-to-one rate, not the provider cost", () => {
    expect(en.pricingPage.markupSentence).toBe(
      "Models at list price in US dollars plus {markup}, one dollar counted as one euro.",
    );
    expect(de.pricingPage.markupSentence).toBe(
      "Modelle zum Listenpreis in US-Dollar plus {markup}, ein Dollar zählt als ein Euro.",
    );
    for (const locale of LOCALES) {
      const pricing = JSON.stringify(MESSAGES[locale].pricingPage).toLowerCase();
      expect(pricing).not.toMatch(/provider cost|at cost|selbstkosten|einkaufspreis/);
    }
  });

  it("keep every amount of the pricing page in the seat data, not in the words", () => {
    for (const locale of LOCALES) {
      expect(JSON.stringify(MESSAGES[locale].pricingPage)).not.toMatch(/€|EUR|\d+[.,]\d\d/);
    }
  });

  it("say that seat prices include VAT", () => {
    expect(en.pricingPage.vatNote).toContain("include VAT");
    expect(de.pricingPage.vatNote).toContain("enthalten die Mehrwertsteuer");
  });
});

describe("the seat currency", () => {
  it("stays euros until Stripe Checkout bills dollars", () => {
    expect(USD_CHECKOUT_LIVE).toBe(false);
    expect(seatCurrency("en")).toBe("EUR");
    expect(seatCurrency("de")).toBe("EUR");
  });

  it("is dollars on English pages and euros on German pages once dollars are live", () => {
    expect(seatCurrency("en", true)).toBe("USD");
    expect(seatCurrency("de", true)).toBe("EUR");
    expect(formatSeatAmount(30, "en", "USD")).toBe("$30");
    expect(formatSeatAmount(12.5, "en", "USD")).toBe("$12.50");
    expect(formatSeatAmount(30, "de", "EUR")).toBe("30\u00a0€");
    expect(seatValues(SEATS[1], "en", "USD")).toEqual({ seat: "CORE", price: "$30", included: "$10", reload: "$30" });
    expect(priceValues("en", "USD").fromPrice).toBe("$10");
  });

  it("keeps the euro amounts of every page that names no currency", () => {
    expect(seatValues(SEATS[1], "en").price).toBe("€30");
    expect(priceValues("de").seatPrices).toBe("EDU 10\u00a0€, CORE 30\u00a0€, PRO 50\u00a0€");
  });
});

describe("the get-started copy", () => {
  const copy = { en: GET_STARTED_COPY.en as Json, de: GET_STARTED_COPY.de as Json };

  it("has the same keys and placeholders in English and German", () => {
    const english = new Map(flatten(copy.en));
    const german = new Map(flatten(copy.de));
    expect([...german.keys()].sort()).toEqual([...english.keys()].sort());
    for (const [path, text] of english) {
      expect(placeholders(german.get(path) ?? ""), path).toEqual(placeholders(text));
    }
  });

  it("rotates five model names in the headline, as its animation expects", () => {
    for (const locale of LOCALES) {
      expect(GET_STARTED_COPY[locale].getStarted.hero.words, locale).toHaveLength(5);
    }
  });

  it("names no amount: every price comes from the seat data", () => {
    for (const locale of LOCALES) {
      expect(JSON.stringify(copy[locale])).not.toMatch(/€|\$|EUR|USD|\d+[.,]\d/);
    }
  });

  it("fills every placeholder from the seat data, in euros and in dollars", () => {
    for (const locale of LOCALES) {
      for (const currency of ["EUR", "USD"] as const) {
        const values: Record<string, string> = {
          ...priceValues(locale, currency),
          seat: RECOMMENDED_SEAT,
        };
        for (const [path, text] of flatten(copy[locale])) {
          const t = createTranslator({
            locale,
            messages: { probe: { text } },
            namespace: "probe",
            onError: (error) => {
              throw error;
            },
          });
          expect(t("text", values), path).not.toMatch(/[{}]/);
        }
      }
    }
  });
});
