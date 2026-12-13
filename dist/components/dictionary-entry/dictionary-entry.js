// The dictionary entry's speaker: the player's inline audio button (wireClip) on the entry's listen link.
import { enhanceEach } from "../hooks/hooks.js";
import { wireClip } from "../player/player.js";
export function listenLabel(term) {
    return `Listen to the pronunciation of ${term}`;
}
// The root is Element | Document | DocumentFragment, not ParentNode: under @cloudflare/workers-types
// an HTMLFormElement does not type as a ParentNode, so a site could not pass its form.
export function enhance(root = document) {
    return enhanceEach(root, "dictionary-entry", (entry) => {
        const button = entry.querySelector("button[data-cap-part='listen']");
        const link = entry.querySelector("a[data-cap-part='listen-link']");
        if (!button || !link)
            return;
        return wireClip(button, link);
    });
}
