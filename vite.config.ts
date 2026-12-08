// @lovable.dev/vite-tanstack-config already includes the following — do NOT add them manually
// or the app will break with duplicate plugins:
//   - TanStack devtools (dev-only, first), tanstackStart, viteReact, tailwindcss, tsConfigPaths,
//     nitro (build-only using cloudflare as a default target), VITE_* env injection, @ path alias,
//     React/TanStack dedupe, error logger plugins, and sandbox detection (port/host/strictPort).
// Never set ssr.external or resolve.external: the Worker has no runtime module resolution, so
// the build fails. Never add compression (compressPublicAssets, vite-plugin-compression):
// hosting already compresses at the edge.
// You can pass additional config via defineConfig({ vite: { ... }, etc... }) if needed.
import { defineConfig } from "@lovable.dev/vite-tanstack-config";

const isGitHubPages = process.env["GITHUB_PAGES"] === "true";
const repositoryBasePath = "/eo-conferences-webscraper";

export default defineConfig({
  // The Lovable preview stays at /; GitHub Pages serves this repository below
  // /eo-conferences-webscraper/. Both asset URLs and router links use this base.
  vite: { base: isGitHubPages ? `${repositoryBasePath}/` : "/" },
  // GitHub Pages needs plain HTML files only, so its build skips the server bundle.
  ...(isGitHubPages ? { nitro: false as const } : {}),
  tanstackStart: {
    // Redirect TanStack Start's bundled server entry to src/server.ts (our SSR error wrapper).
    // nitro/vite builds from this
    server: { entry: "server" },
    ...(isGitHubPages ? { router: { basepath: repositoryBasePath } } : {}),
    pages: [{ path: "/" }, { path: "/calendar" }, { path: "/map" }, { path: "/about" }],
    prerender: { enabled: true, autoStaticPathsDiscovery: false },
  },
});
