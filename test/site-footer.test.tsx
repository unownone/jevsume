/**
 * @vitest-environment jsdom
 */
import { afterEach, describe, expect, it } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import { SiteFooter } from "../src/components/SiteFooter.tsx";
import {
  AGENTS_PATH,
  AUTHOR_NAME,
  AUTHOR_URL,
  GITHUB_PROFILE_URL,
  GITHUB_REPO_URL,
  HIRE_A_CAT_URL,
  JOBOS_URL,
  MCP_PATH,
  RESUME_AI_URL,
  SPONSOR_URL,
} from "../src/lib/site-links.ts";

afterEach(() => {
  cleanup();
});

describe("site footer links", () => {
  it("points at the project repo, profile, agents page, MCP endpoint, and GitHub Sponsors", () => {
    expect(GITHUB_REPO_URL).toBe("https://github.com/unownone/jevsume");
    expect(GITHUB_PROFILE_URL).toBe("https://github.com/unownone");
    expect(SPONSOR_URL).toBe("https://github.com/sponsors/unownone");
    expect(MCP_PATH).toBe("/mcp");
    expect(AGENTS_PATH).toBe("/agents");
    expect(AUTHOR_NAME).toBe("Imon Kalyan Roy");
    expect(AUTHOR_URL).toBe("https://ikr.one/");
    expect(JOBOS_URL).toBe("https://jobs.ikr.one/");
    expect(RESUME_AI_URL).toBe("https://resumes.ikr.one/");
    expect(HIRE_A_CAT_URL).toBe("https://hire-a-cat.com/");
  });

  it("shows Made with love by ikr.one and a GitHub repository link", () => {
    render(<SiteFooter />);
    expect(screen.getByText(/Made with love by/i)).toBeInTheDocument();
    const author = screen.getByRole("link", { name: "ikr.one" });
    expect(author).toHaveAttribute("href", "https://ikr.one/");
    const githubLinks = screen.getAllByRole("link", { name: /GitHub/i });
    expect(githubLinks.some((link) => link.getAttribute("href") === "https://github.com/unownone/jevsume")).toBe(
      true,
    );
  });

  it("links to the owner's other sites with followed anchors", () => {
    render(<SiteFooter />);
    const sites = [
      ["jobOS", "https://jobs.ikr.one/"],
      ["Resume AI", "https://resumes.ikr.one/"],
      ["Hire a Cat", "https://hire-a-cat.com/"],
    ] as const;
    const author = screen.getByRole("link", { name: "ikr.one" });
    expect(author).toHaveAttribute("href", "https://ikr.one/");
    expect(author.getAttribute("rel") ?? "").not.toContain("nofollow");
    for (const [name, href] of sites) {
      const links = screen.getAllByRole("link", { name });
      expect(links.some((link) => link.getAttribute("href") === href)).toBe(true);
      expect(links.every((link) => !link.getAttribute("rel")?.includes("nofollow"))).toBe(true);
    }
  });
});
