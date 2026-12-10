// What a shortcut looks like to a reader: the key caps, their spoken names, and the registry grouped for the sheet.
// In its own module, apart from the registry (shortcuts.ts), so the registry that every page loads does not carry
// code only the "?" sheet and the command menu use. Both load lazily; a bundler keeps this with them.
import { list } from "./shortcuts.ts";
import { isMac, parseStep, stepsOf, type Shortcut } from "./shortcut-registry.ts";

export function grouped(): Array<{ group: string; items: Shortcut[] }> {
  const out: Array<{ group: string; items: Shortcut[] }> = [];
  for (const s of list()) {
    let g = out.find((x) => x.group === s.group);
    if (!g) {
      g = { group: s.group, items: [] };
      out.push(g);
    }
    g.items.push(s);
  }
  return out;
}

// Keys whose cap is a symbol or a short word, with the name a screen reader says for the symbols.
const CAPS: Record<string, string> = {
  ArrowLeft: "←",
  ArrowRight: "→",
  ArrowUp: "↑",
  ArrowDown: "↓",
  Escape: "Esc",
};
const CAP_NAMES: Record<string, string> = {
  "←": "Left arrow",
  "→": "Right arrow",
  "↑": "Up arrow",
  "↓": "Down arrow",
};

// The spoken name of a key cap drawn as a symbol (an arrow); undefined for a cap that reads as it is.
export function capName(cap: string): string | undefined {
  return CAP_NAMES[cap];
}

// What a key spec looks like on a key cap, one string per step: "Mod+k" is ["Ctrl K"]
// (["⌘ K"] on a Mac), "g o" is ["g", "o"].
export function keyCaps(spec: string): string[] {
  const mac = isMac();
  return stepsOf(spec).map((step) => {
    const c = parseStep(step);
    const names: string[] = [];
    if (c.ctrl || (c.mod && !mac)) names.push("Ctrl");
    if (c.meta || (c.mod && mac)) names.push(mac ? "⌘" : "Meta");
    if (c.alt) names.push(mac ? "⌥" : "Alt");
    const k = CAPS[c.key] ?? (c.key.length === 1 && names.length ? c.key.toUpperCase() : c.key);
    names.push(k);
    return names.join(" ");
  });
}

// The key caps of a shortcut as <kbd> elements: "g o" is two caps, several keys are joined
// with "or".
export function keysFragment(key: string | string[]): DocumentFragment {
  const frag = document.createDocumentFragment();
  const specs = Array.isArray(key) ? key : [key];
  specs.forEach((spec, i) => {
    if (i > 0) frag.append(" or ");
    keyCaps(spec).forEach((cap, j) => {
      if (j > 0) frag.append(" ");
      const k = document.createElement("kbd");
      const name = capName(cap);
      if (name) {
        // The arrow is drawn; its name is what a screen reader says and what a pointer's tooltip shows.
        k.title = name;
        const shown = document.createElement("span");
        shown.setAttribute("aria-hidden", "true");
        shown.textContent = cap;
        const said = document.createElement("span");
        said.className = "cap-sr-only";
        said.textContent = name;
        k.append(shown, said);
      } else k.textContent = cap;
      frag.append(k);
    });
  });
  return frag;
}
