export const SITE_ORIGIN = "https://resume.ikr.one";

export const PAGE_ROUTES = {
  landing: "/",
  review: "/review",
  agents: "/agents",
  classic: "/classic",
} as const;

export type PageRouteId = keyof typeof PAGE_ROUTES;

export type PageMetadata = {
  title: string;
  description: string;
  ogTitle: string;
  canonicalPath: string;
};

const LANDING: PageMetadata = {
  title: "Pro-sume — resume review with Jev",
  description:
    "Drop a resume, pick a job lens, and read typed JevScore findings. Hosted MCP at /mcp with no API key.",
  ogTitle: "Pro-sume — resume review with Jev",
  canonicalPath: PAGE_ROUTES.landing,
};

export const PAGE_METADATA: Record<PageRouteId, PageMetadata> = {
  landing: LANDING,
  review: {
    title: "Review studio — Pro-sume",
    description: "PDF-first resume review studio. Jev returns scores and notes; the UI keeps them on the page.",
    ogTitle: "Review studio — Pro-sume",
    canonicalPath: PAGE_ROUTES.review,
  },
  agents: {
    title: "MCP & agents — Pro-sume",
    description:
      "Connect Claude, Cursor, Codex, or any MCP client to hosted /mcp (no key) or local npx with your TypeSafe key.",
    ogTitle: "MCP setup — Pro-sume",
    canonicalPath: PAGE_ROUTES.agents,
  },
  classic: {
    title: "Classic review — Pro-sume",
    description: "Text-first resume review with marked lines and Jev notes.",
    ogTitle: "Classic review — Pro-sume",
    canonicalPath: PAGE_ROUTES.classic,
  },
};

export function normalizePagePath(pathname: string): string {
  const path = pathname.split("?")[0] ?? "/";
  if (path.length > 1 && path.endsWith("/")) {
    return path.slice(0, -1);
  }
  return path || "/";
}

export function routeIdForPath(pathname: string): PageRouteId | undefined {
  const path = normalizePagePath(pathname);
  switch (path) {
    case PAGE_ROUTES.landing:
      return "landing";
    case PAGE_ROUTES.review:
      return "review";
    case PAGE_ROUTES.agents:
      return "agents";
    case PAGE_ROUTES.classic:
      return "classic";
    default:
      return undefined;
  }
}

export function metadataForRoute(route: PageRouteId): PageMetadata {
  return PAGE_METADATA[route];
}

export function metadataForPath(pathname: string): PageMetadata {
  return metadataForRoute(routeIdForPath(pathname) ?? "landing");
}

export function canonicalUrlForPath(path: string): string {
  const normalized = normalizePagePath(path);
  if (normalized === "/") {
    return `${SITE_ORIGIN}/`;
  }
  return `${SITE_ORIGIN}${normalized.startsWith("/") ? normalized : `/${normalized}`}`;
}

function escapeHtml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function replaceTagContent(html: string, pattern: RegExp, value: string): string {
  return html.replace(pattern, `$1${escapeHtml(value)}$2`);
}

export function rewriteHtmlMetadata(html: string, pathname: string): string {
  const meta = metadataForPath(pathname);
  const canonicalUrl = canonicalUrlForPath(meta.canonicalPath);
  let next = html;
  next = replaceTagContent(next, /(<title>)[^<]*(<\/title>)/i, meta.title);
  next = replaceTagContent(
    next,
    /(<meta\s+name="description"\s+content=")[^"]*(")/i,
    meta.description,
  );
  next = replaceTagContent(next, /(<link\s+rel="canonical"\s+href=")[^"]*(")/i, canonicalUrl);
  next = replaceTagContent(next, /(<meta\s+property="og:url"\s+content=")[^"]*(")/i, canonicalUrl);
  next = replaceTagContent(next, /(<meta\s+property="og:title"\s+content=")[^"]*(")/i, meta.ogTitle);
  next = replaceTagContent(
    next,
    /(<meta\s+property="og:description"\s+content=")[^"]*(")/i,
    meta.description,
  );
  next = replaceTagContent(next, /(<meta\s+name="twitter:title"\s+content=")[^"]*(")/i, meta.ogTitle);
  next = replaceTagContent(
    next,
    /(<meta\s+name="twitter:description"\s+content=")[^"]*(")/i,
    meta.description,
  );
  next = next.replace(/("url":\s*")https:\/\/resume\.ikr\.one\/(")/, `$1${canonicalUrl}$2`);
  return next;
}
