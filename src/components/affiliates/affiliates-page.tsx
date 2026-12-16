import { MissionCta, PageHero } from "@/components/mission/sub-page";
import { Lamp, Reveal, SectionHead } from "@/components/mission/primitives";
import { AFFILIATE_LINKS, affiliateValues } from "@/lib/affiliate";
import { affiliatesTranslator } from "@/lib/affiliates-copy";
import { LINKS, storeLinksFor, storeUrlWithCampaign } from "@/lib/constants";
import { CommissionExample } from "./commission-example";
import { PartnerKitSection } from "./partner-kit-section";

type Card = { title: string; text: string };

/** Fills the placeholders of copy read with `t.raw()`, which next-intl leaves as written. */
function fill(text: string, values: Record<string, string>): string {
  return text.replace(/\{(\w+)\}/g, (match, name: string) => values[name] ?? match);
}

function CardGrid({ cards, columns, values }: { cards: Card[]; columns: string; values: Record<string, string> }) {
  return (
    <ul className={`mt-8 grid gap-3 ${columns}`}>
      {cards.map((card, i) => (
        <Reveal key={card.title} as="li" delay={(i % 4) * 60} className="mc-card h-full">
          <p className="mc-section-num">{String(i + 1).padStart(2, "0")}</p>
          <p className="mt-2 text-lg font-semibold">{card.title}</p>
          <p className="mt-2 text-[1.0625rem] leading-relaxed">{fill(card.text, values)}</p>
        </Reveal>
      ))}
    </ul>
  );
}

const external = { target: "_blank", rel: "noopener noreferrer" } as const;

/**
 * The pitch for the affiliate program on Dub: the commission first, then how
 * it works, the plain terms, the product, the partner kit and the desktop
 * app a partner can brand.
 */
export function AffiliatesPage({ locale }: { locale: string }) {
  const t = affiliatesTranslator(locale);
  const values = affiliateValues(locale);
  const stores = storeLinksFor(locale);
  const counts = t.raw("terms.countsItems") as string[];
  const notCounted = t.raw("terms.notCountedItems") as string[];

  return (
    <>
      <PageHero
        eyebrow={t("hero.eyebrow")}
        title={t("hero.title", values)}
        lead={t("hero.lead", values)}
        actions={
          <>
            <a href={AFFILIATE_LINKS.apply} {...external} className="mc-btn mc-btn--primary">
              [ {t("hero.apply")} ]
            </a>
            <a href="#terms" className="mc-btn">
              {t("hero.terms")} ↓
            </a>
          </>
        }
        aside={<CommissionExample t={t} values={values} />}
      />

      <section className="mc-section mc-panel-light">
        <div className="mc-wrap">
          <SectionHead num="01" title={t("steps.title")} />
          <h2 className="mc-display max-w-3xl">{t("steps.heading")}</h2>
          <CardGrid
            cards={t.raw("steps.items") as Card[]}
            columns="sm:grid-cols-2 lg:grid-cols-4"
            values={values}
          />
        </div>
      </section>

      <section id="terms" className="mc-section scroll-mt-16">
        <div className="mc-wrap">
          <SectionHead num="02" title={t("terms.title")} />
          <h2 className="mc-display max-w-3xl">{t("terms.heading")}</h2>
          <p className="mc-lead mt-5 max-w-2xl">{t("terms.lead")}</p>
          <div className="mt-8 grid gap-3 md:grid-cols-2">
            <div className="mc-card">
              <h3 className="mc-label flex items-center gap-2">
                <Lamp tone="green" />
                {t("terms.counts")}
              </h3>
              <ul className="mt-4 space-y-3 text-[1.0625rem] leading-relaxed">
                {counts.map((item) => (
                  <li key={item}>{fill(item, values)}</li>
                ))}
              </ul>
            </div>
            <div className="mc-card">
              <h3 className="mc-label flex items-center gap-2">
                <Lamp tone="red" />
                {t("terms.notCounted")}
              </h3>
              <ul className="mt-4 space-y-3 text-[1.0625rem] leading-relaxed">
                {notCounted.map((item) => (
                  <li key={item}>{fill(item, values)}</li>
                ))}
              </ul>
            </div>
          </div>
          <p className="mt-6">
            <a href={AFFILIATE_LINKS.program} {...external} className="mc-link">
              {t("terms.rules")} ↗
            </a>
          </p>
        </div>
      </section>

      <section className="mc-section mc-panel-light">
        <div className="mc-wrap">
          <SectionHead num="03" title={t("product.title")} />
          <h2 className="mc-display max-w-3xl">{t("product.heading")}</h2>
          <p className="mc-lead mt-5 max-w-2xl">{t("product.lead", values)}</p>
          <CardGrid cards={t.raw("product.items") as Card[]} columns="md:grid-cols-3" values={values} />
          <p className="mt-6 flex flex-wrap gap-3 [&_.mc-btn]:text-center [&_.mc-btn]:whitespace-normal">
            <a href={LINKS.github} {...external} className="mc-btn">
              {t("product.source")}&nbsp;↗
            </a>
            <a href={storeUrlWithCampaign(stores.appStore, "affiliates")} {...external} className="mc-btn">
              {t("product.appStore")}&nbsp;↗
            </a>
            <a href={storeUrlWithCampaign(stores.playStore, "affiliates")} {...external} className="mc-btn">
              {t("product.playStore")}&nbsp;↗
            </a>
          </p>
        </div>
      </section>

      <PartnerKitSection num="04" locale={locale} t={t} />

      <section className="mc-section mc-panel-light">
        <div className="mc-wrap">
          <SectionHead num="05" title={t("desktop.title")} />
          <h2 className="mc-display max-w-3xl">{t("desktop.heading")}</h2>
          <p className="mc-lead mt-5 max-w-2xl">{t("desktop.lead")}</p>
          <CardGrid cards={t.raw("desktop.items") as Card[]} columns="md:grid-cols-3" values={values} />
          <p className="mc-card mc-card-tight mt-6 flex max-w-3xl items-start gap-3 text-[1.0625rem] leading-relaxed">
            <Lamp tone="amber" className="mt-2 shrink-0" />
            <span>{t("desktop.honest")}</span>
          </p>
          <p className="mt-6 flex flex-wrap gap-3 [&_.mc-btn]:text-center [&_.mc-btn]:whitespace-normal">
            <a href={AFFILIATE_LINKS.desktop} {...external} className="mc-btn">
              {t("desktop.repo")}&nbsp;↗
            </a>
            <a href={AFFILIATE_LINKS.desktopBuild} {...external} className="mc-btn">
              {t("desktop.build")}&nbsp;↗
            </a>
          </p>
        </div>
      </section>

      <MissionCta
        title={t("cta.title")}
        text={t("cta.text")}
        primary={{ label: t("cta.apply"), href: AFFILIATE_LINKS.apply, external: true }}
        secondary={{ label: t("cta.program"), href: AFFILIATE_LINKS.program, external: true }}
      />
    </>
  );
}
