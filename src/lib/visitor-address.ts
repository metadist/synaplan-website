/**
 * The address a limit counts a visitor by.
 *
 * The site sits behind Cloudflare and a local reverse proxy. Cloudflare
 * writes the visitor's address into CF-Connecting-IP and replaces whatever a
 * browser sent there. Without that header the last entry of X-Forwarded-For
 * is the hop our own proxy saw; entries before it come from the caller.
 *
 * A caller who reaches the server without Cloudflare can write the header
 * themselves. A limit per visitor is therefore never the only brake: the
 * admin login also counts per account, the try-chat also has a ceiling for
 * the whole site.
 *
 * An IPv6 address counts as its /64, because one subscriber or one server
 * holds a whole /64.
 */

const IPV4 = /^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/;
const IPV6_CHARS = /^[0-9a-f:]+$/;
const UNKNOWN = "unknown";

function ipv4Key(value: string): string | null {
  const match = IPV4.exec(value);
  if (!match) return null;
  const parts = match.slice(1).map(Number);
  return parts.every((part) => part <= 255) ? parts.join(".") : null;
}

/** The first four groups of an IPv6 address, written out in full. */
function ipv6NetworkKey(value: string): string | null {
  const text = value.toLowerCase().replace(/%.*$/, "");
  if (!text.includes(":") || !IPV6_CHARS.test(text)) return null;
  const halves = text.split("::");
  if (halves.length > 2) return null;
  const head = halves[0] ? halves[0].split(":") : [];
  const tail = halves.length === 2 && halves[1] ? halves[1].split(":") : [];
  const missing = 8 - head.length - tail.length;
  if (halves.length === 1 ? missing !== 0 : missing < 1) return null;
  const groups = [...head, ...Array<string>(missing).fill("0"), ...tail];
  if (groups.some((group) => group.length === 0 || group.length > 4)) return null;
  return (
    groups
      .slice(0, 4)
      .map((group) => group.replace(/^0+(?=.)/, ""))
      .join(":") + "::/64"
  );
}

function addressKey(raw: string | null | undefined): string | null {
  const value = raw?.trim().replace(/^\[|\]$/g, "");
  if (!value) return null;
  // An IPv4 address written inside IPv6 (::ffff:203.0.113.9) is that IPv4 address.
  const mapped = /^::ffff:(\d{1,3}(?:\.\d{1,3}){3})$/i.exec(value);
  return ipv4Key(mapped ? mapped[1] : value) ?? ipv6NetworkKey(value);
}

/** The key a per-visitor limit counts by. Every caller without an address shares one key. */
export function visitorAddress(headers: Headers): string {
  const fromCloudflare = addressKey(headers.get("cf-connecting-ip"));
  if (fromCloudflare) return fromCloudflare;
  const hops = headers.get("x-forwarded-for")?.split(",") ?? [];
  return addressKey(hops[hops.length - 1]) ?? UNKNOWN;
}
