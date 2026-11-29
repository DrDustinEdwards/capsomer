// A banner's Dismiss button. The rest of a banner is CSS.

import { enhanceEach } from "../hooks/hooks.ts";

// Hides a banner and, if focus was inside, moves it to the page's main region (made focusable), so focus is never left on nothing.
export function dismissBanner(banner: HTMLElement): void {
  const hadFocus = banner.contains(document.activeElement);
  banner.hidden = true;
  if (hadFocus) focusMain(banner);
}

// The focus move, shared with the React Banner, whose Dismiss removes the banner instead.
export function focusMain(banner: Element): void {
  const main = banner.closest("main") ?? document.querySelector("main");
  if (!main) return;
  if (!main.hasAttribute("tabindex")) main.setAttribute("tabindex", "-1");
  (main as HTMLElement).focus();
}

export function enhance(root: ParentNode = document): () => void {
  return enhanceEach(root, "banner", (banner) => {
    const onClick = (e: MouseEvent) => {
      if ((e.target as Element).closest("[data-cap-part='dismiss']")) dismissBanner(banner);
    };
    banner.addEventListener("click", onClick);
    return () => {
      banner.removeEventListener("click", onClick);
    };
  });
}
