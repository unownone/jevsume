import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { canonicalUrlForPath, metadataForRoute } from "../src/lib/site-metadata.ts";

const root = process.cwd();

describe("search metadata and crawl files", () => {
  it("ships a robots.txt that points at the sitemap", () => {
    const robots = readFileSync(path.join(root, "public/robots.txt"), "utf8");
    expect(robots).toContain("User-agent: *");
    expect(robots).toContain("Allow: /");
    expect(robots).toContain("Sitemap: https://resume.ikr.one/sitemap.xml");
    expect(robots).not.toContain("<!doctype html>");
  });

  it("ships a sitemap of public Pro-sume routes", () => {
    const sitemap = readFileSync(path.join(root, "public/sitemap.xml"), "utf8");
    expect(sitemap).toContain("<urlset");
    expect(sitemap).toContain("https://resume.ikr.one/");
    expect(sitemap).toContain("https://resume.ikr.one/review");
    expect(sitemap).toContain("https://resume.ikr.one/agents");
    expect(sitemap).toContain("https://resume.ikr.one/classic");
    expect(sitemap).not.toContain("/mcp");
    expect(sitemap).not.toContain("/api/");
  });

  it("puts canonical, author, and structured data in the HTML shell", () => {
    const html = readFileSync(path.join(root, "index.html"), "utf8");
    expect(html).toContain('<link rel="canonical" href="https://resume.ikr.one/" />');
    expect(html).toContain('<meta name="author" content="Imon Kalyan Roy" />');
    expect(html).toContain('href="https://ikr.one/"');
    expect(html).toContain("Made with love by");
    expect(html).toContain("https://github.com/unownone/jevsume");
    expect(html).toContain("Imon Kalyan Roy");
    expect(html).toContain("application/ld+json");
    expect(html).toContain('"@type": "WebApplication"');
    expect(html).toContain('"name": "Imon Kalyan Roy"');
    expect(html).toContain("Pro-sume — resume review with Jev");
  });

  it("builds production canonical URLs for each public route", () => {
    expect(canonicalUrlForPath("/")).toBe("https://resume.ikr.one/");
    expect(metadataForRoute("review").canonicalPath).toBe("/review");
    expect(canonicalUrlForPath(metadataForRoute("agents").canonicalPath)).toBe(
      "https://resume.ikr.one/agents",
    );
  });
});
