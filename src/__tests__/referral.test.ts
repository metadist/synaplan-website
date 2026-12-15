import { describe, expect, it } from "vitest";

import {
  expiredReferralCookies,
  hasReferralCookie,
  parseClickId,
  referralCookie,
  referralCookieDomain,
  withClickId,
  withoutClickId,
} from "@/lib/referral";

describe("a partner click id", () => {
  it("is kept only when it is a short URL-safe id", () => {
    expect(parseClickId(" Rk4jQnU2tV9xLb1A ")).toBe("Rk4jQnU2tV9xLb1A");
    expect(parseClickId("short")).toBeNull();
    expect(parseClickId("a".repeat(65))).toBeNull();
    expect(parseClickId("<script>")).toBeNull();
    expect(parseClickId(null)).toBeNull();
  });

  it("leaves the address and keeps every other parameter", () => {
    expect(withoutClickId("https://www.synaplan.com/get-started?dub_id=Rk4jQnU2tV9xLb1A&utm_source=x#plans")).toBe(
      "/get-started?utm_source=x#plans",
    );
    expect(withoutClickId("https://www.synaplan.com/get-started")).toBeNull();
  });

  it("is added to links to the app only", () => {
    const id = "Rk4jQnU2tV9xLb1A";
    expect(withClickId("https://web.synaplan.com/start?plan=CORE", id)).toBe(
      "https://web.synaplan.com/start?plan=CORE&dub_id=Rk4jQnU2tV9xLb1A",
    );
    expect(withClickId("https://www.synaplan.com/pricing", id)).toBe("https://www.synaplan.com/pricing");
    expect(withClickId("http://web.synaplan.com/start", id)).toBe("http://web.synaplan.com/start");
    expect(withClickId("https://web.synaplan.com.evil.example/start", id)).toBe(
      "https://web.synaplan.com.evil.example/start",
    );
    expect(withClickId("not a url", id)).toBe("not a url");
  });
});

describe("the referral cookie", () => {
  it("is written for the parent domain on synaplan.com, for 90 days", () => {
    expect(referralCookieDomain("www.synaplan.com")).toBe(".synaplan.com");
    expect(referralCookieDomain("synaplan.com")).toBe(".synaplan.com");
    expect(referralCookieDomain("notsynaplan.com")).toBeUndefined();
    expect(referralCookieDomain("localhost")).toBeUndefined();
    expect(referralCookie("Rk4jQnU2tV9xLb1A", "www.synaplan.com", true)).toBe(
      "dub_id=Rk4jQnU2tV9xLb1A; Path=/; Max-Age=7776000; SameSite=Lax; Domain=.synaplan.com; Secure",
    );
    expect(referralCookie("Rk4jQnU2tV9xLb1A", "localhost", false)).toBe(
      "dub_id=Rk4jQnU2tV9xLb1A; Path=/; Max-Age=7776000; SameSite=Lax",
    );
  });

  it("is removed for the parent domain and for this host", () => {
    expect(expiredReferralCookies("www.synaplan.com")).toEqual([
      "dub_id=; Path=/; Max-Age=0; SameSite=Lax; Domain=.synaplan.com",
      "dub_id=; Path=/; Max-Age=0; SameSite=Lax",
    ]);
    expect(hasReferralCookie("a=1; dub_id=Rk4jQnU2tV9xLb1A")).toBe(true);
    expect(hasReferralCookie("a=1; not_dub_id=x")).toBe(false);
  });
});
