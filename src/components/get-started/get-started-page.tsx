import type { CSSProperties } from "react";
import { Link } from "@/i18n/navigation";
import { ParrotGlyph } from "@/components/mission/parrot-glyph";
import { appUrl } from "@/lib/app-link";
import { getStartedTranslator } from "@/lib/get-started-copy";
import { GET_STARTED_FEATURES } from "@/lib/get-started-features";
import { priceValues, seatCurrency } from "@/lib/seats";
import { GetStartedFeatures } from "./get-started-features";
import styles from "./get-started.module.css";

/** The pages behind "Want to know more?", in the order they are listed. */
const MORE = [
  { key: "pricing", href: "/pricing" },
  { key: "models", href: "/features/multi-model" },
  { key: "apps", href: "/app" },
  { key: "compare", href: "/features/chatgpt-alternative" },
] as const;

/** The "Want to know more?" links rise after the feature tiles. */
const MORE_DELAY = 420 + 120 + GET_STARTED_FEATURES.length * 70;

/** A delay for the entrance animation of one element. */
const delay = (ms: number) => ({ "--delay": `${ms}ms` }) as CSSProperties;

/** Model names placed evenly on a ring, starting at `offset` degrees. */
function Ring({
  names,
  offset,
  className,
}: {
  names: string[];
  offset: number;
  className: string;
}) {
  return (
    <div className={`${styles.ring} ${className}`}>
      {names.map((name, i) => (
        <span
          key={name}
          className={styles.slot}
          style={
            {
              "--angle": `${offset + (360 / names.length) * i}deg`,
            } as CSSProperties
          }
        >
          <span className={styles.chip}>{name}</span>
        </span>
      ))}
    </div>
  );
}

/**
 * The partner landing page: one screen with a rotating headline, three
 * sentences and a sign-up button; below the fold what Synaplan does beyond
 * chat, then four links. Rendered on the server; every
 * animation is CSS and stops for visitors who ask for reduced motion.
 */
export function GetStartedPage({ locale }: { locale: string }) {
  const t = getStartedTranslator(locale);
  const prices = priceValues(locale, seatCurrency(locale));
  const words = t.raw("hero.words") as string[];
  const sentences = (t.raw("hero.sentences") as string[]).map((text) =>
    text.replace(/\{fromPrice\}/g, prices.fromPrice),
  );

  return (
    <section className={styles.page}>
      <div className="mc-grid" aria-hidden />
      <div className={styles.blobA} aria-hidden />
      <div className={styles.blobB} aria-hidden />

      <div className={`mc-wrap ${styles.hero}`}>
        <div className={styles.copy}>
          <p className={`mc-label ${styles.rise}`}>{t("hero.kicker")}</p>
          <h1 className={`${styles.title} ${styles.rise}`} style={delay(80)}>
            <span className="sr-only">{t("hero.titleFull")}</span>
            <span aria-hidden>
              {t("hero.titleLead")}
              <span className={styles.words}>
                <span className={styles.wordTrack}>
                  {[...words, words[0]].map((word, i) => (
                    <span key={`${word}-${i}`} className={styles.word}>
                      {word}
                    </span>
                  ))}
                </span>
              </span>
            </span>
          </h1>
          <div className={styles.rise} style={delay(200)}>
            {sentences.map((text) => (
              <p key={text} className={styles.sentence}>
                {text}
              </p>
            ))}
          </div>
          <div className={`${styles.ctaRow} ${styles.rise}`} style={delay(320)}>
            {/* The app's start page without a seat, in the language of this page: the visitor picks EDU, CORE or PRO there. */}
            <a href={appUrl(locale, "start")} className={styles.cta}>
              <span>{t("hero.signup")}</span>
              <span className={styles.ctaArrow} aria-hidden>
                →
              </span>
            </a>
            <p className={styles.ctaNote}>{t("hero.signupNote")}</p>
          </div>
        </div>

        <div className={styles.sceneCol}>
          <div className={styles.scene} aria-hidden>
            <div className={styles.glow} />
            <div className={styles.ripple} />
            <div className={styles.ripple} style={{ animationDelay: "1.6s" }} />
            <div className={styles.ripple} style={{ animationDelay: "3.2s" }} />
            <Ring
              names={t.raw("hero.orbitOuter") as string[]}
              offset={30}
              className={styles.ringOuter}
            />
            <Ring
              names={t.raw("hero.orbitInner") as string[]}
              offset={0}
              className={styles.ringInner}
            />
            <div className={styles.bird}>
              <ParrotGlyph className={styles.birdGlyph} />
            </div>
          </div>
          {/* Stops the looping motion (WCAG 2.2.2) without a script: the page reads the box with :has(). */}
          <div className={styles.motion}>
            <input
              id="get-started-motion"
              type="checkbox"
              role="switch"
              defaultChecked
              className={styles.motionInput}
            />
            <label htmlFor="get-started-motion" className={styles.motionLabel}>
              <span>{t("hero.motion")}</span>
              <span className={styles.motionTrack} aria-hidden>
                <span className={styles.motionOn}>{t("hero.motionOn")}</span>
                <span className={styles.motionOff}>{t("hero.motionOff")}</span>
              </span>
            </label>
          </div>
        </div>
      </div>

      <GetStartedFeatures t={t} startDelay={420} />

      <nav
        className={`mc-wrap ${styles.more}`}
        aria-labelledby="get-started-more"
      >
        <h2
          id="get-started-more"
          className={`mc-label ${styles.rise}`}
          style={delay(MORE_DELAY)}
        >
          {t("more.title")}
        </h2>
        <ul className={styles.tiles}>
          {MORE.map((item, i) => (
            <li
              key={item.key}
              className={styles.rise}
              style={delay(MORE_DELAY + 60 + i * 90)}
            >
              <Link href={item.href} className={styles.tile}>
                <span className={styles.tileNum} aria-hidden>
                  {String(i + 1).padStart(2, "0")}
                </span>
                <span className={styles.tileTitle}>
                  {t(`more.links.${item.key}.title`)}
                </span>
                <span className={styles.tileText}>
                  {t(`more.links.${item.key}.text`)}
                </span>
                <span className={styles.tileArrow} aria-hidden>
                  →
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </section>
  );
}
