/**
 * Counters with a fixed time window, kept in the memory of this server
 * process. They are the brake on the blog admin login and on the try-chat.
 *
 * The site runs as one container, so one map is enough. A restart empties
 * it, which a caller cannot trigger. The windows are short for that reason:
 * a counter that is lost with a deploy is lost for minutes, not for a day.
 */

interface Window {
  count: number;
  resetAt: number;
}

export interface WindowState {
  /** True when no further try fits into the running window. */
  full: boolean;
  /** Seconds until the window starts again; 0 while it is not full. */
  retryAfterSeconds: number;
}

/** More keys than this never stay in memory: the oldest go first. */
const MAX_KEYS = 20_000;

declare global {
  var __rateLimitWindows: Map<string, Window> | undefined;
}

function windows(): Map<string, Window> {
  globalThis.__rateLimitWindows ??= new Map<string, Window>();
  return globalThis.__rateLimitWindows;
}

function running(key: string, now: number): Window | null {
  const entry = windows().get(key);
  if (!entry) return null;
  if (entry.resetAt <= now) {
    windows().delete(key);
    return null;
  }
  return entry;
}

function state(entry: Window | null, limit: number, now: number): WindowState {
  if (!entry || entry.count < limit) return { full: false, retryAfterSeconds: 0 };
  return {
    full: true,
    retryAfterSeconds: Math.max(1, Math.ceil((entry.resetAt - now) / 1000)),
  };
}

function makeRoom(now: number): void {
  const all = windows();
  if (all.size < MAX_KEYS) return;
  for (const [key, entry] of all) {
    if (entry.resetAt <= now) all.delete(key);
  }
  // Still full of running windows: a Map keeps insertion order, so the
  // first keys are the oldest.
  for (const key of all.keys()) {
    if (all.size < MAX_KEYS) break;
    all.delete(key);
  }
}

/**
 * Is the window for `key` full? Counts nothing. A limit of 0 or less
 * switches the limit off.
 */
export function windowState(
  key: string,
  limit: number,
  now: number = Date.now(),
): WindowState {
  if (limit <= 0) return { full: false, retryAfterSeconds: 0 };
  return state(running(key, now), limit, now);
}

/**
 * Counts one try for `key` and says whether the window is full after it.
 * A limit of 0 or less counts nothing.
 */
export function countTry(
  key: string,
  limit: number,
  windowMs: number,
  now: number = Date.now(),
): WindowState {
  if (limit <= 0) return { full: false, retryAfterSeconds: 0 };
  let entry = running(key, now);
  if (!entry) {
    makeRoom(now);
    entry = { count: 0, resetAt: now + windowMs };
    windows().set(key, entry);
  }
  entry.count += 1;
  return state(entry, limit, now);
}

/** Forgets everything. For tests. */
export function resetRateLimits(): void {
  windows().clear();
}

/**
 * A limit from the environment: a whole number of 0 or more. Anything else,
 * or no value, gives the default. 0 switches the limit off.
 */
export function limitFromEnv(name: string, fallback: number): number {
  const raw = process.env[name]?.trim();
  if (!raw || !/^\d{1,9}$/.test(raw)) return fallback;
  return Number(raw);
}
