---
"capsomer": major
---

Foxing's site layer moves to its design system 05: Bricolage Grotesque for the UI with sentence-case ExtraBold headlines, Source Serif 4 for book text, and a lighter gray ground.

- Added: `capsomer/fonts-bricolage-grotesque.css` and `fonts/bricolage-grotesque-latin-wght-normal.woff2` (weights 400 to 800, optical size kept), with the `Bricolage Grotesque Fallback` face.
- Kept for one more release: `capsomer/fonts-archivo.css`, `capsomer/fonts-literata.css`, their font files and their fallback faces. Foxing still imports them until it moves to `capsomer/fonts-bricolage-grotesque.css` and `capsomer/fonts-source-serif-4.css`; the release after that removes them.
- Changed: `capsomer/fonts.css` no longer carries the Archivo and Literata faces or their fallbacks. A site that reads them from it imports `capsomer/fonts-archivo.css` or `capsomer/fonts-literata.css` instead.
- Changed in `site-foxing.css`: `--ui`, `--font-ui`, `--mono`, `--display` and `--poster` name Bricolage Grotesque; `--prose` names Source Serif 4; `--title-stretch` and `--title-case` are no longer set, so headlines are normal width in sentence case; `--title-leading` is 1.04; light `--ground` is `#eeeeec` and `--sunken` is `#e3e3e0`; `--radius-l` and `--radius-l-5` are 16px (cards, panels, dialogs) and `--radius-xl` and `--radius-xl-5` are 28px (hero, call to action band), where every corner was 8px. Controls keep 8px.
- Unchanged: every other site's tokens.
