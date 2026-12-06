// What the capsomer command line shares: the package root, the flags, the sizes, the file walk, the components and git.
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, extname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { gzipSync } from "node:zlib";
import { inlineCss } from "./build.mjs";

export const PKG = resolve(dirname(fileURLToPath(import.meta.url)), "..");
export const args = process.argv.slice(2);
export const flag = (name, fallback) => {
  const i = args.indexOf(`--${name}`);
  return i >= 0 && args[i + 1] && !args[i + 1].startsWith("--") ? args[i + 1] : fallback;
};
export const KB = 1024;
export const kb = (n) => `${(n / KB).toFixed(1)} KB`;
export const gz = (buf) => gzipSync(buf, { level: 9 }).length;
export const readJsonFile = (p) => JSON.parse(readFileSync(p, "utf8").replace(/^\uFEFF/, ""));

const SKIP_DIRS = new Set([
  "node_modules",
  ".git",
  "dist",
  "build",
  "site-dist",
  "test-results",
  "playwright-report",
  ".wrangler",
  ".react-router",
  "coverage",
]);

// The files under a directory with one of the extensions, skipping dot names and SKIP_DIRS; none for a missing directory.
// Written here, not taken from devkit: an app runs report and token-check from the installed package without devkit.
export function walk(dir, exts) {
  if (!existsSync(dir)) return [];
  const out = [];
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) {
      if (!entry.name.startsWith(".") && !SKIP_DIRS.has(entry.name)) out.push(...walk(full, exts));
    } else if (!entry.name.startsWith(".") && exts.includes(extname(entry.name))) out.push(full);
  }
  return out;
}

// Only the repo's own commands read component pages, so Prelum (an optional peer) loads here, not at the top.
export function components(root) {
  const { frontmatter } = createRequire(import.meta.url)(
    "@drdustinedwards/site-helpers/frontmatter",
  );
  const dir = join(root, "components");
  if (!existsSync(dir)) return [];
  return readdirSync(dir, { withFileTypes: true })
    .filter((d) => d.isDirectory() && existsSync(join(dir, d.name, `${d.name}.md`)))
    .map((d) => {
      const css = join(dir, d.name, `${d.name}.css`);
      const rootClass = existsSync(css)
        ? (inlineCss(css).match(/\.(cap-[\w-]+)/)?.[1] ?? null)
        : null;
      return {
        name: d.name,
        dir: join(dir, d.name),
        rootClass,
        ...frontmatter(readFileSync(join(dir, d.name, `${d.name}.md`), "utf8")).data,
      };
    });
}

export function git(argsList, cwd) {
  try {
    return execFileSync("git", argsList, {
      cwd,
      encoding: "utf8",
      stdio: ["ignore", "pipe", "ignore"],
    }).trim();
  } catch {
    return null;
  }
}

// Raw design values in an app's CSS (tokens/token-check.mjs rawValues: every kind, with the token to use).
// Generated files and Capsomer's own token files are skipped.
