// The React copy button's press, without React: it copies whether or not the page listens for the outcome.
import assert from "node:assert/strict";
import { test } from "node:test";
import { press } from "../../components/copy/copy.ts";

const recorder = () => {
  const calls = [];
  return {
    calls,
    copy: async (text) => (calls.push(["copy", text]), true),
    shareLink: async (data) => (calls.push(["share", data.url]), "shared"),
  };
};

test("a press copies the text even when no onCopied is given", async () => {
  const r = recorder();
  await press({ text: "https://example.com/p/abc", copy: r.copy, shareLink: r.shareLink });
  assert.deepEqual(r.calls, [["copy", "https://example.com/p/abc"]]);
});

test("a press reads a text function at the press and reports the outcome to onCopied", async () => {
  const r = recorder();
  const seen = [];
  await press({
    text: () => "now",
    copy: r.copy,
    shareLink: r.shareLink,
    onCopied: (ok) => seen.push(ok),
  });
  assert.deepEqual(r.calls, [["copy", "now"]]);
  assert.deepEqual(seen, [true]);
});

test("a share target shares instead of copying, and a canceled share is not a success", async () => {
  const r = recorder();
  const seen = [];
  await press({
    share: { url: "https://example.com" },
    copy: r.copy,
    shareLink: r.shareLink,
    onCopied: (ok) => seen.push(ok),
  });
  await press({
    share: { url: "https://example.com" },
    copy: r.copy,
    shareLink: async () => "canceled",
    onCopied: (ok) => seen.push(ok),
  });
  assert.deepEqual(r.calls, [["share", "https://example.com"]]);
  assert.deepEqual(seen, [true, false]);
});
