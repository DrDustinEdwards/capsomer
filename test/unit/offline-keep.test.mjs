// Removing the last kept page unregisters only the worker that this cache registered: the same file under
// another ?cache= or another scope belongs to another kept set and stays.
import assert from "node:assert/strict";
import { test } from "node:test";
import { remove } from "../../components/offline-keep/offline-keep.ts";

const ORIGIN = "https://example.com";

function fake(registrations) {
  const stores = new Map();
  globalThis.location = new URL(`${ORIGIN}/page/`);
  globalThis.caches = {
    open: async (name) => {
      if (!stores.has(name)) stores.set(name, new Map());
      const store = stores.get(name);
      return {
        put: async (k, v) => store.set(k, v),
        delete: async (k) => store.delete(k),
        keys: async () => [...store.keys()],
        match: async (k) => store.get(k),
      };
    },
    delete: async (name) => stores.delete(name),
  };
  const gone = [];
  Object.defineProperty(globalThis, "navigator", {
    configurable: true,
    value: {
      serviceWorker: {
        getRegistrations: async () =>
          registrations.map((r) => ({
            active: { scriptURL: `${ORIGIN}${r.script}` },
            scope: `${ORIGIN}${r.scope}`,
            unregister: async () => gone.push(r.script + "@" + r.scope),
          })),
      },
    },
  });
  return gone;
}

test("remove unregisters the worker of this cache and scope, not one with the same file name", async () => {
  const gone = fake([
    { script: "/sw.js?cache=kept-a", scope: "/" },
    { script: "/sw.js?cache=other", scope: "/" },
    { script: "/sw.js?cache=kept-a", scope: "/docs/" },
  ]);
  await remove({ worker: "/sw.js", scope: "/", cache: "kept-a", page: "/page/" });
  assert.deepEqual(gone, ["/sw.js?cache=kept-a@/"]);
});
