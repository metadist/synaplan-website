"use client";

import { useTranslations, useLocale } from "next-intl";
import { Link } from "@/i18n/navigation";
import { motion } from "framer-motion";
import { buttonVariants } from "@/components/ui/button";
import { LINKS } from "@/lib/constants";
import {
  RECOMMENDED_SEAT,
  SEATS,
  priceValues,
  reloadSentenceKey,
  seatUrl,
  seatValues,
  type Seat,
} from "@/lib/seats";
import { GithubIcon } from "@/components/icons";
import { cn } from "@/lib/utils";
import {
  ArrowDown,
  ArrowRight,
  Building2,
  Check,
  ChevronRight,
  Globe,
  Sparkles,
} from "lucide-react";

// ─── Animation preset ───────────────────────────────────────────────────────
const fadeUp = {
  initial: { opacity: 0, y: 18 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: "-40px" },
  transition: { duration: 0.45 },
};

// ─── Checkmark list item ─────────────────────────────────────────────────────
function Feature({ text, light = false }: { text: string; light?: boolean }) {
  return (
    <li className="flex items-start gap-2.5">
      <span
        className={cn(
          "mt-0.5 flex size-4.5 shrink-0 items-center justify-center rounded-full",
          light
            ? "bg-white/20 text-white"
            : "bg-brand-100 text-brand-700",
        )}
      >
        <Check className="size-2.5" strokeWidth={3} />
      </span>
      <span className={cn("text-sm leading-snug", light ? "text-white/85" : "text-muted-foreground")}>
        {text}
      </span>
    </li>
  );
}

// ─── Seat card ───────────────────────────────────────────────────────────────
/** One seat: who it is for, its price, what it includes, and its start link. */
function SeatCard({ seat }: { seat: Seat }) {
  const t = useTranslations("pricingPage");
  const locale = useLocale();
  const values = seatValues(seat, locale);
  const recommended = seat.code === RECOMMENDED_SEAT;
  const features = [
    t("seats.included", values),
    t(`seats.${seat.code}.models`),
    t("seats.reload", values),
    t("seats.apiKeys"),
  ];

  return (
    <div
      data-seat={seat.code}
      className={cn(
        "relative flex flex-col rounded-2xl border p-6 transition-shadow duration-200",
        recommended
          ? "border-brand-400 bg-[var(--mc-ink-3)] shadow-lg ring-1 ring-brand-400"
          : "border-[var(--mc-line-strong)] bg-[var(--mc-ink-3)] hover:shadow-md",
      )}
    >
      {recommended && (
        <span className="absolute -top-3 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-brand-600 px-3 py-0.5 text-[11px] font-bold uppercase tracking-widest text-white shadow-sm">
          {t("recommended")}
        </span>
      )}

      <div className="mb-4">
        <h3 className="text-base font-bold text-foreground">{seat.code}</h3>
        <p className="mt-0.5 text-xs text-muted-foreground">{t(`seats.${seat.code}.audience`)}</p>
      </div>

      <div className="mb-5">
        <div className="flex items-baseline gap-1">
          <span className="text-3xl font-bold tracking-tight text-foreground">{values.price}</span>
          <span className="text-sm text-muted-foreground">{t("seats.perMonth")}</span>
        </div>
        <p className="mt-1 text-xs text-muted-foreground">{t("seats.vatIncluded")}</p>
      </div>

      <ul className="mb-6 flex flex-col gap-2.5 flex-1">
        {features.map((f) => (
          <Feature key={f} text={f} />
        ))}
      </ul>

      <a
        href={seatUrl(seat.code, locale)}
        target="_blank"
        rel="noopener noreferrer"
        className={cn(
          buttonVariants({ size: "sm" }),
          recommended
            ? "btn-figma-primary border-0 text-white shadow-none hover:opacity-95"
            : "bg-soft-accent text-brand-700 hover:bg-soft-accent-hover border-0 shadow-none",
          "w-full justify-center rounded-xl text-sm font-semibold",
        )}
      >
        {t("seats.cta", values)}
      </a>
    </div>
  );
}

// ─── Main component ──────────────────────────────────────────────────────────
export function PricingPage() {
  const t = useTranslations("pricingPage");
  const locale = useLocale();

  const openSourceFeatures = [
    t("pathOpenSourceF1"),
    t("pathOpenSourceF2"),
    t("pathOpenSourceF3"),
    t("pathOpenSourceF4"),
    t("pathOpenSourceF5"),
  ];

  const platformFeatures = [
    t("pathPlatformF1"),
    t("pathPlatformF2"),
    t("pathPlatformF3"),
    t("pathPlatformF4"),
  ];

  const enterpriseFeatures = [
    t("pathEnterpriseF1"),
    t("pathEnterpriseF2"),
    t("pathEnterpriseF3"),
    t("pathEnterpriseF4"),
    t("pathEnterpriseF5"),
  ];

  const prices = priceValues(locale);
  const reloadSentence = t(reloadSentenceKey());

  const faqs = [
    { q: t("faqUsageQ"), a: t("faqUsageA", prices) },
    { q: t("faqReloadQ"), a: `${reloadSentence} ${t("faqReloadDefault", prices)}` },
    { q: t("faq2Q"), a: t("faq2A") },
    { q: t("faqEduQ"), a: t("faqEduA") },
    { q: t("faq1Q"), a: t("faq1A") },
    { q: t("faq3Q"), a: t("faq3A") },
    { q: t("faq4Q"), a: t("faq4A") },
    { q: t("faq5Q"), a: t("faq5A") },
  ];

  return (
    <div className="min-h-screen bg-page-tint">
      {/* ── Hero ─────────────────────────────────────────────────────────── */}
      <div className="border-b border-[rgb(196_197_215/0.2)] bg-gradient-to-b from-background to-soft-accent/30">
        <div className="container-narrow section-padding py-14 md:py-20">
          <nav className="mb-6 flex items-center gap-2 text-sm text-muted-foreground">
            <Link href="/" className="hover:text-foreground transition-colors">
              {t("breadcrumbHome")}
            </Link>
            <ChevronRight className="size-3.5 opacity-40" />
            <span className="font-medium text-foreground">{t("breadcrumbPricing")}</span>
          </nav>
          <div className="flex items-center gap-2 mb-4">
            <Sparkles className="size-4 text-brand-700" />
            <span className="text-xs font-semibold uppercase tracking-widest text-brand-700">
              {t("heroEyebrow")}
            </span>
          </div>
          <h1 className="text-3xl font-bold tracking-tight text-foreground md:text-5xl">
            {t("heroTitle")}
          </h1>
          <p className="mt-4 max-w-2xl text-base text-muted-foreground leading-relaxed md:text-lg">
            {t("heroSubtitle")}
          </p>
        </div>
      </div>

      <div className="container-wide section-padding py-14 md:py-20 space-y-20">

        {/* ── Three deployment paths ──────────────────────────────────────── */}
        <motion.div {...fadeUp} className="grid gap-5 lg:grid-cols-3">

          {/* Open Source */}
          <div className="flex flex-col rounded-2xl border border-[var(--mc-line-strong)] bg-[var(--mc-ink-3)] p-7">
            <div className="mb-5 flex size-10 items-center justify-center rounded-xl bg-soft-accent">
              <GithubIcon className="size-5 text-foreground" />
            </div>
            <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground mb-1">
              {t("pathOpenSourceTagline")}
            </p>
            <h2 className="text-2xl font-bold text-foreground">{t("pathOpenSourceTitle")}</h2>
            <div className="my-4 flex items-baseline gap-1.5">
              <span className="text-4xl font-bold tracking-tight text-foreground">
                {t("pathOpenSourcePrice")}
              </span>
              <span className="text-sm text-muted-foreground">{t("pathOpenSourcePriceSub")}</span>
            </div>
            <p className="mb-5 text-sm text-muted-foreground leading-relaxed">
              {t("pathOpenSourceDesc")}
            </p>
            <ul className="mb-7 flex flex-col gap-2.5 flex-1">
              {openSourceFeatures.map((f) => (
                <Feature key={f} text={f} />
              ))}
            </ul>
            <a
              href={LINKS.github}
              target="_blank"
              rel="noopener noreferrer"
              className={cn(
                buttonVariants({ variant: "outline", size: "sm" }),
                "w-full justify-center gap-2 rounded-xl font-semibold",
              )}
            >
              <GithubIcon className="size-4" />
              {t("pathOpenSourceCta")}
            </a>
          </div>

          {/* Platform — featured */}
          <div className="relative flex flex-col rounded-2xl border-2 border-brand-500 bg-[var(--mc-ink-3)] p-7 shadow-xl ring-1 ring-brand-500/20">
            <div className="absolute -top-3.5 left-7 rounded-full bg-brand-600 px-3 py-1 text-[11px] font-bold uppercase tracking-widest text-white shadow">
              {t("popular")}
            </div>
            <div className="mb-5 flex size-10 items-center justify-center rounded-xl bg-brand-100">
              <Globe className="size-5 text-brand-700" />
            </div>
            <p className="text-xs font-semibold uppercase tracking-widest text-brand-600 mb-1">
              {t("pathPlatformTagline")}
            </p>
            <h2 className="text-2xl font-bold text-foreground">{t("pathPlatformTitle")}</h2>
            <div className="my-4 flex items-baseline gap-1.5">
              <span className="text-xs font-medium text-muted-foreground">{t("pathPlatformFrom")}</span>
              <span className="text-4xl font-bold tracking-tight text-foreground">
                {prices.fromPrice}
              </span>
              <span className="text-sm text-muted-foreground">{t("pathPlatformPriceSub")}</span>
            </div>
            <p className="mb-5 text-sm text-muted-foreground leading-relaxed">
              {t("pathPlatformDesc")}
            </p>
            <ul className="mb-7 flex flex-col gap-2.5 flex-1">
              {platformFeatures.map((f) => (
                <Feature key={f} text={f} />
              ))}
            </ul>
            <a
              href="#platform-plans"
              className={cn(
                buttonVariants({ size: "sm" }),
                "btn-figma-primary w-full justify-center gap-1.5 rounded-xl border-0 text-white shadow-none hover:opacity-95 font-semibold",
              )}
            >
              {t("pathPlatformCta")}
              <ArrowDown className="size-3.5" />
            </a>
          </div>

          {/* Enterprise */}
          <div className="relative flex flex-col rounded-2xl bg-gradient-to-br from-[#001256] to-[#002c92] p-7 text-white overflow-hidden">
            {/* Subtle grid texture */}
            <div
              aria-hidden
              className="pointer-events-none absolute inset-0 opacity-10"
              style={{
                backgroundImage: `linear-gradient(rgba(255,255,255,0.15) 1px, transparent 1px),
                  linear-gradient(90deg, rgba(255,255,255,0.15) 1px, transparent 1px)`,
                backgroundSize: "32px 32px",
              }}
            />
            <div className="relative">
              <div className="mb-5 flex size-10 items-center justify-center rounded-xl bg-white/15">
                <Building2 className="size-5 text-white" />
              </div>
              <p className="text-xs font-semibold uppercase tracking-widest text-white/60 mb-1">
                {t("pathEnterpriseTagline")}
              </p>
              <h2 className="text-2xl font-bold text-white">{t("pathEnterpriseTitle")}</h2>
              <div className="my-4">
                <span className="text-xl font-bold text-white/90">
                  {t("pathEnterprisePrice")}
                </span>
              </div>
              <p className="mb-5 text-sm text-white/75 leading-relaxed">
                {t("pathEnterpriseDesc")}
              </p>
              <ul className="mb-7 flex flex-col gap-2.5 flex-1">
                {enterpriseFeatures.map((f) => (
                  <Feature key={f} text={f} light />
                ))}
              </ul>
              <a
                href={LINKS.contact}
                className="flex w-full items-center justify-center gap-1.5 rounded-xl bg-white px-4 py-2.5 text-sm font-semibold text-[#001256] transition-opacity hover:opacity-90"
              >
                {t("pathEnterpriseCta")}
                <ArrowRight className="size-3.5" />
              </a>
            </div>
          </div>
        </motion.div>

        {/* ── The three seats ─────────────────────────────────────────────── */}
        <motion.section id="platform-plans" className="scroll-mt-24" {...fadeUp}>
          <div className="mb-10 text-center">
            <h2 className="text-2xl font-bold tracking-tight text-foreground md:text-3xl">
              {t("platformSectionTitle")}
            </h2>
            <p className="mt-2 text-sm text-muted-foreground max-w-xl mx-auto">
              {t("platformSectionSub")}
            </p>
            <p className="mt-5 text-lg font-semibold text-foreground md:text-xl">
              {t("seatSentence", prices)}
            </p>
            <p className="mt-1.5 text-sm text-muted-foreground max-w-2xl mx-auto leading-relaxed">
              {t("markupSentence", prices)} {reloadSentence}
            </p>
          </div>
          <div className="grid gap-5 md:grid-cols-3">
            {SEATS.map((seat) => (
              <SeatCard key={seat.code} seat={seat} />
            ))}
          </div>
          <p className="mt-5 text-center text-sm text-muted-foreground">{t("vatNote")}</p>
          <p className="mt-2 text-center text-xs text-muted-foreground/60">
            {t("pageFootnote")}
          </p>
        </motion.section>

        {/* ── Included in every seat ─────────────────────────────────────── */}
        <motion.section {...fadeUp}>
          <div className="rounded-2xl border border-[rgb(196_197_215/0.35)] bg-white/80 p-8 md:p-10">
            <div className="mb-8 text-center">
              <h2 className="text-xl font-bold text-foreground md:text-2xl">
                {t("includedTitle")}
              </h2>
              <p className="mt-1.5 text-sm text-muted-foreground">{t("includedLead")}</p>
            </div>
            <div className="grid gap-x-8 gap-y-4 sm:grid-cols-2 lg:grid-cols-3">
              {(["included1","included2","included3","included4","included5","included6"] as const).map((key) => (
                <div key={key} className="flex items-start gap-3">
                  <span className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full bg-brand-100">
                    <Check className="size-3 text-brand-700" strokeWidth={3} />
                  </span>
                  <span className="text-sm text-foreground leading-snug">{t(key)}</span>
                </div>
              ))}
            </div>
          </div>
        </motion.section>

        {/* ── FAQ ─────────────────────────────────────────────────────────── */}
        <motion.section {...fadeUp}>
          <div className="mb-6 text-center">
            <h2 className="text-xl font-bold text-foreground md:text-2xl">{t("faqTitle")}</h2>
          </div>
          <div className="mx-auto max-w-2xl divide-y divide-[rgb(196_197_215/0.3)]">
            {faqs.map((faq) => (
              <FaqItem key={faq.q} q={faq.q} a={faq.a} />
            ))}
          </div>
        </motion.section>

      </div>
    </div>
  );
}

// ─── Simple inline FAQ accordion ─────────────────────────────────────────────
function FaqItem({ q, a }: { q: string; a: string }) {
  return (
    <details className="group py-4">
      <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-sm font-semibold text-foreground">
        {q}
        <span className="flex size-5 shrink-0 items-center justify-center rounded-full bg-soft-accent text-muted-foreground transition-transform group-open:rotate-45">
          <ArrowRight className="size-3 rotate-[-45deg] group-open:rotate-0 transition-transform" />
        </span>
      </summary>
      <p className="mt-2.5 text-sm text-muted-foreground leading-relaxed">{a}</p>
    </details>
  );
}
