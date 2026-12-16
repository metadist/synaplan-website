import { readdirSync, readFileSync } from "node:fs";
import { extname, join, resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { appLanguage, appUrl } from "@/lib/app-link";

const ROOT = process.cwd();

/** The TypeScript files under a folder, without the tests. */
function codeFiles(folder: string): string[] {
  const found: string[] = [];
  for (const entry of readdirSync(resolve(ROOT, folder), { withFileTypes: true })) {
    const path = join(folder, entry.name);
    if (entry.isDirectory()) {
      if (entry.name !== "__tests__") found.push(...codeFiles(path));
    } else if ([".ts", ".tsx"].includes(extname(entry.name))) {
      found.push(path);
    }
  }
  return found;
}

describe("links into the app", () => {
  it("name the language of the page, English included", () => {
    expect(appUrl("en")).toBe("https://web.synaplan.com/?lang=en");
    expect(appUrl("de")).toBe("https://web.synaplan.com/?lang=de");
    expect(appUrl("en", "start")).toBe("https://web.synaplan.com/start?lang=en");
    expect(appUrl("de", "start", { plan: "CORE" })).toBe("https://web.synaplan.com/start?plan=CORE&lang=de");
  });

  it("fall back to English for a language the app does not show", () => {
    expect(appLanguage("de-AT")).toBe("de");
    expect(appLanguage("FR")).toBe("fr");
    expect(appLanguage("pt")).toBe("en");
    expect(appUrl("pt", "start")).toBe("https://web.synaplan.com/start?lang=en");
  });

  it("are all built by appUrl, so none opens the app in another language", () => {
    // Written in two parts so that this file passes its own scan.
    const direct = "LINKS" + ".web";
    const offenders = codeFiles("src").filter(
      (file) => file !== join("src", "lib", "app-link.ts") && readFileSync(resolve(ROOT, file), "utf8").includes(direct),
    );
    expect(offenders).toEqual([]);
  });
});
