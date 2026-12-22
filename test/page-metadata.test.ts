import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import {
  canonicalUrlForPath,
  metadataForPath,
  rewriteHtmlMetadata,
} from "../shared/page-metadata.ts";

const shell = readFileSync(path.join(process.cwd(), "index.html"), "utf8");

describe("public page metadata", () => {
  it("keeps distinct titles and canonical URLs for each public route", () => {
    expect(metadataForPath("/").title).toBe("Pro-sume — resume review with Jev");
    expect(canonicalUrlForPath("/")).toBe("https://resume.ikr.one/");
    expect(metadataForPath("/review").title).toBe("Review studio — Pro-sume");
    expect(canonicalUrlForPath("/review")).toBe("https://resume.ikr.one/review");
    expect(metadataForPath("/agents").title).toBe("MCP & agents — Pro-sume");
    expect(canonicalUrlForPath("/agents/")).toBe("https://resume.ikr.one/agents");
    expect(metadataForPath("/classic").title).toBe("Classic review — Pro-sume");
    expect(canonicalUrlForPath("/classic")).toBe("https://resume.ikr.one/classic");
  });

  it("rewrites the HTML shell so subpage titles and canonicals match the route", () => {
    const review = rewriteHtmlMetadata(shell, "/review");
    expect(review).toContain("<title>Review studio — Pro-sume</title>");
    expect(review).toContain('<link rel="canonical" href="https://resume.ikr.one/review" />');
    expect(review).toContain('<meta property="og:url" content="https://resume.ikr.one/review" />');
    expect(review).toContain('<meta property="og:title" content="Review studio — Pro-sume" />');
    expect(review).toContain('"url": "https://resume.ikr.one/review"');
    expect(review).toContain("Made with love by");
    expect(review).toContain("https://github.com/unownone/jevsume");
    expect(review).toContain("https://jobs.ikr.one/");
    expect(review).toContain("https://resumes.ikr.one/");
    expect(review).toContain("https://hire-a-cat.com/");
    expect(review).toContain('<link rel="icon" href="/favicon.ico" sizes="any" />');

    const agents = rewriteHtmlMetadata(shell, "/agents");
    expect(agents).toContain("<title>MCP &amp; agents — Pro-sume</title>");
    expect(agents).toContain('<link rel="canonical" href="https://resume.ikr.one/agents" />');
  });
});
