import type { ReactNode } from "react";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { Lamp, Reveal, Ruler, SearchTerms, SectionHead } from "./primitives";

export type Crumb = { label: string; href?: string };
export type CtaLink = { label: string; href: string; external?: boolean; newTab?: boolean };

/** Compact breadcrumb row used on migrated deep-content pages. */
export function MissionCrumbs({ items }: { items: Crumb[] }) {
  const t = useTranslations("common");
  if (items.length === 0) return null;
  return (
    <nav aria-label={t("breadcrumb")} className="mc-wrap pt-8">
      <ol className="flex flex-wrap items-center gap-2 text-base">
        {items.map((item, i) => (
          <li key={`${item.label}-${i}`} className="flex items-center gap-2">
            {i > 0 ? <span aria-hidden>/</span> : null}
            {item.href ? (
              <Link href={item.href} className="transition-colors hover:text-[var(--mc-text)]">
                {item.label}
              </Link>
            ) : (
              <span className="text-[var(--mc-text)]">{item.label}</span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}

/** Sync launch panel so feature/article shells can stay non-async. */
export function MissionCta({
  title,
  text,
  primary,
  secondary,
}: {
  title: string;
  text?: string;
  primary: CtaLink;
  secondary?: CtaLink;
}) {
  const primaryBtn = primary.external ? (
    <a
      href={primary.href}
      className="mc-btn mc-btn--primary"
      target={primary.newTab === false ? undefined : "_blank"}
      rel="noopener noreferrer"
    >
      [ {primary.label} ]
    </a>
  ) : (
    <Link href={primary.href} className="mc-btn mc-btn--primary">
      [ {primary.label} ]
    </Link>
  );
  const secondaryBtn = secondary ? (
    secondary.external ? (
      <a
        href={secondary.href}
        className="mc-btn"
        target={secondary.newTab === false ? undefined : "_blank"}
        rel="noopener noreferrer"
      >
        {secondary.label} ↗
      </a>
    ) : (
      <Link href={secondary.href} className="mc-btn">
        {secondary.label}
      </Link>
    )
  ) : null;

  return (
    <section className="mc-section mc-inverse relative overflow-hidden">
      <div className="mc-grid" aria-hidden />
      <div className="mc-wrap relative">
        <Reveal className="mc-card mc-frame overflow-hidden p-8 sm:p-12">
          <div className="grid items-center gap-8 lg:grid-cols-[1.4fr_1fr]">
            <div>
              <p className="mc-label flex items-center gap-2">
                <Lamp tone="green" blink />
                T-00:00:10
              </p>
              <h2 className="mc-display mt-4">{title}</h2>
              {text ? <p className="mc-lead mt-4">{text}</p> : null}
            </div>
            <div className="flex min-w-0 flex-col gap-3 lg:items-end [&_.mc-btn]:text-center [&_.mc-btn]:whitespace-normal">
              {primaryBtn}
              {secondaryBtn}
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

export type PanelItem = { label: string; text: string };
export type PanelSection = { num: string; title: string; heading: string; text: string; items: PanelItem[] };

/** Sub-page hero: eyebrow (SYS id), H1 and lead — with the blueprint grid. */
export function PageHero({
  eyebrow,
  title,
  lead,
  terms,
  aside,
  actions,
}: {
  eyebrow: string;
  title: string;
  lead: string;
  terms?: string[];
  aside?: ReactNode;
  actions?: ReactNode;
}) {
  return (
    <section className="relative overflow-hidden pt-14 pb-12 sm:pt-20 lg:pt-24 lg:pb-16">
      <div className="mc-grid" aria-hidden />
      <div className={`mc-wrap relative grid gap-10 ${aside ? "lg:grid-cols-[1.1fr_0.9fr] lg:items-center" : ""}`}>
        <div className="min-w-0">
          <p className="mc-label flex items-center gap-2">
            <Lamp tone="green" pulse />
            {eyebrow}
          </p>
          <h1 className="mc-display mt-6 max-w-4xl">{title}</h1>
          {terms ? <SearchTerms terms={terms} /> : null}
          <p className="mc-lead mt-6 max-w-2xl">{lead}</p>
          {actions ? <div className="mt-7 flex flex-wrap gap-3 [&_.mc-btn]:text-center [&_.mc-btn]:whitespace-normal">{actions}</div> : null}
        </div>
        {aside ? <div className="min-w-0">{aside}</div> : null}
      </div>
    </section>
  );
}

/** Numbered panel with heading, prose and a 3-up list of facts. Alternates cream/dark. */
export function FeaturePanel({ section, light = false, tag, children }: { section: PanelSection; light?: boolean; tag?: string; children?: ReactNode }) {
  return (
    <section className={`mc-section ${light ? "mc-panel-light" : ""}`}>
      <div className="mc-wrap">
        <SectionHead num={section.num} title={section.title} tag={tag} />
        <div className="grid gap-10 lg:grid-cols-[1fr_1fr] lg:items-start">
          <Reveal>
            <h2 className="mc-display">{section.heading}</h2>
            <p className="mc-lead mt-5">{section.text}</p>
          </Reveal>
          <Reveal delay={100}>
            <ul className="grid gap-3">
              {section.items.map((item, i) => (
                <li key={item.label} className="mc-card mc-card-tight">
                  <div className="flex items-center gap-2">
                    <span className="mc-section-num">{String(i + 1).padStart(2, "0")}</span>
                    <p className="text-base font-semibold">{item.label}</p>
                  </div>
                  <p className="mt-2 text-[1.0625rem] leading-relaxed">{item.text}</p>
                </li>
              ))}
            </ul>
          </Reveal>
        </div>
        {children}
      </div>
    </section>
  );
}

/** Generic card grid with an ID chip per card (inventory / channels / systems). */
export function IdCardGrid({
  id,
  num,
  title,
  cards,
  light = false,
  columns = 3,
}: {
  id?: string;
  num: string;
  title: string;
  light?: boolean;
  columns?: 2 | 3;
  cards: { id: string; name: string; text: string; status?: string; href?: string; external?: boolean }[];
}) {
  const cols = columns === 2 ? "sm:grid-cols-2" : "sm:grid-cols-2 lg:grid-cols-3";
  return (
    <section id={id} className={`mc-section scroll-mt-16 ${light ? "mc-panel-light" : ""}`}>
      <div className="mc-wrap">
        <SectionHead num={num} title={title} />
        <ul className={`grid gap-3 ${cols}`}>
          {cards.map((c, i) => {
            const inner = (
              <>
                <div className="flex items-center justify-between gap-3">
                  <span className="mc-section-num">{c.id}</span>
                  {c.status ? (
                    <span className="mc-chip">
                      <Lamp tone="green" />
                      {c.status}
                    </span>
                  ) : null}
                </div>
                <p className="mt-3 text-base font-semibold">{c.name}</p>
                <p className="mt-2 text-[1.0625rem] leading-relaxed">{c.text}</p>
                {c.href ? <p className="mc-label mt-3">{c.external ? "↗" : "→"}</p> : null}
              </>
            );
            return (
              <Reveal key={c.id} as="li" delay={(i % 3) * 60} className={`mc-card h-full ${c.href ? "transition-transform hover:-translate-y-0.5" : ""}`}>
                {c.href && c.external ? (
                  <a href={c.href} target="_blank" rel="noopener noreferrer" className="block no-underline">
                    {inner}
                  </a>
                ) : c.href ? (
                  <Link href={c.href} className="block no-underline">
                    {inner}
                  </Link>
                ) : (
                  inner
                )}
              </Reveal>
            );
          })}
        </ul>
        <div className="mt-8">
          <Ruler left={cards[0]?.id ?? ""} right={cards[cards.length - 1]?.id ?? ""} />
        </div>
      </div>
    </section>
  );
}
