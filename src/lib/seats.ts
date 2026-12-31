/**
 * The seats sold on the hosted platform.
 *
 * This is the one file of the website that holds a price. The pricing page,
 * the page metadata, and the structured data read their amounts from here.
 * The words around the amounts live in the message files, which carry
 * placeholders such as `{fromPrice}` and are filled by `priceValues()` and
 * `seatValues()`.
 */

import { appUrl } from "@/lib/app-link";

export const SEAT_CODES = ["EDU", "CORE", "PRO"] as const;

export type SeatCode = (typeof SEAT_CODES)[number];

export type Seat = {
  code: SeatCode;
  /** Price of the seat for one month, in euros, VAT included. */
  monthlyPrice: number;
  /** Model usage that is part of the seat in each billing month, in euros. */
  includedUsage: number;
  /** Amount of one reload unless the person picks another, in euros of usage. */
  defaultReload: number;
};

export const SEATS: readonly Seat[] = [
  { code: "EDU", monthlyPrice: 10, includedUsage: 3, defaultReload: 10 },
  { code: "CORE", monthlyPrice: 30, includedUsage: 10, defaultReload: 30 },
  { code: "PRO", monthlyPrice: 50, includedUsage: 20, defaultReload: 50 },
];

/** The seat that the pricing page marks as recommended. */
export const RECOMMENDED_SEAT: SeatCode = "CORE";

/** What is added to the list price of a model, in percent. */
export const USAGE_MARKUP_PERCENT = 2.5;

/**
 * Which reload sentence the site shows.
 *
 * `false`: "you reload it with one click" (`pricingPage.reloadOneClick`).
 * `true`: "your budget reloads itself" (`pricingPage.reloadAuto`).
 *
 * Set it to `true` on the day the platform reloads a budget by itself.
 */
export const AUTO_RELOAD_LIVE = false;

export type ReloadSentenceKey = "reloadAuto" | "reloadOneClick";

/** The message key of the reload sentence that is true today. */
export function reloadSentenceKey(autoReloadLive: boolean = AUTO_RELOAD_LIVE): ReloadSentenceKey {
  return autoReloadLive ? "reloadAuto" : "reloadOneClick";
}

/**
 * Whether the English pages show the seats in US dollars.
 *
 * A seat costs the same number in dollars as in euros, as model usage counts
 * one dollar as one euro. Set it to `true` on the day Stripe Checkout bills
 * visitors in the US in dollars (a USD option on each seat price) and the app
 * reloads a dollar seat in dollars. Until then every page shows euros, which
 * is what Checkout charges.
 */
export const USD_CHECKOUT_LIVE = false;

export type SeatCurrency = "EUR" | "USD";

function isEnglish(locale: string): boolean {
  return locale.startsWith("en");
}

/** English pages read dollars once Checkout bills them; every other language always reads euros. */
export function seatCurrency(locale: string, usdLive: boolean = USD_CHECKOUT_LIVE): SeatCurrency {
  return usdLive && isEnglish(locale) ? "USD" : "EUR";
}

/** The start page of the hosted app with that seat chosen, in the language of the page. */
export function seatUrl(code: SeatCode, locale: string): string {
  return appUrl(locale, "start", { plan: code });
}

/** The price of the cheapest seat, for every "from" text. */
export function lowestSeatPrice(): number {
  return Math.min(...SEATS.map((seat) => seat.monthlyPrice));
}

/** A space that keeps a number and its unit on one line. */
const NO_BREAK_SPACE = "\u00a0";

/**
 * An amount in euros the way the language writes it: "€10" in English and
 * "10 €" in every other language of the site. Written by hand so that the server and the browser
 * always agree on the same characters.
 */
export function formatEuro(amount: number, locale: string): string {
  const digits = Number.isInteger(amount) ? String(amount) : amount.toFixed(2);
  return isEnglish(locale) ? `€${digits}` : `${digits.replace(".", ",")}${NO_BREAK_SPACE}€`;
}

/** An amount in the seat currency of the page: "$30", "€30" or "30 €". */
export function formatSeatAmount(
  amount: number,
  locale: string,
  currency: SeatCurrency = seatCurrency(locale),
): string {
  if (currency === "EUR") return formatEuro(amount, locale);
  return `$${Number.isInteger(amount) ? String(amount) : amount.toFixed(2)}`;
}

/** A percentage the way the language writes it: "2.5%", "2,5 %" and, in Turkish, "%2,5". */
export function formatPercent(value: number, locale: string): string {
  if (isEnglish(locale)) return `${value}%`;
  const digits = String(value).replace(".", ",");
  return locale === "tr" ? `%${digits}` : `${digits}${NO_BREAK_SPACE}%`;
}

/** "EDU €10, CORE €30, PRO €50": one amount of every seat, in seat order. */
function perSeat(amountOf: (seat: Seat) => number, locale: string, currency: SeatCurrency): string {
  return SEATS.map((seat) => `${seat.code} ${formatSeatAmount(amountOf(seat), locale, currency)}`).join(", ");
}

/**
 * The values of the price placeholders that are the same on every page. In
 * euros unless a page passes the currency it sells in ({@link seatCurrency}).
 */
export function priceValues(locale: string, currency: SeatCurrency = "EUR") {
  return {
    fromPrice: formatSeatAmount(lowestSeatPrice(), locale, currency),
    seatPrices: perSeat((seat) => seat.monthlyPrice, locale, currency),
    seatIncluded: perSeat((seat) => seat.includedUsage, locale, currency),
    seatReloads: perSeat((seat) => seat.defaultReload, locale, currency),
    markup: formatPercent(USAGE_MARKUP_PERCENT, locale),
  };
}

/** The values of the placeholders of one seat card, in euros unless a currency is given. */
export function seatValues(seat: Seat, locale: string, currency: SeatCurrency = "EUR") {
  return {
    seat: seat.code,
    price: formatSeatAmount(seat.monthlyPrice, locale, currency),
    included: formatSeatAmount(seat.includedUsage, locale, currency),
    reload: formatSeatAmount(seat.defaultReload, locale, currency),
  };
}

/**
 * Fills the price placeholders of a text that a page reads as raw data, where
 * the translator does not fill them.
 */
export function fillPrices(text: string, locale: string): string {
  const values: Record<string, string> = priceValues(locale);
  return text.replace(/\{(\w+)\}/g, (placeholder, name: string) => values[name] ?? placeholder);
}
