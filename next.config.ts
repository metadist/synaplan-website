import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";
import { LOCALES, localePrefix } from "./src/i18n/locales";
import { nextConfigLegacyRedirects } from "./src/lib/legacy-redirects";

const withNextIntl = createNextIntlPlugin("./src/i18n/request.ts");

/**
 * Security headers — trust & safety signals for Google Lighthouse Best Practices.
 *
 * Addresses Lighthouse warnings:
 *   ✓ "Ensure CSP is effective against XSS attacks"
 *   ✓ "Ensure proper origin isolation with COOP"
 *   ✓ "Mitigate DOM-based XSS with Trusted Types" (partial)
 */

// Content-Security-Policy — all known production origins hardcoded so the
// CSP is correct in every Docker image regardless of build-time env vars.
const csp = [
  "default-src 'self'",
  [
    "script-src 'self' 'unsafe-inline' 'unsafe-eval'",
    "https://cdn.jsdelivr.net",
    "https://static.cloudflareinsights.com",
    "https://web.synaplan.com",
    "https://www.googletagmanager.com",
    "https://*.googletagmanager.com",
  ].join(" "),
  [
    "style-src 'self' 'unsafe-inline'",
    "https://cdn.jsdelivr.net",
    "https://web.synaplan.com",
  ].join(" "),
  "font-src 'self' data:",
  "img-src 'self' data: blob: https:",
  [
    "connect-src 'self'",
    "https://api.github.com",
    "https://synaplan.com",
    "https://www.synaplan.com",
    "https://web.synaplan.com",
    "wss://web.synaplan.com",
    "https://cdn.jsdelivr.net",
    "https://cloudflareinsights.com",
    "https://www.google-analytics.com",
    "https://*.google-analytics.com",
    "https://analytics.google.com",
    "https://*.analytics.google.com",
    "https://www.googletagmanager.com",
    "https://*.googletagmanager.com",
    "https://www.google.com",
  ].join(" "),
  "frame-src 'none'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
  "upgrade-insecure-requests",
].join("; ");

const securityHeaders = [
  // Prevent MIME-type sniffing
  { key: "X-Content-Type-Options", value: "nosniff" },
  // Clickjacking (legacy fallback — CSP frame-ancestors is the modern standard)
  { key: "X-Frame-Options", value: "DENY" },
  // Referrer privacy
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  // DNS prefetch for performance
  { key: "X-DNS-Prefetch-Control", value: "on" },
  // Permissions policy — disable unused browser features
  {
    key: "Permissions-Policy",
    value: "camera=(), microphone=(), geolocation=(), interest-cohort=()",
  },
  // HSTS — force HTTPS (safe since we use standalone Docker + reverse proxy)
  {
    key: "Strict-Transport-Security",
    value: "max-age=63072000; includeSubDomains; preload",
  },
  // COOP — fixes Lighthouse "Ensure proper origin isolation with COOP" warning.
  // same-origin-allow-popups lets OAuth/Calendly popups work while still isolating
  // cross-origin opener access.
  {
    key: "Cross-Origin-Opener-Policy",
    value: "same-origin-allow-popups",
  },
  // CORP — prevents other origins from loading our resources (e.g. via <img>)
  {
    key: "Cross-Origin-Resource-Policy",
    value: "same-origin",
  },
  // COEP — required for SharedArrayBuffer / high-res timers (future-proofing)
  // Set to "credentialless" so third-party scripts without CORP headers still load
  {
    key: "Cross-Origin-Embedder-Policy",
    value: "credentialless",
  },
  // Content-Security-Policy
  { key: "Content-Security-Policy", value: csp },
];

const nextConfig: NextConfig = {
  /** Minimal Node server bundle – works with `node server.js` and Docker. */
  output: "standalone",

  logging: {
    browserToTerminal: "warn",
  },

  images: {
    formats: ["image/avif", "image/webp"],
    // Optimise remote images from GitHub avatars / CDN if needed later
    remotePatterns: [],
  },

  async headers() {
    return [
      // Uploaded images are meant to be embedded cross-origin (e.g. the RSS feed's
      // cover images shown in the Synaplan app on a different origin). They must
      // therefore send Cross-Origin-Resource-Policy: cross-origin and must NOT
      // inherit the document isolation headers. The catch-all below explicitly
      // excludes this path so its same-origin CORP can't override this rule.
      {
        source: "/uploads/:path*",
        headers: [
          { key: "Cache-Control", value: "public, max-age=31536000, immutable" },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Cross-Origin-Resource-Policy", value: "cross-origin" },
          // Public blog assets — allow any origin to embed/fetch them.
          { key: "Access-Control-Allow-Origin", value: "*" },
        ],
      },
      // JSON/API responses must not send document isolation headers (COEP/CORP/CSP/COOP):
      // some browsers treat them as opaque or block reading the body for same-origin fetch().
      // Excluded from the catch-all below so those headers are not re-added.
      {
        source: "/api/:path*",
        headers: [{ key: "X-Content-Type-Options", value: "nosniff" }],
      },
      {
        // Apply security headers to all other routes. Negative lookahead keeps the
        // /uploads and /api rules above authoritative (Next.js merges headers from
        // every matching source, so a bare /(.*) would re-add CORP: same-origin).
        source: "/((?!api/|uploads/).*)",
        headers: securityHeaders,
      },
    ];
  },

  async redirects() {
    return [
      // Apex (naked) domain → www. Any request that arrives with
      // Host: synaplan.com is 301-redirected to the canonical www host,
      // preserving path and query string. NOTE: this only fires when
      // the apex DNS actually points at this origin (via Cloudflare
      // proxy). The apex must not be parked on a third-party host.
      {
        source: "/:path*",
        has: [{ type: "host", value: "synaplan.com" }],
        destination: "https://www.synaplan.com/:path*",
        permanent: true,
      },
      // Trailing-slash normalisation — avoids duplicate content penalties
      ...LOCALES.map(localePrefix)
        .filter(Boolean)
        .map((prefix) => ({ source: `${prefix}/`, destination: prefix, permanent: true })),
      ...LOCALES.map(localePrefix).map((prefix) => ({
        source: `${prefix}/classic`,
        destination: prefix || "/",
        permanent: true,
      })),
      ...nextConfigLegacyRedirects(),
    ];
  },
};

export default withNextIntl(nextConfig);
