import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { createTranslator } from "next-intl";
import { describe, expect, it } from "vitest";
import { DEFAULT_LOCALE, LOCALES } from "@/i18n/locales";

const ROOT = join(process.cwd(), "src", "messages");

/** The main folder and every folder below it, so that a new one is covered at once. */
const FOLDERS = [
  "",
  ...readdirSync(ROOT, { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .map((entry) => entry.name),
];

type Json = string | number | boolean | null | Json[] | { [key: string]: Json };

/** Every value of a message tree, keyed by its path. */
function flatten(node: Json, path = "", found = new Map<string, Json>()): Map<string, Json> {
  if (Array.isArray(node)) {
    node.forEach((child, i) => flatten(child, `${path}[${i}]`, found));
  } else if (node && typeof node === "object") {
    for (const [key, child] of Object.entries(node)) flatten(child, path ? `${path}.${key}` : key, found);
  } else {
    found.set(path, node);
  }
  return found;
}

function load(folder: string, locale: string): Map<string, Json> {
  return flatten(JSON.parse(readFileSync(join(ROOT, folder, `${locale}.json`), "utf8")) as Json);
}

const placeholders = (text: Json) => [...String(text).matchAll(/\{\s*(\w+)\s*[},]/g)].map((m) => m[1]).sort();
const tags = (text: Json) => [...String(text).matchAll(/<\/?\w+>/g)].map((m) => m[0]).sort();

describe.each(FOLDERS)("the messages in src/messages/%s", (folder) => {
  const english = load(folder, DEFAULT_LOCALE);

  it("exist in every language of the site and in no other", () => {
    for (const locale of LOCALES) expect(existsSync(join(ROOT, folder, `${locale}.json`)), locale).toBe(true);
    const files = readdirSync(join(ROOT, folder)).filter((name) => name.endsWith(".json"));
    expect(files.sort()).toEqual(LOCALES.map((locale) => `${locale}.json`).sort());
  });

  describe.each(LOCALES.filter((locale) => locale !== DEFAULT_LOCALE))("in %s", (locale) => {
    const messages = load(folder, locale);

    it("have the same keys as in English", () => {
      expect([...messages.keys()].sort()).toEqual([...english.keys()].sort());
    });

    it("have the same placeholders and tags as in English, and no empty text", () => {
      for (const [path, text] of english) {
        const translated = messages.get(path) ?? "";
        expect(placeholders(translated), path).toEqual(placeholders(text));
        expect(tags(translated), path).toEqual(tags(text));
        if (typeof text === "string" && text.trim()) expect(String(translated).trim(), path).not.toBe("");
      }
    });

    it("fill every placeholder: no apostrophe escapes one", () => {
      for (const [path, text] of messages) {
        const names = placeholders(text);
        if (names.length === 0) continue;
        const t = createTranslator({
          locale,
          messages: { probe: { text: String(text) } },
          namespace: "probe",
          onError: (error) => {
            throw error;
          },
        });
        const tagNames = tags(text).filter((tag) => !tag.startsWith("</")).map((tag) => tag.slice(1, -1));
        const filled = t.markup("text", {
          ...Object.fromEntries(names.map((name) => [name, 7])),
          ...Object.fromEntries(tagNames.map((name) => [name, (chunks: string) => chunks])),
        });
        expect(filled, path).not.toMatch(/[{}]/);
      }
    });
  });
});
