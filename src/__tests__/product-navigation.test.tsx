import { NextIntlClientProvider } from "next-intl";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { MissionHeader } from "@/components/mission/mission-header";
import de from "@/messages/de.json";
import en from "@/messages/en.json";
import es from "@/messages/es.json";
import fr from "@/messages/fr.json";
import tr from "@/messages/tr.json";

const route = vi.hoisted(() => ({ pathname: "/" }));
vi.mock("@/i18n/navigation", () => ({
  Link: "a",
  usePathname: () => route.pathname,
  getPathname: ({ locale, href }: { locale: string; href: string }) => (locale === "en" ? href : `/${locale}${href}`),
}));

describe.each([
  { locale: "de", messages: de },
  { locale: "en", messages: en },
  { locale: "fr", messages: fr },
  { locale: "es", messages: es },
  { locale: "tr", messages: tr },
])("product navigation ($locale)", ({ locale, messages }) => {
  it.each(["product", "connect", "agents"])("groups the links and marks only /%s current", (page) => {
    route.pathname = `/${page}`;
    let html = renderToStaticMarkup(
      <NextIntlClientProvider locale={locale} messages={messages} timeZone="UTC">
        <MissionHeader />
      </NextIntlClientProvider>,
    );
    const { nav } = messages.mission;
    const panel = html.match(/<ul\b[^>]*\bmc-product-menu[^>]*>.*?<\/ul>/)?.[0] ?? "";
    const languages = html.match(/<ul\b[^>]*\bmc-lang-menu[^>]*>.*?<\/ul>/)?.[0] ?? "";
    html = html.replace(languages, "");
    expect(html).toContain(`aria-expanded="false"`);
    expect(html).toContain(nav.products);
    for (const [path, label] of [["product", nav.overview], ["connect", nav.connect], ["agents", nav.agents]]) {
      expect(panel).toContain(`href="/${path}"`);
      expect(panel).toContain(label);
      expect(html.split(`href="/${path}"`)).toHaveLength(2);
    }
    expect(panel.match(/aria-current="page"/g)).toHaveLength(1);
    expect(panel.match(/<a [^>]*aria-current="page"[^>]*>/)?.[0]).toContain(`href="${route.pathname}"`);
    expect(panel).not.toContain('href="/deploy"');
    expect(html).toContain('href="/deploy"');
    expect(html).not.toContain('href="/partners"');

    // The language menu keeps the page and marks the current language.
    expect(languages.match(/href="[^"]*"/g)).toEqual([
      `href="/${page}"`,
      `href="/de/${page}"`,
      `href="/fr/${page}"`,
      `href="/es/${page}"`,
      `href="/tr/${page}"`,
    ]);
    expect(languages.match(/<a [^>]*aria-current="true"[^>]*>/g)).toHaveLength(1);
    expect(languages.match(/<a [^>]*aria-current="true"[^>]*>/)?.[0]).toContain(`lang="${locale}"`);
  });
});
