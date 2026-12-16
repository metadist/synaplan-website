import Image from "next/image";
import { Terminal } from "@/components/mission/primitives";
import { AFFILIATE_LINKS, DUB_WORDMARK, type affiliateValues } from "@/lib/affiliate";
import type { affiliatesTranslator } from "@/lib/affiliates-copy";

type Props = {
  t: ReturnType<typeof affiliatesTranslator>;
  values: ReturnType<typeof affiliateValues>;
};

/** One customer's commission worked out, and who tracks and pays it. */
export function CommissionExample({ t, values }: Props) {
  const rows: [string, string][] = [
    [t("example.grossLabel"), t("example.grossValue", values)],
    [t("example.netLabel", values), t("example.netValue", values)],
    [t("example.monthlyLabel", values), t("example.monthlyValue", values)],
    [t("example.totalLabel", values), t("example.totalValue", values)],
  ];
  const width = Math.max(...rows.map(([label]) => label.length)) + 2;

  return (
    <div>
      <Terminal
        title={t("example.title")}
        className="text-[0.8125rem] sm:text-[0.9375rem] [&_pre]:whitespace-pre-wrap sm:[&_pre]:whitespace-pre"
      >
        <span className="mc-tok-dim">$ </span>
        <span className="mc-tok-cmd">{t("example.command", values)}</span>
        {"\n"}
        {rows.map(([label, value]) => (
          <span key={label}>
            <span className="mc-tok-key">{label.padEnd(width, " ")}</span>
            <span className="mc-tok-str">{value}</span>
            {"\n"}
          </span>
        ))}
      </Terminal>
      <p className="mt-3 text-[0.95rem] leading-relaxed">{t("example.note")}</p>
      <a
        href={AFFILIATE_LINKS.dub}
        target="_blank"
        rel="noopener noreferrer"
        className="mc-label mt-5 inline-flex items-center gap-3"
      >
        {t("example.poweredBy")}
        <Image
          src={DUB_WORDMARK.src}
          alt="Dub"
          width={DUB_WORDMARK.width}
          height={DUB_WORDMARK.height}
          unoptimized
          className="h-6 w-auto"
        />
      </a>
    </div>
  );
}
