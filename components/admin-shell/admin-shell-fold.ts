// The folded menu groups, kept in a cookie so the server renders them already folded and nothing moves when the page
// hydrates. A loader reads the cookie header with readFolded and hands the names to AdminShell as `foldedGroups`; the
// shell's `onFoldGroup` writes the new list with writeFolded. No framework and no DOM: this file is safe in a loader.

export const FOLD_COOKIE = "cap_nav_folded";

// The folded group names a cookie header holds (names are URI-encoded and joined by commas).
export function readFolded(cookie: string | null | undefined, name = FOLD_COOKIE): string[] {
  const raw = (cookie ?? "")
    .split(/;\s*/)
    .find((part) => part.startsWith(`${name}=`))
    ?.slice(name.length + 1);
  if (!raw) return [];
  return raw
    .split(",")
    .map((group) => {
      try {
        return decodeURIComponent(group);
      } catch {
        return "";
      }
    })
    .filter(Boolean);
}

// The value to assign to document.cookie for these folded groups: a year, this site, lax.
export function writeFolded(folded: readonly string[], name = FOLD_COOKIE): string {
  return `${name}=${folded.map(encodeURIComponent).join(",")}; Path=/; Max-Age=31536000; SameSite=Lax`;
}

// The list after one group folds or opens.
export function withFolded(folded: readonly string[], group: string, fold: boolean): string[] {
  const rest = folded.filter((g) => g !== group);
  return fold ? [...rest, group] : rest;
}
