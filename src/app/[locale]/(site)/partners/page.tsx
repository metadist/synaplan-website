import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { IdCardGrid, PageHero } from "@/components/mission/sub-page";
import { Reveal, SectionHead } from "@/components/mission/primitives";
import { LINKS } from "@/lib/constants";
import { alternateLanguageUrls, canonicalUrl, OG_IMAGE } from "@/lib/seo";

/**
 * Unlisted partner preview. Reachable at /partners and /de/partners.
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
      locale: locale === "de" ? "de_DE" : "en_US",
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

  return (
    <>
      <PageHero eyebrow={t("eyebrow")} title={t("title")} lead={t("lead")} />
      <div className="mc-wrap -mt-4 pb-16">
        <div className="flex flex-wrap gap-3">
          <a href={partnerMail} className="mc-btn mc-btn--primary">
            [ {t("ctaPartner")} ]
          </a>
          <a href={projectMail} className="mc-btn">
            {t("ctaProject")}
          </a>
        </div>
        <p className="mc-label mt-6">{t("note")}</p>
      </div>

      <IdCardGrid num={t("earnNum")} title={t("earnTitle")} cards={t.raw("earn") as Card[]} columns={2} />
      <IdCardGrid
        num={t("examplesNum")}
        title={t("examplesTitle")}
        cards={t.raw("examples") as Card[]}
        light
      />
      <div className="mc-panel-light">
        <p className="mc-wrap pb-14 text-[1.0625rem] leading-relaxed">{t("examplesNote")}</p>
      </div>

      <IdCardGrid num={t("modelsNum")} title={t("modelsTitle")} cards={t.raw("models") as Card[]} />

      <section className="mc-section mc-panel-light">
        <div className="mc-wrap">
          <SectionHead num={t("sidesNum")} title={t("sidesTitle")} />
          <div className="grid gap-3 sm:grid-cols-2">
            <Reveal className="mc-card">
              <p className="mc-section-num">01</p>
              <p className="mt-3 text-base font-semibold">{t("youName")}</p>
              <p className="mt-2 text-[1.0625rem] leading-relaxed">{t("youText")}</p>
            </Reveal>
            <Reveal delay={80} className="mc-card">
              <p className="mc-section-num">02</p>
              <p className="mt-3 text-base font-semibold">{t("weName")}</p>
              <p className="mt-2 text-[1.0625rem] leading-relaxed">{t("weText")}</p>
            </Reveal>
          </div>
        </div>
      </section>

      <IdCardGrid num={t("stepsNum")} title={t("stepsTitle")} cards={t.raw("steps") as Card[]} />
      <IdCardGrid
        num={t("offerNum")}
        title={t("offerTitle")}
        cards={t.raw("offer") as Card[]}
        columns={2}
        light
      />

      <section className="mc-section">
        <div className="mc-wrap grid gap-10 lg:grid-cols-[0.7fr_1.3fr]">
          <SectionHead num={t("faqNum")} title={t("faqTitle")} />
          <div className="divide-y divide-[var(--mc-line)] border-y border-[var(--mc-line)]">
            {(t.raw("faq") as Qa[]).map((item, i) => (
              <details key={item.q} className="group py-4">
                <summary className="flex cursor-pointer list-none items-start gap-4 text-left [&::-webkit-details-marker]:hidden">
                  <span className="mc-section-num mt-1.5 shrink-0">Q-{String(i + 1).padStart(2, "0")}</span>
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
          <ul className="mt-8 grid gap-3">
            {(t.raw("practice") as string[]).map((topic) => (
              <li key={topic} className="mc-card mc-card-tight text-[1.0625rem] leading-relaxed">
                {topic}
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="mc-section mc-inverse relative overflow-hidden">
        <div className="mc-grid" aria-hidden />
        <div className="mc-wrap relative">
          <div className="mc-card mc-frame p-8 sm:p-12">
            <h2 className="mc-display max-w-3xl">{t("closeTitle")}</h2>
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
