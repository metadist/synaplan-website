/**
 * The affiliate program as Dub runs it (partners.dub.co/synaplan).
 *
 * This file holds every number of the program. The words of `/affiliates`
 * carry placeholders that `affiliateValues()` fills, so a change of the
 * reward in Dub is one edit here.
 */

import { formatEuro, formatPercent, priceValues, seatCurrency, SEATS, type SeatCode } from "@/lib/seats";

/**
 * Share of each net seat payment, in percent. Dub: "Earn 30% per sale for
 * the customer's lifetime": every payment counts, for as long as the customer
 * pays, with no end date.
 */
export const COMMISSION_PERCENT = 30;

/** Payments in one year of a monthly seat, for the yearly figure of the example. */
const MONTHS_PER_YEAR = 12;

/** Days a commission is held before payout, so refunds and chargebacks can settle. */
export const HOLD_DAYS = 30;

/** Days a sign-up still counts when the visitor allowed the cookie on synaplan.com. */
export const COOKIE_DAYS = 90;

/** The worked example: one customer in Germany, where the seat price includes 19% VAT. */
export const EXAMPLE_SEAT: SeatCode = "CORE";
export const EXAMPLE_VAT_PERCENT = 19;

export const AFFILIATE_LINKS = {
  program: "https://partners.dub.co/synaplan",
  apply: "https://partners.dub.co/synaplan/apply",
  dub: "https://dub.co",
  desktop: "https://github.com/metadist/synaplan-desktop",
  desktopBuild: "https://github.com/metadist/synaplan-desktop/blob/main/docs/DEVELOPMENT.md",
} as const;

/** The Dub wordmark, unchanged from dub.co/brand. */
export const DUB_WORDMARK = { src: "/partners/dub-wordmark.svg", width: 46, height: 24 } as const;

export type CommissionExample = {
  /** What the customer pays for the seat each month, VAT included, in euros. */
  gross: number;
  /** The same payment without VAT, in euros: what the commission is taken from. */
  net: number;
  /** The commission on one month, in euros. */
  monthly: number;
  /** The commission on one year of payments, in euros. */
  yearly: number;
};

/** What one customer on a seat earns a partner, each amount rounded to the cent. */
export function commissionExample(
  code: SeatCode = EXAMPLE_SEAT,
  vatPercent: number = EXAMPLE_VAT_PERCENT,
): CommissionExample {
  const seat = SEATS.find((entry) => entry.code === code);
  if (!seat) throw new Error(`Unknown seat ${code}`);
  const netCents = Math.round((seat.monthlyPrice * 100 * 100) / (100 + vatPercent));
  const monthlyCents = Math.round((netCents * COMMISSION_PERCENT) / 100);
  return {
    gross: seat.monthlyPrice,
    net: netCents / 100,
    monthly: monthlyCents / 100,
    yearly: (monthlyCents * MONTHS_PER_YEAR) / 100,
  };
}

/** The values of every placeholder in the affiliate copy. */
export function affiliateValues(locale: string) {
  const example = commissionExample();
  return {
    percent: formatPercent(COMMISSION_PERCENT, locale),
    holdDays: String(HOLD_DAYS),
    cookieDays: String(COOKIE_DAYS),
    seat: EXAMPLE_SEAT,
    vat: formatPercent(EXAMPLE_VAT_PERCENT, locale),
    gross: formatEuro(example.gross, locale),
    net: formatEuro(example.net, locale),
    monthly: formatEuro(example.monthly, locale),
    yearly: formatEuro(example.yearly, locale),
    fromPrice: priceValues(locale, seatCurrency(locale)).fromPrice,
  };
}
