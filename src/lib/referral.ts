/**
 * Partner referrals (Dub).
 *
 * A partner link redirects to this site with `?dub_id=<click id>`. The id is
 * carried in two ways:
 *
 * - Always, for this visit: every link to the app (web.synaplan.com) gets
 *   `dub_id` added when it is opened, so a sign-up in the same visit is
 *   credited to the partner. Nothing is stored for that.
 * - With consent only: after the visitor agrees in the cookie notice, the id
 *   is kept for 90 days in a first-party cookie for the parent domain, which
 *   the app reads when the person signs up later.
 */

export const REFERRAL_PARAM = "dub_id";
export const REFERRAL_COOKIE = "dub_id";
export const REFERRAL_COOKIE_MAX_AGE_SECONDS = 90 * 24 * 60 * 60;

/** The host of the app whose links carry the click id. */
export const APP_HOST = "web.synaplan.com";

/** The parent domain the cookie is written for, so the app can read it. */
const SITE_DOMAIN = "synaplan.com";

const CLICK_ID = /^[A-Za-z0-9_-]{6,64}$/;

export function parseClickId(value: string | null | undefined): string | null {
  const trimmed = value?.trim() ?? "";
  return CLICK_ID.test(trimmed) ? trimmed : null;
}

/** `.synaplan.com` on this site and its subdomains; no domain (this host only) elsewhere. */
export function referralCookieDomain(hostname: string): string | undefined {
  return hostname === SITE_DOMAIN || hostname.endsWith(`.${SITE_DOMAIN}`) ? `.${SITE_DOMAIN}` : undefined;
}

export function referralCookie(clickId: string, hostname: string, secure: boolean): string {
  const domain = referralCookieDomain(hostname);
  return [
    `${REFERRAL_COOKIE}=${clickId}`,
    "Path=/",
    `Max-Age=${REFERRAL_COOKIE_MAX_AGE_SECONDS}`,
    "SameSite=Lax",
    ...(domain ? [`Domain=${domain}`] : []),
    ...(secure ? ["Secure"] : []),
  ].join("; ");
}

/** The strings that delete the cookie, for the parent domain and for this host. */
export function expiredReferralCookies(hostname: string): string[] {
  const domain = referralCookieDomain(hostname);
  const base = `${REFERRAL_COOKIE}=; Path=/; Max-Age=0; SameSite=Lax`;
  return domain ? [`${base}; Domain=${domain}`, base] : [base];
}

export function hasReferralCookie(cookieHeader: string): boolean {
  return cookieHeader.split(";").some((part) => part.trim().startsWith(`${REFERRAL_COOKIE}=`));
}

/** The address without `dub_id`, or null when it carries none. */
export function withoutClickId(href: string): string | null {
  const url = new URL(href);
  if (!url.searchParams.has(REFERRAL_PARAM)) return null;
  url.searchParams.delete(REFERRAL_PARAM);
  return `${url.pathname}${url.search}${url.hash}`;
}

/** An app link with the click id added; any other link unchanged. */
export function withClickId(href: string, clickId: string): string {
  let url: URL;
  try {
    url = new URL(href);
  } catch {
    return href;
  }
  if (url.hostname !== APP_HOST || url.protocol !== "https:") return href;
  url.searchParams.set(REFERRAL_PARAM, clickId);
  return url.toString();
}
