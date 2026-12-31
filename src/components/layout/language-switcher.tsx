"use client";

import { useEffect, useId, useRef, useState } from "react";
import NextLink from "next/link";
import { ChevronDown, Languages } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { LOCALE_INFO, LOCALES, localeInfo } from "@/i18n/locales";
import { getPathname, usePathname } from "@/i18n/navigation";

/**
 * The languages of the site as plain links to the *current* page.
 *
 * Deliberately dumb: no cookies, no Accept-Language, no "remember last
 * choice". The visitor lands on the URL of the language they picked, period.
 * A post that is not translated answers with a normal 404.
 *
 * The links use `next/link` with a finished path: the `Link` of next-intl
 * writes `/en/…` for English when it is given a locale, which would only
 * redirect to the address without the prefix.
 */
function LanguageLinks({ onNavigate }: { onNavigate?: () => void }) {
  const current = useLocale();
  const pathname = usePathname();
  return LOCALES.map((locale) => (
    <li key={locale}>
      <NextLink
        href={getPathname({ locale, href: pathname })}
        hrefLang={locale}
        lang={locale}
        prefetch={false}
        replace
        aria-current={locale === current ? "true" : undefined}
        onClick={onNavigate}
      >
        {LOCALE_INFO[locale].name}
      </NextLink>
    </li>
  ));
}

/** Header menu: a button with the current language, a list with all of them. */
export function LanguageSwitcher({ className }: { className?: string }) {
  const locale = useLocale();
  const t = useTranslations("mission.nav");
  const [open, setOpen] = useState(false);
  const panelId = useId();
  const root = useRef<HTMLDivElement>(null);
  const toggle = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const dismiss = (event: PointerEvent) => {
      if (!root.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", dismiss);
    return () => document.removeEventListener("pointerdown", dismiss);
  }, [open]);

  return (
    <div
      ref={root}
      className={`relative ${className ?? ""}`}
      onBlur={(event) => {
        if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) setOpen(false);
      }}
      onKeyDown={(event) => {
        if (open && event.key === "Escape") {
          event.stopPropagation();
          setOpen(false);
          toggle.current?.focus();
        }
      }}
    >
      <button
        ref={toggle}
        type="button"
        className="mc-lang-toggle"
        aria-expanded={open}
        aria-controls={panelId}
        aria-label={`${t("language")}: ${localeInfo(locale).name}`}
        onClick={() => setOpen(!open)}
      >
        <Languages aria-hidden className="size-4" />
        <span>{locale.toUpperCase()}</span>
        <ChevronDown aria-hidden className={`size-3.5 motion-safe:transition-transform ${open ? "rotate-180" : ""}`} />
      </button>
      <ul id={panelId} hidden={!open} className="mc-lang-menu">
        <LanguageLinks onNavigate={() => setOpen(false)} />
      </ul>
    </div>
  );
}

/** All languages at once, for the drawer on phones. */
export function LanguageList({ onNavigate }: { onNavigate?: () => void }) {
  const t = useTranslations("mission.nav");
  return (
    <ul className="mc-lang-list" aria-label={t("language")}>
      <LanguageLinks onNavigate={onNavigate} />
    </ul>
  );
}
