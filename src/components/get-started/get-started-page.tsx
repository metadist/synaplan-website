import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { FeaturePanel, MissionCta, PageHero, type PanelItem } from "@/components/mission/sub-page";
import { Lamp, Reveal, SectionHead, Terminal } from "@/components/mission/primitives";
import { LINKS, storeLinksFor, storeUrlWithCampaign } from "@/lib/constants";
import { getStartedTranslator } from "@/lib/get-started-copy";
import {
  RECOMMENDED_SEAT,
  SEATS,
  priceValues,
  reloadSentenceKey,
  seatCurrency,
  seatUrl,
  seatValues,
  type Seat,
} from "@/lib/seats";
import { ApiSamples } from "./api-samples";

type Card = { title: string; text: string };
type CompareRow = { topic: string; other: string; us: string };
type MeterRow = { model: string; cost: string };
export type FaqItem = { q: string; a: string };

/**
 * The partner landing page: why switch, side by side, chat, API, seats,
 * trust, questions. Rendered on the server; its only script is the site's own.
 */
export async function GetStartedPage({ locale, faq }: { locale: string; faq: FaqItem[] }) {
  const t = getStartedTranslator(locale);
  const tp = await getTranslations({ locale, namespace: "pricingPage" });
  const currency = seatCurrency(locale);
  const prices = priceValues(locale, currency);
  const startSeat = { seat: RECOMMENDED_SEAT };
  const fill = (text: string) => text.replace(/\{markup\}/g, prices.markup);

  const meter = (t.raw("hero.meterRows") as MeterRow[]).map((row) => ({ ...row, cost: fill(row.cost) }));
  const width = Math.max(...meter.map((row) => row.model.length)) + 2;
  const why = (t.raw("why.cards") as Card[]).map((card) => ({ ...card, text: fill(card.text) }));
  const rows = (t.raw("compare.rows") as CompareRow[]).map((row) => ({ ...row, us: fill(row.us) }));
  const trust = t.raw("trust.items") as PanelItem[];
  const taxLabel = currency === "USD" ? t("plans.taxIncluded") : tp("seats.vatIncluded");
  const taxNote = currency === "USD" ? t("plans.taxNoteUsd") : tp("vatNote");
  const stores = storeLinksFor(locale);

  return (
    <>
      <PageHero
        eyebrow={t("hero.eyebrow")}
        title={t("hero.title")}
        lead={t("hero.lead", prices)}
        terms={t.raw("hero.chips") as string[]}
        actions={
          <>
            <a href={seatUrl(RECOMMENDED_SEAT)} className="mc-btn mc-btn--primary">
              [ {t("hero.primary", startSeat)} ]
            </a>
            <a href="#plans" className="mc-btn">
              {t("hero.secondary")} ↓
            </a>
          </>
        }
        aside={
          <Terminal title={t("hero.meterTitle")}>
            {meter.map((row) => (
              <span key={row.model}>
                <span className="mc-tok-key">{row.model.padEnd(width, " ")}</span>
                <span className="mc-tok-str">{row.cost}</span>
                {"\n"}
              </span>
            ))}
            {"\n"}
            <span className="mc-tok-dim">{t("hero.meterNote")}</span>
          </Terminal>
        }
      />

      <section className="mc-section mc-panel-light">
        <div className="mc-wrap">
          <SectionHead num="01" title={t("why.title")} />
          <h2 className="mc-display max-w-3xl">{t("why.heading")}</h2>
          <ul className="mt-8 grid gap-3 sm:grid-cols-2">
            {why.map((card, i) => (
              <Reveal key={card.title} as="li" delay={(i % 2) * 60} className="mc-card h-full">
                <p className="text-lg font-semibold">{card.title}</p>
                <p className="mt-2 text-[1.0625rem] leading-relaxed">{card.text}</p>
              </Reveal>
            ))}
          </ul>
        </div>
      </section>

      <section className="mc-section">
        <div className="mc-wrap">
          <SectionHead num="02" title={t("compare.title")} />
          <h2 className="mc-display max-w-3xl">{t("compare.heading")}</h2>
          <p className="mc-lead mt-5 max-w-2xl">{t("compare.lead")}</p>
          <ul className="mt-8 grid gap-3 md:hidden">
            {rows.map((row) => (
              <li key={row.topic} className="mc-card mc-card-tight">
                <p className="mc-label">{row.topic}</p>
                <p className="mt-2 font-medium text-[var(--mc-text)]">
                  <Lamp tone="green" className="mr-2" />
                  {t("compare.colUs")}: {row.us}
                </p>
                <p className="mt-2 text-[0.98rem]">
                  {t("compare.colOther")}: {row.other}
                </p>
              </li>
            ))}
          </ul>
          <div className="mt-8 hidden overflow-x-auto md:block">
            <table className="w-full border-collapse text-left text-[1.0625rem]">
              <thead>
                <tr className="mc-label">
                  <th scope="col" className="py-3 pr-4 font-normal">{t("compare.colTopic")}</th>
                  <th scope="col" className="py-3 pr-4 font-normal">{t("compare.colOther")}</th>
                  <th scope="col" className="py-3 font-normal">
                    <span className="flex items-center gap-2">
                      <Lamp tone="green" />
                      {t("compare.colUs")}
                    </span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {rows.map((row) => (
                  <tr key={row.topic} className="border-t border-[var(--mc-line)] align-top">
                    <th scope="row" className="py-4 pr-4 font-semibold">{row.topic}</th>
                    <td className="py-4 pr-4">{row.other}</td>
                    <td className="py-4 font-medium text-[var(--mc-text)]">{row.us}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      <FeaturePanel
        light
        section={{
          num: "03",
          title: t("chat.title"),
          heading: t("chat.heading"),
          text: t("chat.lead"),
          items: t.raw("chat.items") as PanelItem[],
        }}
      />

      <section className="mc-section">
        <div className="mc-wrap">
          <SectionHead num="04" title={t("api.title")} />
          <div className="grid gap-10 lg:grid-cols-[1fr_1fr] lg:items-start">
            <Reveal className="min-w-0">
              <h2 className="mc-display">{t("api.heading")}</h2>
              <p className="mc-lead mt-5">{t("api.lead")}</p>
              <ul className="mt-6 grid gap-2 text-[1.0625rem]">
                {(t.raw("api.points") as string[]).map((point) => (
                  <li key={point} className="flex gap-2">
                    <span aria-hidden className="mc-section-num">→</span>
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
            </Reveal>
            <Reveal delay={100} className="min-w-0">
              <ApiSamples
                apiBase={`${LINKS.web}v1`}
                appBase={LINKS.web.replace(/\/$/, "")}
                sdkTitle={t("api.sdkTitle")}
                sdkComment={t("api.sdkComment")}
                claudeTitle={t("api.claudeTitle")}
                claudeComment={t("api.claudeComment")}
              />
            </Reveal>
          </div>
        </div>
      </section>

      <section id="plans" className="mc-section mc-panel-light scroll-mt-16">
        <div className="mc-wrap">
          <SectionHead num="05" title={t("plans.title")} />
          <h2 className="mc-display max-w-3xl">{t("plans.heading")}</h2>
          <p className="mc-lead mt-5 max-w-2xl">{t("plans.lead")}</p>
          <ul className="mt-8 grid gap-4 md:grid-cols-3">
            {SEATS.map((seat) => {
              const values = seatValues(seat, locale, currency);
              return (
                <SeatCard
                  key={seat.code}
                  seat={seat}
                  price={values.price}
                  text={{
                    audience: tp(`seats.${seat.code}.audience`),
                    perMonth: tp("seats.perMonth"),
                    tax: taxLabel,
                    recommended: tp("recommended"),
                    cta: tp("seats.cta", values),
                  }}
                  features={[
                    tp("seats.included", values),
                    tp(`seats.${seat.code}.models`),
                    tp("seats.reload", values),
                    tp("seats.apiKeys"),
                  ]}
                />
              );
            })}
          </ul>
          <div className="mt-8 grid gap-2 text-[1.0625rem]">
            <p>{tp("markupSentence", prices)}</p>
            <p>{tp(reloadSentenceKey())}</p>
            <p className="text-sm">{taxNote}</p>
            <p>
              <Link href="/pricing" className="mc-link">
                {t("plans.allPrices")} →
              </Link>
            </p>
          </div>
          <div className="mc-card mt-8">
            <h3 className="text-lg font-semibold">{t("plans.appsTitle")}</h3>
            <p className="mt-2 max-w-3xl text-[1.0625rem] leading-relaxed">{t("plans.appsText")}</p>
            <p className="mt-5 flex flex-wrap gap-3 [&_.mc-btn]:text-center [&_.mc-btn]:whitespace-normal">
              <a
                href={storeUrlWithCampaign(stores.appStore, "get-started")}
                target="_blank"
                rel="noopener noreferrer"
                className="mc-btn"
              >
                {t("plans.appStore")}&nbsp;↗
              </a>
              <a
                href={storeUrlWithCampaign(stores.playStore, "get-started")}
                target="_blank"
                rel="noopener noreferrer"
                className="mc-btn"
              >
                {t("plans.playStore")}&nbsp;↗
              </a>
            </p>
          </div>
        </div>
      </section>

      <FeaturePanel
        section={{ num: "06", title: t("trust.title"), heading: t("trust.heading"), text: t("trust.lead"), items: trust }}
      >
        <p className="mt-8">
          <a href={LINKS.github} target="_blank" rel="noopener noreferrer" className="mc-btn">
            {t("trust.github")} ↗
          </a>
        </p>
      </FeaturePanel>

      <section className="mc-section mc-panel-light">
        <div className="mc-wrap">
          <SectionHead num="07" title={t("faq.title")} />
          <div className="grid gap-3">
            {faq.map((item) => (
              <details key={item.q} className="mc-card group">
                <summary className="cursor-pointer list-none text-lg font-semibold">
                  <span className="mr-2 mc-section-num group-open:hidden">+</span>
                  <span className="mr-2 mc-section-num hidden group-open:inline">−</span>
                  {item.q}
                </summary>
                <p className="mt-3 text-[1.0625rem] leading-relaxed">{item.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <MissionCta
        title={t("closing.title")}
        text={t("closing.text")}
        primary={{ label: t("closing.primary", startSeat), href: seatUrl(RECOMMENDED_SEAT), external: true, newTab: false }}
        secondary={{ label: t("closing.secondary"), href: LINKS.quickstart, external: true }}
      />
    </>
  );
}

function SeatCard({
  seat,
  price,
  text,
  features,
}: {
  seat: Seat;
  price: string;
  text: { audience: string; perMonth: string; tax: string; recommended: string; cta: string };
  features: string[];
}) {
  const recommended = seat.code === RECOMMENDED_SEAT;
  return (
    <li
      data-seat={seat.code}
      className={`mc-card flex h-full flex-col ${recommended ? "ring-2 ring-[var(--mc-blue)]" : ""}`}
    >
      <div className="flex items-center justify-between gap-2">
        <p className="text-lg font-bold">{seat.code}</p>
        {recommended ? (
          <span className="mc-chip">
            <Lamp tone="green" />
            {text.recommended}
          </span>
        ) : null}
      </div>
      <p className="mt-1 text-sm">{text.audience}</p>
      <p className="mt-5 flex items-baseline gap-1">
        <span className="text-4xl font-bold tracking-tight text-[var(--mc-text)]">{price}</span>
        <span className="text-sm">{text.perMonth}</span>
      </p>
      <p className="mt-1 text-xs">{text.tax}</p>
      <ul className="mt-5 grid flex-1 gap-2 text-[0.98rem]">
        {features.map((feature) => (
          <li key={feature} className="flex gap-2">
            <span aria-hidden className="text-[var(--mc-blue)]">✓</span>
            <span>{feature}</span>
          </li>
        ))}
      </ul>
      <a href={seatUrl(seat.code)} className={`mc-btn mt-6 w-full ${recommended ? "mc-btn--primary" : ""}`}>
        {text.cta}
      </a>
    </li>
  );
}
