import type { SiteRouteId } from "./routes.ts";
import {
  canonicalUrlForPath,
  metadataForRoute as metadataForPageRoute,
  type PageMetadata,
} from "../../shared/page-metadata.ts";

export type { PageMetadata };
export { canonicalUrlForPath };

export function metadataForRoute(route: SiteRouteId): PageMetadata {
  return metadataForPageRoute(route);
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
  upsertMeta('meta[name="twitter:title"]', { name: "twitter:title" }, meta.ogTitle);
  upsertMeta('meta[name="twitter:description"]', { name: "twitter:description" }, meta.description);
  upsertCanonical(canonicalUrl);
}
