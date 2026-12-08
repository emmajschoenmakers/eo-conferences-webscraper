import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const workflow = readFileSync(resolve(process.cwd(), ".github/workflows/pages.yml"), "utf8");

describe("GitHub Pages deployment", () => {
  it("deploys after a pull request is merged into main", () => {
    expect(workflow).toMatch(/on:\s+push:\s+branches: \[main\]/);
    expect(workflow).toContain("actions/deploy-pages@v4");
  });

  it("builds all four pages with the repository base path", () => {
    expect(workflow).toContain("bun run build:pages");
    expect(workflow).toContain('GITHUB_PAGES: "true"');
    expect(workflow).toContain("path: dist/client");
  });
});
