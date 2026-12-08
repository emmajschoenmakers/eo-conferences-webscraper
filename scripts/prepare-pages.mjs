import { access, copyFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const outputDirectory = fileURLToPath(new URL("../dist/client/", import.meta.url));
const requiredPages = ["index.html", "calendar/index.html", "map/index.html", "about/index.html"];

for (const page of requiredPages) {
  const file = join(outputDirectory, page);
  try {
    await access(file);
  } catch {
    throw new Error(`GitHub Pages build is missing ${page}`);
  }
}

// GitHub Pages uses this file for an unknown URL. The four real pages already
// have their own index.html files, so direct visits and reloads work normally.
await copyFile(join(outputDirectory, "index.html"), join(outputDirectory, "404.html"));
await writeFile(join(outputDirectory, ".nojekyll"), "");
console.log("GitHub Pages files prepared in dist/client");
