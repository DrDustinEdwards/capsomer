// The scope chip's behavior for a page with no React: choosing submits the form at once, and the
// Show button (there for a page with no script) is hidden. React's ScopeChip does the same itself.

import { enhanceEach } from "../hooks/hooks.ts";

export function enhance(root: ParentNode = document): () => void {
  return enhanceEach(root, "scope-chip", (el) => {
    const form = el as HTMLFormElement;
    const select = form.querySelector<HTMLSelectElement>("select");
    if (!select) return;
    const change = () => form.requestSubmit();
    select.addEventListener("change", change);
    return () => {
      select.removeEventListener("change", change);
    };
  });
}
