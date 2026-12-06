// The command line's own file walk (bin/cli.mjs) replaced devkit's walkFiles so an app can run it without devkit.
// It must list the same files, in the same order, on a tree with dot names, skipped folders and other extensions.
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { cpSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { extname, join } from "node:path";
import test from "node:test";

import { walkFiles } from "@dustinedwards/devkit/node";
import { walk } from "../../bin/cli.mjs";

test("walk lists what devkit's walkFiles listed", () => {
  const root = mkdtempSync(join(tmpdir(), "cap-walk-"));
  try {
    for (const rel of [
      "a.css",
      "b.txt",
      ".hidden.css",
      "x/y.css",
      "x/z.js",
      "node_modules/m.css",
      ".git/g.css",
      "dist/d.css",
      "x/.dot/e.css",
      "x/deep/er/f.css",
    ]) {
      const path = join(root, rel);
      mkdirSync(join(path, ".."), { recursive: true });
      writeFileSync(path, "");
    }
    const skip = new Set(["node_modules", ".git", "dist"]);
    const exts = [".css", ".js"];
    const expected = walkFiles(root, {
      keep: (name) => !name.startsWith(".") && exts.includes(extname(name)),
      skipDir: (name) => name.startsWith(".") || skip.has(name),
    });
    assert.deepEqual(walk(root, exts), expected);
    assert.equal(expected.length, 4);
    assert.deepEqual(walk(join(root, "missing"), exts), []);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test("token-check runs from a copy of bin/ and tokens/ with no peers installed", () => {
  const root = mkdtempSync(join(tmpdir(), "cap-bare-"));
  try {
    cpSync(new URL("../../bin", import.meta.url), join(root, "bin"), { recursive: true });
    cpSync(new URL("../../tokens", import.meta.url), join(root, "tokens"), { recursive: true });
    writeFileSync(join(root, "x.css"), "a { color: red; }\n");
    const out = spawnSync(
      process.execPath,
      [join(root, "bin/capsomer.mjs"), "token-check", "x.css"],
      {
        cwd: root,
        encoding: "utf8",
      },
    );
    assert.equal(out.status, 0, out.stderr);
    assert.match(out.stdout + out.stderr, /color red; use a color token/);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});
