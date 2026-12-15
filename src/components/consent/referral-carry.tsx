"use client";

import { useEffect, useSyncExternalStore } from "react";
import {
  getConsentUiServerSnapshot,
  getConsentUiSnapshot,
  subscribeConsentUi,
} from "@/components/consent/consent-ui";
import {
  expiredReferralCookies,
  hasReferralCookie,
  parseClickId,
  referralCookie,
  REFERRAL_PARAM,
  withClickId,
  withoutClickId,
} from "@/lib/referral";

/** The click id of this visit. Kept in memory: it survives page changes in the site, not a reload. */
let clickId: string | null = null;

/**
 * Carries a partner referral (`?dub_id=`) to the app. Renders nothing.
 *
 * Without consent the id lives in memory only and is added to links to the
 * app when they are opened. With consent it is also kept in a 90-day cookie
 * for the parent domain; declining, or a choice that expired, removes it.
 */
export function ReferralCarry() {
  const snapshot = useSyncExternalStore(subscribeConsentUi, getConsentUiSnapshot, getConsentUiServerSnapshot);
  const choice = snapshot.slice(0, snapshot.lastIndexOf(":"));

  useEffect(() => {
    const found = parseClickId(new URL(window.location.href).searchParams.get(REFERRAL_PARAM));
    if (found) clickId = found;
    // A shared address must not carry someone else's referral.
    const clean = withoutClickId(window.location.href);
    if (clean !== null) window.history.replaceState(window.history.state, "", clean);

    const decorate = (event: MouseEvent) => {
      if (!clickId || !(event.target instanceof Element)) return;
      const anchor = event.target.closest("a[href]");
      if (!(anchor instanceof HTMLAnchorElement)) return;
      const next = withClickId(anchor.href, clickId);
      if (next !== anchor.href) anchor.href = next;
    };
    document.addEventListener("click", decorate, true);
    document.addEventListener("auxclick", decorate, true);
    return () => {
      document.removeEventListener("click", decorate, true);
      document.removeEventListener("auxclick", decorate, true);
    };
  }, []);

  useEffect(() => {
    if (choice === "pending") return;
    const { hostname, protocol } = window.location;
    if (choice === "granted") {
      if (clickId) document.cookie = referralCookie(clickId, hostname, protocol === "https:");
      return;
    }
    if (!hasReferralCookie(document.cookie)) return;
    for (const expired of expiredReferralCookies(hostname)) document.cookie = expired;
  }, [choice]);

  return null;
}
