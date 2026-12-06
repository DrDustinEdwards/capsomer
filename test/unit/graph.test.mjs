// The build-time graph: a label can never become markup, and a wire to a box not drawn is left out
// rather than drawn to nowhere.
import assert from "node:assert/strict";
import { test } from "node:test";
import { graphSvg } from "../../components/graph/graph.ts";

test("graphSvg escapes labels and drops wires to boxes it does not draw", () => {
  const svg = graphSvg({
    id: "deps",
    title: "Imports",
    boxes: [
      { id: "a", label: "<a>", href: "/a", lines: [{ tone: "crit", text: "CRAP 31" }] },
      { id: "b", label: "b", href: "/b", ring: true },
    ],
    wires: [
      { from: "a", to: "b" },
      { from: "a", to: "missing" },
      { from: "b", to: "b" },
    ],
  });
  assert.ok(svg.includes("&lt;a&gt;"));
  assert.equal((svg.match(/class="cap-graph-wire"/g) ?? []).length, 1);
  assert.match(svg, /data-tone="crit"/);
  assert.match(svg, />cycle</);
});

test("graphSvg links only a path on this site or an http(s) address", () => {
  const link = (href) =>
    graphSvg({ id: "g", title: "t", boxes: [{ id: "a", label: "a", href }], wires: [] });
  assert.match(link("/a/b"), /<a href="\/a\/b"/);
  // A box may link to a place on the same page, as the code explorer's folders do.
  assert.match(link("#theme-f-src"), /<a href="#theme-f-src"/);
  assert.match(link("https://example.com/x"), /<a href="https:\/\/example.com\/x"/);
  for (const bad of [
    "/\\evil.example",
    "\\\\evil.example",
    "//evil.example",
    "javascript:alert(1)",
    "page.html",
  ])
    assert.doesNotMatch(link(bad), /<a href/, bad);
});
