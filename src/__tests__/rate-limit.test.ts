/**
 * Unit tests for the in-memory window counters.
 */
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import {
  MAX_WINDOWS_PER_POOL,
  limitFromEnv,
  resetRateLimits,
  takePlaces,
  windowState,
  type Place,
} from "@/lib/rate-limit";

const MINUTE = 60_000;

function place(id: string, limit: number, pool = "test"): Place {
  return { pool, id, limit };
}

function take(id: string, limit: number, now?: number, pool = "test") {
  return takePlaces([place(id, limit, pool)], MINUTE, now);
}

describe("rate-limit", () => {
  beforeEach(() => resetRateLimits());

  it("takes as many places as the limit, and then none", () => {
    const now = 1_000_000;
    expect(take("k", 3, now).taken).toBe(true);
    expect(take("k", 3, now).taken).toBe(true);
    expect(windowState(place("k", 3), now).full).toBe(false);
    expect(take("k", 3, now).taken).toBe(true);
    expect(windowState(place("k", 3), now).full).toBe(true);

    const refused = take("k", 3, now);

    expect(refused.taken).toBe(false);
    expect(refused.retryAfterSeconds).toBe(60);
  });

  it("does not count a refused try", () => {
    const now = 1_000_000;
    const first = take("k", 1, now);
    for (let i = 0; i < 5; i++) take("k", 1, now);

    first.giveBack();

    expect(take("k", 1, now).taken).toBe(true);
  });

  it("says how long the window still runs", () => {
    const now = 1_000_000;
    take("k", 1, now);
    expect(windowState(place("k", 1), now + 15_000).retryAfterSeconds).toBe(45);
    expect(take("k", 1, now + 59_999).retryAfterSeconds).toBe(1);
  });

  it("starts again when the window is over", () => {
    const now = 1_000_000;
    take("k", 1, now);
    expect(windowState(place("k", 1), now + MINUTE).full).toBe(false);
    expect(take("k", 1, now + MINUTE).taken).toBe(true);
    expect(windowState(place("k", 1), now + 2 * MINUTE - 1).full).toBe(true);
  });

  it("does not let a later try move the end of the window", () => {
    const now = 1_000_000;
    take("k", 2, now);
    take("k", 2, now + 50_000);
    expect(windowState(place("k", 2), now + MINUTE).full).toBe(false);
  });

  it("keeps keys apart, and pools apart", () => {
    take("a", 1);
    expect(windowState(place("a", 1)).full).toBe(true);
    expect(windowState(place("b", 1)).full).toBe(false);
    expect(windowState(place("a", 1, "other")).full).toBe(false);
  });

  it("counts nothing when the limit is 0", () => {
    for (let i = 0; i < 50; i++) expect(take("k", 0).taken).toBe(true);
    expect(windowState(place("k", 0)).full).toBe(false);
    expect(windowState(place("k", 1)).full).toBe(false);
  });

  it("takes a place in every window or in none", () => {
    const now = 1_000_000;
    const both = [place("address", 5, "connection"), place("account", 1, "account")];
    expect(takePlaces(both, MINUTE, now).taken).toBe(true);

    const refused = takePlaces(both, MINUTE, now);

    expect(refused.taken).toBe(false);
    expect(refused.retryAfterSeconds).toBe(60);
    // The connection's place was given back: four are still free.
    for (let i = 0; i < 4; i++) {
      expect(take("address", 5, now, "connection").taken).toBe(true);
    }
    expect(take("address", 5, now, "connection").taken).toBe(false);
  });

  it("gives a place back once, and a refused try has none to give", () => {
    const now = 1_000_000;
    const first = take("k", 2, now);
    take("k", 2, now);

    first.giveBack();
    first.giveBack();

    expect(take("k", 2, now).taken).toBe(true);
    const refused = take("k", 2, now);
    expect(refused.taken).toBe(false);
    refused.giveBack();
    expect(take("k", 2, now).taken).toBe(false);
  });

  it("gives back into the window the place was taken from, not into the next one", () => {
    const now = 1_000_000;
    const early = take("k", 1, now);
    expect(take("k", 1, now + MINUTE).taken).toBe(true);

    // The first request ends only now, after its window has run out.
    early.giveBack();

    expect(windowState(place("k", 1), now + MINUTE).full).toBe(true);
    expect(take("k", 1, now + MINUTE).taken).toBe(false);
  });

  it("gives back every place of a request, each into its own window", () => {
    const now = 1_000_000;
    const both = [place("address", 1, "connection"), place("all", 1, "site")];
    const request = takePlaces(both, MINUTE, now);
    expect(takePlaces(both, MINUTE, now).taken).toBe(false);

    request.giveBack();

    expect(takePlaces(both, MINUTE, now).taken).toBe(true);
  });

  it("never drops a running window to make room", () => {
    const now = 1_000_000;
    take("locked", 1, now);
    for (let i = 0; i < MAX_WINDOWS_PER_POOL + 50; i++) take(`made-up-${i}`, 1, now);

    expect(windowState(place("locked", 1), now).full).toBe(true);
    expect(take("locked", 1, now).taken).toBe(false);
    expect(globalThis.__rateLimitPools?.get("test")?.windows.size).toBe(
      MAX_WINDOWS_PER_POOL,
    );
  });

  it("counts keys that find no room in one shared window, not in a fresh one each", () => {
    const now = 1_000_000;
    for (let i = 0; i < MAX_WINDOWS_PER_POOL; i++) take(`k${i}`, 3, now);

    expect(take("late-1", 3, now).taken).toBe(true);
    expect(take("late-2", 3, now).taken).toBe(true);
    expect(take("late-3", 3, now).taken).toBe(true);
    expect(take("late-4", 3, now).taken).toBe(false);
    expect(windowState(place("late-5", 3), now).full).toBe(true);
    // A key that has its own window is not touched by the shared one.
    expect(take("k0", 3, now).taken).toBe(true);
  });

  it("keeps a key in the shared window while that runs, also when there is room again", () => {
    const now = 1_000_000;
    for (let i = 0; i < MAX_WINDOWS_PER_POOL; i++) take(`k${i}`, 1, now);
    // Half a minute later the pool is still full: this key starts the shared window.
    expect(take("late", 1, now + 30_000).taken).toBe(true);

    // After a minute the old windows have run out and there is room, but
    // the shared window runs for another half minute.
    expect(take("late", 1, now + MINUTE).taken).toBe(false);
    expect(take("newcomer", 1, now + MINUTE).taken).toBe(false);
    expect(windowState(place("late", 1), now + MINUTE).retryAfterSeconds).toBe(30);

    expect(take("late", 1, now + 90_000).taken).toBe(true);
    expect(take("newcomer", 1, now + 90_000).taken).toBe(true);
  });

  it("has room again once old windows have run out", () => {
    const now = 1_000_000;
    for (let i = 0; i < MAX_WINDOWS_PER_POOL; i++) take(`k${i}`, 1, now);
    take("late", 1, now);
    expect(take("later", 1, now).taken).toBe(false);

    expect(take("later", 1, now + MINUTE).taken).toBe(true);
    expect(take("another", 1, now + MINUTE).taken).toBe(true);
    expect(globalThis.__rateLimitPools?.get("test")?.windows.size).toBe(2);
  });

  it("does not let a flood in one pool reach another pool", () => {
    const now = 1_000_000;
    take("all", 2, now, "site");
    for (let i = 0; i < MAX_WINDOWS_PER_POOL + 10; i++) take(`k${i}`, 1, now);

    expect(take("all", 2, now, "site").taken).toBe(true);
    expect(take("all", 2, now, "site").taken).toBe(false);
  });
});

describe("limitFromEnv", () => {
  const NAME = "TEST_LIMIT_FROM_ENV";
  afterEach(() => {
    delete process.env[NAME];
  });

  it("takes a whole number of 0 or more", () => {
    process.env[NAME] = " 25 ";
    expect(limitFromEnv(NAME, 7)).toBe(25);
    process.env[NAME] = "0";
    expect(limitFromEnv(NAME, 7)).toBe(0);
  });

  it("keeps the default for anything else", () => {
    expect(limitFromEnv(NAME, 7)).toBe(7);
    for (const value of ["", "-1", "1.5", "ten", "1e3", "12345678901"]) {
      process.env[NAME] = value;
      expect(limitFromEnv(NAME, 7)).toBe(7);
    }
  });
});
