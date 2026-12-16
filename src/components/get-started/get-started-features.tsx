import type { CSSProperties } from "react";
import { Link } from "@/i18n/navigation";
import type { getStartedTranslator } from "@/lib/get-started-copy";
import { GET_STARTED_FEATURES } from "@/lib/get-started-features";
import styles from "./get-started.module.css";

/** A delay for the entrance animation of one element. */
const delay = (ms: number) => ({ "--delay": `${ms}ms` }) as CSSProperties;

/** The list below the fold: one tile per feature, each a link to its page. */
export function GetStartedFeatures({
  t,
  startDelay,
}: {
  t: ReturnType<typeof getStartedTranslator>;
  startDelay: number;
}) {
  return (
    <section
      className={`mc-wrap ${styles.features}`}
      aria-labelledby="get-started-features"
    >
      <p className={`mc-label ${styles.rise}`} style={delay(startDelay)}>
        {t("features.kicker")}
      </p>
      <h2
        id="get-started-features"
        className={`${styles.featuresTitle} ${styles.rise}`}
        style={delay(startDelay + 60)}
      >
        {t("features.title")}
      </h2>
      <ul className={styles.featureGrid}>
        {GET_STARTED_FEATURES.map((item, i) => {
          const wide = item.key === "api";
          const body = (
            <>
              <span className={styles.tileTag}>
                {t(`features.items.${item.key}.tag`)}
              </span>
              <span className={styles.tileTitle}>
                {t(`features.items.${item.key}.title`)}
              </span>
              <span className={styles.tileText}>
                {t(`features.items.${item.key}.text`)}
              </span>
              <span className={styles.tileArrow} aria-hidden>
                →
              </span>
            </>
          );
          const className = `${styles.tile} ${wide ? styles.tileWide : ""}`;
          return (
            <li
              key={item.key}
              className={`${styles.rise} ${wide ? styles.featureWide : ""}`}
              style={delay(startDelay + 120 + i * 70)}
            >
              {item.href.startsWith("https://") ? (
                <a href={item.href} className={className}>
                  {body}
                </a>
              ) : (
                <Link href={item.href} className={className}>
                  {body}
                </Link>
              )}
            </li>
          );
        })}
      </ul>
    </section>
  );
}
