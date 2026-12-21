/**
 * Unit tests for the address a per-visitor limit counts by.
 */
import { describe, expect, it } from "vitest";
import { visitorAddress } from "@/lib/visitor-address";

function from(headers: Record<string, string>): string {
  return visitorAddress(new Headers(headers));
}

describe("visitorAddress", () => {
  it("takes the address Cloudflare names", () => {
    expect(
      from({
        "cf-connecting-ip": "203.0.113.9",
        "x-forwarded-for": "198.51.100.1, 172.70.0.5",
      }),
    ).toBe("203.0.113.9");
  });

  it("falls back to the hop our own proxy saw, not to what the caller wrote", () => {
    expect(from({ "x-forwarded-for": "1.2.3.4, 198.51.100.7" })).toBe(
      "198.51.100.7",
    );
    expect(from({ "x-forwarded-for": "198.51.100.7" })).toBe("198.51.100.7");
  });

  it("counts an IPv6 address as its /64", () => {
    const a = from({ "cf-connecting-ip": "2001:db8:12:34:aaaa:bbbb:cccc:1" });
    const b = from({ "cf-connecting-ip": "2001:0DB8:0012:0034::2" });
    expect(a).toBe("2001:db8:12:34::/64");
    expect(b).toBe(a);
    expect(from({ "cf-connecting-ip": "2001:db8:12:35::2" })).not.toBe(a);
    expect(from({ "cf-connecting-ip": "2001:db8::1" })).toBe("2001:db8:0:0::/64");
    expect(from({ "cf-connecting-ip": "::1" })).toBe("0:0:0:0::/64");
  });

  it("reads an IPv4 address written inside IPv6 as IPv4", () => {
    expect(from({ "cf-connecting-ip": "::ffff:203.0.113.9" })).toBe("203.0.113.9");
  });

  it("puts every caller without a usable address into one bucket", () => {
    expect(from({})).toBe("unknown");
    expect(from({ "cf-connecting-ip": "not-an-address" })).toBe("unknown");
    expect(from({ "cf-connecting-ip": "999.1.1.1" })).toBe("unknown");
    expect(from({ "cf-connecting-ip": "1:2:3:4:5:6:7:8:9" })).toBe("unknown");
    expect(from({ "cf-connecting-ip": "1::2::3" })).toBe("unknown");
    expect(from({ "x-forwarded-for": "" })).toBe("unknown");
  });

  it("does not let odd spellings make new buckets", () => {
    expect(from({ "cf-connecting-ip": " 203.0.113.9 " })).toBe("203.0.113.9");
    expect(from({ "cf-connecting-ip": "203.000.113.009" })).toBe("203.0.113.9");
    expect(from({ "cf-connecting-ip": "[2001:db8:12:34::1]" })).toBe(
      "2001:db8:12:34::/64",
    );
  });
});
