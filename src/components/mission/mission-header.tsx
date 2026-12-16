"use client";

import { useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Bot, ChevronDown, Layers, MessagesSquare } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { Link, usePathname, useRouter } from "@/i18n/navigation";
import { LINKS } from "@/lib/constants";
import { GithubIcon } from "@/components/icons";
import { ParrotGlyph } from "./parrot-glyph";
import { Lamp } from "./primitives";
import { applyParrotEnabled, useParrotEnabled } from "./mode";
import { appUrl } from "@/lib/app-link";

const PRODUCTS = [
  { key: "overview", href: "/product", icon: Layers },
  { key: "connect", href: "/connect", icon: MessagesSquare },
  { key: "agents", href: "/agents", icon: Bot },
] as const;

function ProductMenu({ onNavigate }: { onNavigate?: () => void }) {
  const t = useTranslations("mission.nav");
  const pathname = usePathname();
  const [expanded, setExpanded] = useState(false);
  const panelId = useId();
  const root = useRef<HTMLDivElement>(null);
  const toggle = useRef<HTMLButtonElement>(null);
  const active = PRODUCTS.some(({ href }) => pathname === href);

  useEffect(() => {
    if (!expanded) return;
    const dismiss = (event: PointerEvent) => {
      if (!root.current?.contains(event.target as Node)) setExpanded(false);
    };
    document.addEventListener("pointerdown", dismiss);
    return () => document.removeEventListener("pointerdown", dismiss);
  }, [expanded]);

  return (
    <div
      ref={root}
      className="relative"
      onBlur={(event) => {
        if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) setExpanded(false);
      }}
      onKeyDown={(event) => {
        if (expanded && event.key === "Escape") {
          event.preventDefault();
          event.stopPropagation();
          setExpanded(false);
          toggle.current?.focus();
        }
      }}
    >
      <button
        ref={toggle}
        type="button"
        aria-controls={panelId}
        aria-expanded={expanded}
        data-active={active}
        className="mc-nav-link mc-product-toggle"
        onClick={() => setExpanded(!expanded)}
      >
        {t("products")}
        <ChevronDown aria-hidden className={`size-4 motion-safe:transition-transform ${expanded ? "rotate-180" : ""}`} />
      </button>
      <ul id={panelId} hidden={!expanded} className="mc-product-menu">
        {PRODUCTS.map(({ key, href, icon: Icon }) => (
          <li key={key}>
            <Link
              href={href}
              aria-current={pathname === href ? "page" : undefined}
              onClick={() => {
                setExpanded(false);
                onNavigate?.();
              }}
            >
              <Icon aria-hidden className="size-5 shrink-0" />
              <span>
                <span className="mc-product-label block font-semibold">{t(key)}</span>
                <span className="block text-sm text-[var(--mc-text-muted)]">{t(`${key}Hint`)}</span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

function LocaleSwitch({ className }: { className?: string }) {
  const locale = useLocale();
  const router = useRouter();
  const pathname = usePathname();
  const t = useTranslations("mission.nav");
  const other = locale === "en" ? "de" : "en";
  return (
    <div className={`mc-switch ${className ?? ""}`} role="group" aria-label={t("language")}>
      <button type="button" aria-pressed={locale === "en"} onClick={() => locale !== "en" && router.replace(pathname, { locale: "en" })}>
        EN
      </button>
      <button type="button" aria-pressed={locale === "de"} onClick={() => locale !== "de" && router.replace(pathname, { locale: "de" })}>
        DE
      </button>
      <span className="mc-sr">{other}</span>
    </div>
  );
}

function ParrotSwitch() {
  const t = useTranslations("mission.nav");
  const on = useParrotEnabled();
  return (
    <div className="mc-switch" role="group" aria-label={t("parrot")}>
      <span className="px-2 text-[var(--mc-text-faint)]">{t("parrot")}</span>
      <button type="button" aria-pressed={on} onClick={() => applyParrotEnabled(true)}>
        {t("on")}
      </button>
      <button type="button" aria-pressed={!on} onClick={() => applyParrotEnabled(false)}>
        {t("off")}
      </button>
    </div>
  );
}

export function MissionHeader() {
  const pathname = usePathname();
  return <HeaderNavigation key={pathname} pathname={pathname} />;
}

function HeaderNavigation({ pathname }: { pathname: string }) {
  const t = useTranslations("mission");
  const launchUrl = appUrl(useLocale());
  const [open, setOpen] = useState(false);
  const drawer = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const mq = window.matchMedia("(min-width: 1024px)");
    const closeOnDesktop = () => {
      if (mq.matches) setOpen(false);
    };
    mq.addEventListener("change", closeOnDesktop);
    return () => mq.removeEventListener("change", closeOnDesktop);
  }, []);

  // A modal dialog keeps keyboard focus in the drawer and restores it on close.
  // html + body: iOS Safari ignores overflow:hidden on body alone.
  useLayoutEffect(() => {
    if (!open) return;
    const prevBody = document.body.style.overflow;
    const prevHtml = document.documentElement.style.overflow;
    document.body.style.overflow = "hidden";
    document.documentElement.style.overflow = "hidden";
    const dialog = drawer.current;
    dialog?.showModal();
    return () => {
      dialog?.close();
      document.body.style.overflow = prevBody;
      document.documentElement.style.overflow = prevHtml;
    };
  }, [open]);

  const isActive = (href: string) => pathname === href || pathname.startsWith(`${href}/`);

  return (
    <header className="mc-header">
      <div className="mc-wrap flex min-h-16 items-center justify-between gap-3 py-2">
        {/* Brand */}
        <Link href="/" className="flex items-center gap-2.5 no-underline" aria-label="Synaplan — Own the flow">
          <ParrotGlyph still color="var(--mc-text)" className="h-8 w-7 shrink-0" />
          <span className="mc-brand">
            <span className="mc-brand-name">Synaplan</span>
            <span className="mc-brand-motto">{t("footer.tagline").replace(/\.$/, "")}</span>
          </span>
        </Link>

        {/* Desktop nav */}
        <nav className="hidden items-center gap-0.5 lg:flex" aria-label={t("nav.primary")}>
          <ProductMenu />
          <Link href="/deploy" className="mc-nav-link" aria-current={isActive("/deploy") ? "page" : undefined}>
            {t("nav.deploy")}
          </Link>
          <a href={LINKS.docs} target="_blank" rel="noopener noreferrer" className="mc-nav-link">
            {t("nav.docs")} ↗
          </a>
        </nav>

        {/* Right cluster */}
        <div className="flex items-center gap-2">
          <LocaleSwitch className="hidden md:inline-flex" />
          <a
            href={LINKS.github}
            target="_blank"
            rel="noopener noreferrer"
            className="mc-nav-link hidden items-center md:inline-flex"
            aria-label={t("nav.github")}
            data-parrot-hover="github"
          >
            <GithubIcon className="size-[1.1rem]" />
          </a>
          <a href={launchUrl} className="mc-btn mc-btn--primary mc-btn--sm hidden sm:inline-flex">
            {t("nav.launch")}
          </a>
          <button
            type="button"
            className="mc-btn mc-btn--sm touch-manipulation lg:hidden"
            aria-expanded={open}
            aria-controls="mc-drawer"
            onClick={() => setOpen((v) => !v)}
          >
            {open ? t("nav.close") : t("nav.menu")}
          </button>
        </div>
      </div>

      {open
        ? createPortal(
            <dialog
              ref={drawer}
              id="mc-drawer"
              className="mc-drawer lg:hidden"
              onCancel={() => setOpen(false)}
              aria-label={t("nav.menu")}
            >
              <div className="flex h-16 items-center justify-between">
                <span className="mc-brand">
                  <span className="mc-brand-name">Synaplan</span>
                  <span className="mc-brand-motto">{t("footer.tagline").replace(/\.$/, "")}</span>
                </span>
                <button type="button" className="mc-btn mc-btn--sm touch-manipulation" onClick={() => setOpen(false)}>
                  {t("nav.close")}
                </button>
              </div>
              <nav className="mt-4 flex flex-col" aria-label={t("nav.primary")}>
                <ProductMenu onNavigate={() => setOpen(false)} />
                {(["deploy", "source"] as const).map((key) => (
                  <Link
                    key={key}
                    href={`/${key}`}
                    className="mc-nav-link"
                    aria-current={isActive(`/${key}`) ? "page" : undefined}
                    onClick={() => setOpen(false)}
                  >
                    {t(`nav.${key}`)}
                    <span aria-hidden>→</span>
                  </Link>
                ))}
                <a href={LINKS.docs} target="_blank" rel="noopener noreferrer" className="mc-nav-link">
                  {t("nav.docs")} <span aria-hidden>↗</span>
                </a>
                <a href={LINKS.github} target="_blank" rel="noopener noreferrer" className="mc-nav-link" data-parrot-hover="github">
                  {t("nav.github")} <span aria-hidden>↗</span>
                </a>
              </nav>
              <div className="mt-8 flex flex-col gap-4">
                <p className="mc-label">{t("nav.options")}</p>
                <div className="flex flex-wrap items-center gap-3">
                  <LocaleSwitch />
                  <ParrotSwitch />
                </div>
                <a href={launchUrl} className="mc-btn mc-btn--primary mt-4">
                  {t("nav.launch")}
                </a>
                <div className="mt-4 flex items-center gap-2 text-sm">
                  <span>{t("nav.status")}</span>
                  <Lamp tone="green" pulse />
                  <span className="text-[var(--mc-text)]">{t("nav.nominal")}</span>
                </div>
              </div>
            </dialog>,
            document.querySelector(".mc") ?? document.body,
          )
        : null}
    </header>
  );
}

export { ParrotSwitch };
