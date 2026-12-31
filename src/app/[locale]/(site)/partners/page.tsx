import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { PartnerSwitch, StepRail } from "@/components/mission/partner-offer";
import { Lamp, SectionHead } from "@/components/mission/primitives";
import { LINKS } from "@/lib/constants";
import { localeInfo } from "@/i18n/locales";
import { alternateLanguageUrls, canonicalUrl, OG_IMAGE } from "@/lib/seo";

/**
 * Unlisted partner preview. Reachable at /partners in every language.
 * Omitted from navigation, the sitemap, and the search index until the
 * programme is ready to announce.
 */
const PATH = "/partners";

type Card = { id: string; name: string; text: string };
type Qa = { q: string; a: string };

function mailLink(subject: string, body: string): string {
  return `${LINKS.contact}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "mission.pages.partnerOffer" });
  const title = t("metaTitle");
  const description = t("metaDescription");
  return {
    title: { absolute: title },
    description,
    robots: { index: false, follow: false },
    alternates: {
      canonical: canonicalUrl(locale, PATH),
      languages: alternateLanguageUrls(PATH),
    },
    openGraph: {
      title,
      description,
      url: canonicalUrl(locale, PATH),
      type: "website",
      siteName: "Synaplan",
      locale: localeInfo(locale).og,
      images: [OG_IMAGE],
    },
    twitter: { card: "summary_large_image", title, description, images: [OG_IMAGE.url] },
  };
}

export default async function PartnerOfferPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: "mission.pages.partnerOffer" });
  const body = t("mailBody");
  const partnerMail = mailLink(t("mailPartnerSubject"), body);
  const projectMail = mailLink(t("mailProjectSubject"), body);
  const questionMail = mailLink(t("mailQuestionSubject"), body);
  const distributorMail = mailLink(t("mailDistributorSubject"), body);
  const examples = t.raw("examples") as Card[];
  const models = t.raw("models") as Card[];
  const steps = t.raw("steps") as Card[];
  const offer = t.raw("offer") as Card[];
  const earn = t.raw("earn") as Card[];
  const ways = t.raw("ways") as Card[];
  const prices = t.raw("prices") as Card[];
  const members = t.raw("members") as Card[];
  const practice = t.raw("practice") as string[];
  const proofs = t.raw("proofs") as { name: string; text: string }[];
  const faq = t.raw("faq") as Qa[];

  return (
    <>
      <section className="relative overflow-hidden pt-12 pb-10 sm:pt-16 lg:pt-20">
        <div className="mc-grid" aria-hidden />
        <div className="mc-wrap relative grid items-center gap-10 lg:grid-cols-[1.05fr_0.95fr]">
          <div>
            <p className="mc-label flex items-center gap-2">
              <Lamp tone="green" pulse />
              {t("eyebrow")}
            </p>
            <h1 className="mc-display mt-5 max-w-3xl">{t("title")}</h1>
            <p className="mt-5 max-w-2xl text-2xl font-semibold tracking-tight sm:text-3xl">{t("manifesto")}</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <a href={partnerMail} className="mc-btn mc-btn--primary">
                [ {t("ctaPartner")} ]
              </a>
              <a href={projectMail} className="mc-btn">
                {t("ctaProject")}
              </a>
            </div>
            <p className="mc-lead mt-6 max-w-2xl">{t("lead")}</p>
          </div>
          <div className="grid gap-3">
            {earn.map((item) => (
              <article key={item.id} className="mc-card mc-frame flex flex-wrap items-end justify-between gap-4 p-5 sm:p-6">
                <div className="min-w-0 flex-1 basis-40">
                  <p className="mc-section-num">{item.id}</p>
                  <p className="mt-2 max-w-xs text-[1.0625rem] leading-relaxed">{item.text}</p>
                </div>
                <p className="text-4xl font-semibold tracking-tight whitespace-nowrap sm:text-5xl">{item.name}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="mc-section mc-inverse relative overflow-hidden">
        <div className="mc-grid" aria-hidden />
        <div className="mc-wrap relative">
          <ul className="grid md:grid-cols-3">
            {proofs.map((item) => (
              <li key={item.name} className="border-[var(--mc-line)] py-2 md:border-l md:px-8 md:first:border-l-0 md:first:pl-0">
                <p className="mc-label">{item.name}</p>
                <p className="mt-3 text-2xl font-semibold tracking-tight sm:text-3xl">{item.text}</p>
              </li>
            ))}
          </ul>
          <p className="mc-label mt-8">{t("note")}</p>
        </div>
      </section>

      <section className="mc-section">
        <div className="mc-wrap">
          <SectionHead num={t("waysNum")} title={t("waysTitle")} />
          <div className="grid gap-3 lg:grid-cols-2">
            {ways.map((item) => (
              <article key={item.id} className="mc-card mc-frame p-7 sm:p-10">
                <p className="mc-section-num">{item.id}</p>
                <h2 className="mt-3 text-3xl font-semibold tracking-tight">{item.name}</h2>
                <p className="mt-4 max-w-xl text-[1.0625rem] leading-relaxed">{item.text}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="mc-section mc-panel-light">
        <div className="mc-wrap">
          <SectionHead num={t("priceNum")} title={t("priceTitle")} />
          <div className="grid gap-3 md:grid-cols-3">
            {prices.map((item) => (
              <article key={item.id} className="mc-card h-full p-7">
                <p className="mc-section-num">{item.id}</p>
                <h2 className="mt-3 text-4xl font-semibold tracking-tight">{item.name}</h2>
                <p className="mt-3 text-[1.0625rem] leading-relaxed">{item.text}</p>
              </article>
            ))}
          </div>
          <div className="mt-8 flex flex-col gap-4 border-t border-[var(--mc-line-on-cream)] pt-6 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-2xl font-semibold tracking-tight">{t("distributorTitle")}</h2>
              <p className="mt-2 max-w-2xl text-[1.0625rem] leading-relaxed">{t("distributorText")}</p>
            </div>
            <a href={distributorMail} className="mc-btn shrink-0">
              {t("distributorCta")}
            </a>
          </div>
        </div>
      </section>

      <section className="mc-section">
        <div className="mc-wrap">
          <SectionHead num={t("memberNum")} title={t("memberTitle")} />
          <div className="grid gap-3 lg:grid-cols-3">
            {members.map((item) => (
              <article key={item.id} className="mc-card h-full p-7">
                <p className="mc-section-num">{item.id}</p>
                <h2 className="mt-3 text-2xl font-semibold tracking-tight">{item.name}</h2>
                <p className="mt-3 text-[1.0625rem] leading-relaxed">{item.text}</p>
              </article>
            ))}
          </div>
          <p className="mt-8 max-w-3xl text-[1.0625rem] leading-relaxed">{t("extras")}</p>
        </div>
      </section>

      <section className="mc-section">
        <div className="mc-wrap">
          <SectionHead num={t("examplesNum")} title={t("examplesTitle")} />
          <p className="mb-6 max-w-2xl text-[1.0625rem] leading-relaxed">{t("examplesNote")}</p>
          <PartnerSwitch cards={examples} label={t("examplesTitle")} sketch />
        </div>
      </section>

      <section className="mc-section">
        <div className="mc-wrap">
          <SectionHead num={t("modelsNum")} title={t("modelsTitle")} />
          <PartnerSwitch cards={models} label={t("modelsTitle")} />
        </div>
      </section>

      <section className="mc-section mc-panel-light">
        <div className="mc-wrap">
          <SectionHead num={t("sidesNum")} title={t("sidesTitle")} />
          <div className="grid items-stretch gap-4 lg:grid-cols-[1fr_auto_1fr]">
            <article className="mc-card p-7">
              <p className="mc-section-num">01</p>
              <h2 className="mt-3 text-2xl font-semibold tracking-tight">{t("youName")}</h2>
              <p className="mt-3 text-[1.0625rem] leading-relaxed">{t("youText")}</p>
            </article>
            <div className="flex items-center justify-center gap-3 lg:flex-col" aria-hidden>
              <Lamp tone="green" pulse />
              <span className="h-px w-16 bg-[var(--mc-line-strong)] lg:h-16 lg:w-px" />
              <Lamp tone="blue" pulse />
            </div>
            <article className="mc-card p-7">
              <p className="mc-section-num">02</p>
              <h2 className="mt-3 text-2xl font-semibold tracking-tight">{t("weName")}</h2>
              <p className="mt-3 text-[1.0625rem] leading-relaxed">{t("weText")}</p>
            </article>
          </div>
        </div>
      </section>

      <section className="mc-section">
        <div className="mc-wrap">
          <SectionHead num={t("stepsNum")} title={t("stepsTitle")} />
          <StepRail steps={steps} />
        </div>
      </section>

      <section className="mc-section mc-panel-light">
        <div className="mc-wrap">
          <SectionHead num={t("offerNum")} title={t("offerTitle")} />
          <ol className="grid gap-3 md:grid-cols-2 xl:grid-cols-4">
            {offer.map((item) => (
              <li key={item.id} className="mc-card h-full">
                <p className="mc-display text-4xl text-[var(--mc-blue)]">{item.id}</p>
                <h3 className="mt-3 text-xl font-semibold tracking-tight">{item.name}</h3>
                <p className="mt-2 text-[1.0625rem] leading-relaxed">{item.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="mc-section">
        <div className="mc-wrap grid gap-8 lg:grid-cols-[0.7fr_1.3fr]">
          <SectionHead num={t("faqNum")} title={t("faqTitle")} />
          <div className="divide-y divide-[var(--mc-line)] border-y border-[var(--mc-line)]">
            {faq.map((item, index) => (
              <details key={item.q} className="group py-4" open={index === 0}>
                <summary className="flex cursor-pointer list-none items-start gap-4 text-left [&::-webkit-details-marker]:hidden">
                  <span className="mc-section-num mt-1.5 shrink-0">Q-{String(index + 1).padStart(2, "0")}</span>
                  <span className="flex-1 text-[1.125rem] font-semibold leading-snug">{item.q}</span>
                  <span aria-hidden className="mc-mono mt-1 transition-transform group-open:rotate-45">
                    +
                  </span>
                </summary>
                <p className="mt-3 pl-[3.2rem] text-[1.0625rem] leading-relaxed">{item.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <section className="mc-section mc-panel-light">
        <div className="mc-wrap">
          <SectionHead num={t("practiceNum")} title={t("practiceTitle")} />
          <p className="mc-lead max-w-2xl">{t("practiceLead")}</p>
          <div className="mt-8 grid gap-3 lg:grid-cols-2">
            {practice.map((topic, index) => (
              <article key={topic} className={index === 0 ? "mc-card p-7 lg:col-span-2" : "mc-card"}>
                <p className="mc-section-num">{String(index + 1).padStart(2, "0")}</p>
                <h3 className={index === 0 ? "mt-3 max-w-3xl text-3xl font-semibold tracking-tight" : "mt-3 text-lg font-semibold tracking-tight"}>
                  {topic}
                </h3>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="mc-section mc-inverse relative overflow-hidden">
        <div className="mc-grid" aria-hidden />
        <div className="mc-wrap relative">
          <div className="mc-card mc-frame p-8 sm:p-12">
            <p className="mc-label flex items-center gap-2">
              <Lamp tone="green" blink />
              {t("eyebrow")}
            </p>
            <h2 className="mc-display mt-4 max-w-3xl">{t("closeTitle")}</h2>
            <p className="mc-lead mt-4 max-w-2xl">{t("closeText")}</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <a href={partnerMail} className="mc-btn mc-btn--primary">
                [ {t("ctaPartner")} ]
              </a>
              <a href={projectMail} className="mc-btn">
                {t("ctaProject")}
              </a>
              <a href={questionMail} className="mc-btn">
                {t("closeQuestion")}
              </a>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
