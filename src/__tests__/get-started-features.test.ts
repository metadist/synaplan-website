import { existsSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { LOCALES } from "@/i18n/locales";
import { GET_STARTED_COPY } from "@/lib/get-started-copy";
import { GET_STARTED_FEATURES as FEATURES } from "@/lib/get-started-features";
import { LEGACY_REDIRECTS } from "@/lib/legacy-redirects";

const APP_DIR = path.join(process.cwd(), "src", "app", "[locale]");

/** True when a page of this site answers the path, in any route group. */
function pageExists(pathname: string): boolean {
  return ["(site)", "(mission)"].some((group) =>
    existsSync(
      path.join(
        APP_DIR,
        group,
        ...pathname.split("/").filter(Boolean),
        "page.tsx",
      ),
    ),
  );
}

describe("the get-started features", () => {
  it("has a tag, a title and a text for every tile, in every language", () => {
    for (const locale of LOCALES) {
      const items = GET_STARTED_COPY[locale].getStarted.features
        .items as Record<string, { tag: string; title: string; text: string }>;
      expect(Object.keys(items).sort(), locale).toEqual(
        FEATURES.map((f) => f.key).sort(),
      );
      for (const { key } of FEATURES) {
        expect(items[key].tag, `${locale} ${key}`).not.toBe("");
        expect(items[key].title, `${locale} ${key}`).not.toBe("");
        expect(items[key].text, `${locale} ${key}`).not.toBe("");
      }
    }
  });

  it("links every tile to a page of this site or to the documentation", () => {
    const redirected = new Set<string>(LEGACY_REDIRECTS.map((r) => r.source));
    for (const { key, href } of FEATURES) {
      if (href.startsWith("https://")) {
        expect(href, key).toMatch(/^https:\/\/docs\.synaplan\.com\//);
        continue;
      }
      const pathname = href.split("#")[0];
      expect(pageExists(pathname), `${key} → ${href}`).toBe(true);
      expect(redirected.has(pathname), `${key} → ${href} is redirected`).toBe(
        false,
      );
    }
  });

  it("ends with the API tile, the one that spans the row", () => {
    expect(FEATURES.at(-1)?.key).toBe("api");
  });
});
