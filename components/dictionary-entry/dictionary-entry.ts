// The dictionary entry's speaker: the player's inline audio button (wireClip) on the entry's listen link.
import { enhanceEach } from "../hooks/hooks.ts";
import { wireClip } from "../player/player.ts";

export function listenLabel(term: string): string {
  return `Listen to the pronunciation of ${term}`;
}

// The root is Element | Document | DocumentFragment, not ParentNode: under @cloudflare/workers-types
// an HTMLFormElement does not type as a ParentNode, so a site could not pass its form.
export function enhance(root: Element | Document | DocumentFragment = document): () => void {
  return enhanceEach(root, "dictionary-entry", (entry) => {
    const button = entry.querySelector<HTMLButtonElement>("button[data-cap-part='listen']");
    const link = entry.querySelector<HTMLAnchorElement>("a[data-cap-part='listen-link']");
    if (!button || !link) return;
    return wireClip(button, link);
  });
}
