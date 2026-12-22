import { SITE_ROUTES, type SiteRouteId } from "./routes.ts";
import { SITE_ORIGIN } from "./site-links.ts";

export type PageMetadata = {
  title: string;
  description: string;
  ogTitle: string;
  canonicalPath: string;
};

const DEFAULT: PageMetadata = {
  title: "Pro-sume — resume review with Jev",
  description:
    "Drop a resume, pick a job lens, and read typed JevScore findings on the page. Hosted MCP available without an API key.",
  ogTitle: "Pro-sume — resume review with Jev",
  canonicalPath: SITE_ROUTES.landing,
};

const BY_ROUTE: Partial<Record<SiteRouteId, PageMetadata>> = {
  landing: DEFAULT,
  review: {
    title: "Review studio — Pro-sume",
    description: "PDF-first resume review studio. Jev returns scores and notes; the UI keeps them on the page.",
    ogTitle: "Review studio — Pro-sume",
    canonicalPath: SITE_ROUTES.review,
  },
  agents: {
    title: "MCP & agents — Pro-sume",
    description:
      "Connect Claude, Cursor, Codex, or any MCP client to hosted /mcp (no key) or local npx with your TypeSafe key.",
    ogTitle: "MCP setup — Pro-sume",
    canonicalPath: SITE_ROUTES.agents,
  },
  classic: {
    title: "Classic review — Pro-sume",
    description: "Text-first resume review with marked lines and Jev notes.",
    ogTitle: "Classic review — Pro-sume",
    canonicalPath: SITE_ROUTES.classic,
  },
};

export function canonicalUrlForPath(path: string): string {
  if (path === "/" || path === "") {
    return `${SITE_ORIGIN}/`;
  }
  return `${SITE_ORIGIN}${path.startsWith("/") ? path : `/${path}`}`;
}

export function metadataForRoute(route: SiteRouteId): PageMetadata {
  return BY_ROUTE[route] ?? DEFAULT;
}

function upsertMeta(selector: string, attributes: Record<string, string>, content: string): void {
  const existing = window.document.querySelector(selector);
  if (existing) {
    existing.setAttribute("content", content);
    return;
  }
  const meta = window.document.createElement("meta");
  for (const [name, value] of Object.entries(attributes)) {
    meta.setAttribute(name, value);
  }
  meta.setAttribute("content", content);
  window.document.head.appendChild(meta);
}

function upsertCanonical(href: string): void {
  const existing = window.document.querySelector('link[rel="canonical"]');
  if (existing) {
    existing.setAttribute("href", href);
    return;
  }
  const link = window.document.createElement("link");
  link.setAttribute("rel", "canonical");
  link.setAttribute("href", href);
  window.document.head.appendChild(link);
}

export function applyPageMetadata(meta: PageMetadata): void {
  if (typeof window === "undefined") {
    return;
  }
  const canonicalUrl = canonicalUrlForPath(meta.canonicalPath);
  window.document.title = meta.title;
  upsertMeta('meta[name="description"]', { name: "description" }, meta.description);
  upsertMeta('meta[property="og:title"]', { property: "og:title" }, meta.ogTitle);
  upsertMeta('meta[property="og:description"]', { property: "og:description" }, meta.description);
  upsertMeta('meta[property="og:url"]', { property: "og:url" }, canonicalUrl);
  upsertCanonical(canonicalUrl);
}
