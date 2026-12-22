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
    expect(html).toContain('<meta property="og:type" content="website" />');
    expect(html).toContain('<meta property="og:site_name" content="Pro-sume" />');
    expect(html).toContain('<meta property="og:url" content="https://resume.ikr.one/" />');
    expect(html).toContain('<meta property="og:image" content="https://resume.ikr.one/og-image.png" />');
    expect(html).toContain('<meta property="og:image:width" content="1200" />');
    expect(html).toContain('<meta property="og:image:height" content="630" />');
    expect(html).toContain('<meta property="og:image:type" content="image/png" />');
    expect(html).toContain('<meta property="og:locale" content="en_US" />');
    expect(html).toContain('<meta property="og:image:alt" content="Pro-sume logo with the line Review resume using Jev" />');
    expect(html).toContain('<meta name="twitter:title" content="Pro-sume — resume review with Jev" />');
    expect(html).toContain('<meta name="twitter:image" content="https://resume.ikr.one/og-image.png" />');
    expect(html).toContain('<meta name="twitter:image:alt" content="Pro-sume logo with the line Review resume using Jev" />');
    expect(html).toContain('<link rel="icon" href="/favicon.ico" sizes="any" />');
    expect(html).toContain('href="https://resume.ikr.one/favicon.svg"');
    expect(html).toContain('href="https://resume.ikr.one/apple-touch-icon.png"');
    expect(html).toContain('href="https://ikr.one/"');
    expect(html).toContain("Made with love by");
    expect(html).toContain("https://github.com/unownone/jevsume");
    expect(html).toContain('href="https://jobs.ikr.one/"');
    expect(html).toContain('href="https://resumes.ikr.one/"');
    expect(html).toContain('href="https://hire-a-cat.com/"');
    expect(html).not.toContain("nofollow");
    expect(html).toContain("Imon Kalyan Roy");
    expect(html).toContain("application/ld+json");
    expect(html).toContain('"@type": "WebApplication"');
    expect(html).toContain('"logo"');
    expect(html).toContain("https://resume.ikr.one/apple-touch-icon.png");
    expect(html).toContain('"name": "Imon Kalyan Roy"');
    expect(html).toContain('"url": "https://ikr.one/"');
    expect(html).toContain("Pro-sume — resume review with Jev");
    expect(html).not.toContain('content="/og-image.png"');
  });

  it("builds production canonical URLs for each public route", () => {
    expect(canonicalUrlForPath("/")).toBe("https://resume.ikr.one/");
    expect(metadataForRoute("review").canonicalPath).toBe("/review");
    expect(canonicalUrlForPath(metadataForRoute("agents").canonicalPath)).toBe(
      "https://resume.ikr.one/agents",
    );
  });
});
