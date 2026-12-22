import { rewriteHtmlMetadata, routeIdForPath } from "../shared/page-metadata.ts";
import { createApp } from "./app.ts";

const app = createApp();

type WorkerEnv = CloudflareBindings & {
  ASSETS?: Fetcher;
};

const FAVICON_ICO_PATH = "/favicon.ico";
const FAVICON_ICO_TYPE = "image/x-icon";

function looksLikeHtml(bytes: ArrayBuffer, contentType: string | null): boolean {
  if (contentType?.toLowerCase().includes("text/html")) {
    return true;
  }
  const head = new TextDecoder().decode(bytes.slice(0, 64)).trimStart().toLowerCase();
  return head.startsWith("<!doctype html") || head.startsWith("<html");
}

async function serveFaviconIco(request: Request, env: WorkerEnv): Promise<Response | undefined> {
  const url = new URL(request.url);
  if (url.pathname !== FAVICON_ICO_PATH) {
    return undefined;
  }
  if (!env.ASSETS) {
    return new Response("Favicon not found", { status: 404 });
  }
  const asset = await env.ASSETS.fetch(
    new Request(new URL(FAVICON_ICO_PATH, url.origin), {
      method: request.method,
      headers: request.headers,
      redirect: "follow",
    }),
  );
  if (asset.status === 304) {
    const headers = new Headers(asset.headers);
    headers.set("content-type", FAVICON_ICO_TYPE);
    return new Response(null, {
      status: 304,
      headers,
    });
  }
  const bytes = await asset.arrayBuffer();
  if (!asset.ok || looksLikeHtml(bytes, asset.headers.get("content-type"))) {
    return new Response("Favicon not found", { status: 404 });
  }
  const headers = new Headers(asset.headers);
  headers.set("content-type", FAVICON_ICO_TYPE);
  return new Response(bytes, {
    status: 200,
    headers,
  });
}

async function servePageHtml(request: Request, env: WorkerEnv): Promise<Response | undefined> {
  const url = new URL(request.url);
  if (!routeIdForPath(url.pathname) || !env.ASSETS) {
    return undefined;
  }
  const shell = await env.ASSETS.fetch(
    new Request(new URL("/", url.origin), {
      headers: request.headers,
      redirect: "follow",
    }),
  );
  if (!shell.ok) {
    return shell;
  }
  const html = rewriteHtmlMetadata(await shell.text(), url.pathname);
  const headers = new Headers(shell.headers);
  headers.set("content-type", "text/html; charset=utf-8");
  return new Response(html, {
    status: 200,
    headers,
  });
}

export default {
  async fetch(request, env, ctx) {
    const favicon = await serveFaviconIco(request, env);
    if (favicon) {
      return favicon;
    }
    const page = await servePageHtml(request, env);
    if (page) {
      return page;
    }
    return app.fetch(request, env, ctx);
  },
} satisfies ExportedHandler<WorkerEnv>;
