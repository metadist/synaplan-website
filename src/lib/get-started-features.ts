/**
 * What Synaplan does beyond chat, as `/get-started` lists it below the fold,
 * in that order. A page of this site is a path, never one that
 * `LEGACY_REDIRECTS` sends on; the developer topics link the documentation.
 * The last one, the API, spans the row.
 */
export const GET_STARTED_FEATURES = [
  { key: "rag", href: "/features/documents" },
  { key: "agents", href: "/agents" },
  { key: "code", href: "https://docs.synaplan.com/modules/compute" },
  { key: "connectors", href: "/connect#systems" },
  { key: "mail", href: "/connect" },
  { key: "mcp", href: "https://docs.synaplan.com/mcp" },
  { key: "api", href: "https://docs.synaplan.com/openapi" },
] as const;
