/**
 * The try-chat's limits that only the server knows. The limit per browser
 * session (a signed cookie) is in demo-chat-config.ts; a new cookie starts
 * that one again, so these two count across cookies.
 *
 * Both are sized far above normal use, so a visitor meets them only during
 * a flood. Someone who does sees the same panel as after a finished demo,
 * with the way on to web.synaplan.com.
 */
import { limitFromEnv } from "@/lib/rate-limit";

export const DEMO_CHAT_WINDOW_MS = 60 * 60 * 1000;

/**
 * Messages per hour from one connection, over all its browser sessions.
 * Many people can share one address (an office, a campus, a mobile
 * network), so this is ten full demos an hour. 0 switches it off.
 */
export function demoChatConnectionLimit(): number {
  return limitFromEnv("DEMO_CHAT_IP_LIMIT", 100);
}

/**
 * Messages per hour for the whole site: the ceiling on what a flood can
 * cost, whatever addresses it comes from. 0 switches it off.
 */
export function demoChatSiteLimit(): number {
  return limitFromEnv("DEMO_CHAT_SITE_LIMIT", 600);
}
