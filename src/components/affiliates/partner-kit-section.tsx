import Image from "next/image";
import { Reveal, SectionHead } from "@/components/mission/primitives";
import type { affiliatesTranslator } from "@/lib/affiliates-copy";

export const KIT = "/partner-kit/";

export const LOGOS = [
  { key: "logoWhite", file: "synaplan-logo-on-white.svg" },
  { key: "logoBlue", file: "synaplan-logo-on-blue.svg" },
  { key: "birdBlue", file: "synaplan-bird-blue.svg" },
  { key: "birdWhite", file: "synaplan-bird-white.svg" },
] as const;

/** Every banner of the kit; each comes in blue and white, in English and German. */
export const BANNERS = [
  { key: "social", width: 1200, height: 628 },
  { key: "square", width: 1080, height: 1080 },
  { key: "rectangle", width: 300, height: 250 },
  { key: "leaderboard", width: 728, height: 90 },
  { key: "skyscraper", width: 160, height: 600 },
  { key: "mobile", width: 320, height: 50 },
] as const;

export const COLORS = ["blue", "white"] as const;

type Banner = (typeof BANNERS)[number];

export function bannerFile(banner: Banner, color: (typeof COLORS)[number], lang: string): string {
  return `${KIT}synaplan-${banner.width}x${banner.height}-${color}-${lang}.png`;
}

export function buttonFile(color: (typeof COLORS)[number], lang: string, double = false): string {
  return `${KIT}synaplan-button-${color}-${lang}${double ? "@2x" : ""}.png`;
}

function size(banner: Banner): string {
  return `${banner.width}×${banner.height}`;
}

/** The language of the banners and buttons: they exist in German and English. */
export function kitLanguage(locale: string): "de" | "en" {
  return locale === "de" ? "de" : "en";
}

/** The partner kit: three previews, then a link to every file, in German on the German page, else in English. */
export function PartnerKitSection({
  num,
  locale,
  t,
}: {
  num: string;
  locale: string;
  t: ReturnType<typeof affiliatesTranslator>;
}) {
  const lang = kitLanguage(locale);
  const previews = [
    { banner: BANNERS[0], color: "blue" as const },
    { banner: BANNERS[2], color: "white" as const },
    { banner: BANNERS[3], color: "blue" as const },
  ];

  return (
    <section id="kit" className="mc-section scroll-mt-16">
      <div className="mc-wrap">
        <SectionHead num={num} title={t("kit.title")} />
        <h2 className="mc-display max-w-3xl">{t("kit.heading")}</h2>
        <p className="mc-lead mt-5 max-w-2xl">{t("kit.lead")}</p>

        <ul className="mt-8 grid items-start gap-4 md:grid-cols-[1.6fr_1fr]">
          {previews.map(({ banner, color }, i) => (
            <Reveal key={banner.key} as="li" delay={i * 60} className={i === 2 ? "md:col-span-2" : undefined}>
              <a href={bannerFile(banner, color, lang)} className="block">
                <Image
                  src={bannerFile(banner, color, lang)}
                  alt={`${t(`kit.items.${banner.key}`)} ${size(banner)}`}
                  width={banner.width}
                  height={banner.height}
                  sizes="(min-width: 768px) 60vw, 100vw"
                  className="h-auto w-full rounded-lg border border-[var(--mc-line)]"
                />
              </a>
            </Reveal>
          ))}
        </ul>

        <div className="mt-10 grid gap-8 md:grid-cols-3">
          <div>
            <h3 className="mc-label">{t("kit.logos")}</h3>
            <ul className="mt-3 space-y-2">
              {LOGOS.map((logo) => (
                <li key={logo.key}>
                  <a href={`${KIT}${logo.file}`} className="mc-link">
                    {t(`kit.items.${logo.key}`)} (SVG)
                  </a>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h3 className="mc-label">{t("kit.banners")}</h3>
            <ul className="mt-3 space-y-2">
              {BANNERS.map((banner) => (
                <li key={banner.key}>
                  {t(`kit.items.${banner.key}`)} {size(banner)}:{" "}
                  {COLORS.map((color, i) => (
                    <span key={color}>
                      {i > 0 ? " · " : null}
                      <a href={bannerFile(banner, color, lang)} className="mc-link">
                        {t(`kit.${color}`)}
                      </a>
                    </span>
                  ))}
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h3 className="mc-label">{t("kit.buttons")}</h3>
            <ul className="mt-3 space-y-2">
              {COLORS.map((color) => (
                <li key={color}>
                  {t("kit.items.button")}, {t(`kit.${color}`)}:{" "}
                  <a href={buttonFile(color, lang)} className="mc-link">
                    PNG
                  </a>
                  {" · "}
                  <a href={buttonFile(color, lang, true)} className="mc-link">
                    {t("kit.retina")}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
