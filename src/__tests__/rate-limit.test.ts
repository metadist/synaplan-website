/**
 * Unit tests for the in-memory window counters.
 */
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import {
  countTry,
  limitFromEnv,
  resetRateLimits,
  windowState,
} from "@/lib/rate-limit";

const MINUTE = 60_000;

describe("rate-limit", () => {
  beforeEach(() => resetRateLimits());

  it("is full once the limit is reached, not before", () => {
    const now = 1_000_000;
    expect(countTry("k", 3, MINUTE, now).full).toBe(false);
    expect(countTry("k", 3, MINUTE, now).full).toBe(false);
    expect(windowState("k", 3, now).full).toBe(false);
    expect(countTry("k", 3, MINUTE, now).full).toBe(true);
    expect(windowState("k", 3, now).full).toBe(true);
  });

  it("says how long the window still runs", () => {
    const now = 1_000_000;
    countTry("k", 1, MINUTE, now);
    expect(windowState("k", 1, now + 15_000).retryAfterSeconds).toBe(45);
    expect(windowState("k", 1, now + 59_999).retryAfterSeconds).toBe(1);
  });

  it("starts again when the window is over", () => {
    const now = 1_000_000;
    countTry("k", 1, MINUTE, now);
    expect(windowState("k", 1, now + MINUTE).full).toBe(false);
    expect(countTry("k", 1, MINUTE, now + MINUTE).full).toBe(true);
    expect(windowState("k", 1, now + 2 * MINUTE - 1).full).toBe(true);
  });

  it("does not let a later try move the end of the window", () => {
    const now = 1_000_000;
    countTry("k", 2, MINUTE, now);
    countTry("k", 2, MINUTE, now + 50_000);
    expect(windowState("k", 2, now + MINUTE).full).toBe(false);
  });

  it("keeps keys apart", () => {
    countTry("a", 1, MINUTE);
    expect(windowState("a", 1).full).toBe(true);
    expect(windowState("b", 1).full).toBe(false);
  });

  it("counts nothing when the limit is 0", () => {
    for (let i = 0; i < 50; i++) {
      expect(countTry("k", 0, MINUTE).full).toBe(false);
    }
    expect(windowState("k", 0).full).toBe(false);
    expect(windowState("k", 1).full).toBe(false);
  });

  it("drops the oldest keys before memory grows without end", () => {
    const now = 1_000_000;
    countTry("first", 1, MINUTE, now);
    for (let i = 0; i < 20_000; i++) countTry(`k${i}`, 1, MINUTE, now);
    expect(windowState("first", 1, now).full).toBe(false);
    expect(windowState("k19999", 1, now).full).toBe(true);
    expect(globalThis.__rateLimitWindows?.size).toBeLessThanOrEqual(20_000);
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
