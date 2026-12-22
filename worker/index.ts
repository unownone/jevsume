import { rewriteHtmlMetadata, routeIdForPath } from "../shared/page-metadata.ts";
import { createApp } from "./app.ts";

const app = createApp();

type WorkerEnv = CloudflareBindings & {
  ASSETS?: Fetcher;
};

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
    const page = await servePageHtml(request, env);
    if (page) {
      return page;
    }
    return app.fetch(request, env, ctx);
  },
} satisfies ExportedHandler<WorkerEnv>;
