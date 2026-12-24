/**
 * Counters with a fixed time window, kept in the memory of this server
 * process. They are the brake on the blog admin login and on the try-chat.
 *
 * The site runs as one container, so one store is enough. A restart empties
 * it, which a caller cannot trigger. The windows are short for that reason:
 * a counter that is lost with a deploy is lost for minutes, not for a day.
 *
 * A place is taken before the slow part of a request (a database read, a
 * password comparison, a call to another server) and given back when the
 * request turns out not to count. Check and count are one step with no
 * pause in between, so requests that arrive together cannot all pass.
 *
 * Each kind of counter is a pool of its own. A running window is never
 * dropped to make room: when a pool holds as many running windows as it may,
 * every further key counts in one window the pool shares. While that shared
 * window runs, every key without a window of its own counts in it, also
 * after old windows have run out and there is room again. A caller who makes
 * up keys therefore cannot push out somebody's lock or a ceiling for the
 * whole site, and cannot gain a fresh window either.
 */

interface Window {
  count: number;
  resetAt: number;
}

interface Pool {
  windows: Map<string, Window>;
  /** Where keys count that found no room of their own. */
  shared: Window | null;
  sweptAt: number;
}

/** One place in one window: which pool, which key in it, and how many fit. */
export interface Place {
  pool: string;
  id: string;
  /** 0 or less switches the limit off. */
  limit: number;
}

export interface WindowState {
  /** True when no further try fits into the running window. */
  full: boolean;
  /** Seconds until the window starts again; 0 while it is not full. */
  retryAfterSeconds: number;
}

export interface Taken {
  /** False when a window was full: then no place was taken anywhere. */
  taken: boolean;
  /** Seconds until the full window starts again; 0 when the places were taken. */
  retryAfterSeconds: number;
  /**
   * Gives the places back, for a request that turned out not to count. It
   * gives back into the very windows the places were taken from: a window
   * that started later for the same key is not touched. A second call does
   * nothing, and neither does a call when nothing was taken.
   */
  giveBack(): void;
}

/** More windows than this never run in one pool at the same time. */
export const MAX_WINDOWS_PER_POOL = 20_000;

/** A full pool looks for windows that have run out at most this often. */
const SWEEP_EVERY_MS = 1_000;

const OPEN: WindowState = { full: false, retryAfterSeconds: 0 };

function nothingToGiveBack(): void {}

/** Gives one place back into each of these windows, once. */
function giveBackInto(held: Window[]): () => void {
  let given = false;
  return () => {
    if (given) return;
    given = true;
    for (const entry of held) {
      if (entry.count > 0) entry.count -= 1;
    }
  };
}

declare global {
  var __rateLimitPools: Map<string, Pool> | undefined;
}

function poolOf(name: string): Pool {
  globalThis.__rateLimitPools ??= new Map<string, Pool>();
  let pool = globalThis.__rateLimitPools.get(name);
  if (!pool) {
    pool = { windows: new Map<string, Window>(), shared: null, sweptAt: 0 };
    globalThis.__rateLimitPools.set(name, pool);
  }
  return pool;
}

function hasRoom(pool: Pool, now: number): boolean {
  if (pool.windows.size < MAX_WINDOWS_PER_POOL) return true;
  if (now >= pool.sweptAt && now - pool.sweptAt < SWEEP_EVERY_MS) return false;
  pool.sweptAt = now;
  for (const [id, entry] of pool.windows) {
    if (entry.resetAt <= now) pool.windows.delete(id);
  }
  return pool.windows.size < MAX_WINDOWS_PER_POOL;
}

/**
 * The running window `id` counts in: its own, or else the pool's shared one
 * for as long as that runs. Null when `id` has no running window: the next
 * try starts one.
 */
function running(pool: Pool, id: string, now: number): Window | null {
  const own = pool.windows.get(id);
  if (own) {
    if (own.resetAt > now) return own;
    pool.windows.delete(id);
  }
  if (pool.shared) {
    if (pool.shared.resetAt > now) return pool.shared;
    pool.shared = null;
  }
  return null;
}

function start(pool: Pool, id: string, windowMs: number, now: number): Window {
  const entry: Window = { count: 0, resetAt: now + windowMs };
  if (hasRoom(pool, now)) pool.windows.set(id, entry);
  else pool.shared = entry;
  return entry;
}

function state(entry: Window | null, limit: number, now: number): WindowState {
  if (!entry || entry.count < limit) return OPEN;
  return {
    full: true,
    retryAfterSeconds: Math.max(1, Math.ceil((entry.resetAt - now) / 1000)),
  };
}

/** Is the window of this place full? Counts nothing. */
export function windowState(place: Place, now: number = Date.now()): WindowState {
  if (place.limit <= 0) return OPEN;
  return state(running(poolOf(place.pool), place.id, now), place.limit, now);
}

/**
 * Takes one place in every window, or in none: when one of them is full,
 * the places taken before it are given back and the answer says how long
 * that window still runs.
 */
export function takePlaces(
  places: readonly Place[],
  windowMs: number,
  now: number = Date.now(),
): Taken {
  const held: Window[] = [];
  for (const place of places) {
    if (place.limit <= 0) continue;
    const pool = poolOf(place.pool);
    const entry =
      running(pool, place.id, now) ?? start(pool, place.id, windowMs, now);
    if (entry.count >= place.limit) {
      giveBackInto(held)();
      return {
        taken: false,
        retryAfterSeconds: state(entry, place.limit, now).retryAfterSeconds,
        giveBack: nothingToGiveBack,
      };
    }
    entry.count += 1;
    held.push(entry);
  }
  return { taken: true, retryAfterSeconds: 0, giveBack: giveBackInto(held) };
}

/** Forgets everything. For tests. */
export function resetRateLimits(): void {
  globalThis.__rateLimitPools?.clear();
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
