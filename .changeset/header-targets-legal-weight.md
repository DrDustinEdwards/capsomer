---
"capsomer": minor
---

The site header's controls follow `--target`, so they are 44px on a touch screen: the icon buttons (theme, menu, search) and Sign in grow from 36px, and the logo link from 24px. A site that sets `--header-icon-size` or `--header-menu-size` keeps its own size. `LegalDoc`'s page title (`.cap-legal-title`) takes the title weight (`--title-weight`) like `.cap-title`, where it took the lighter `--weight-title` from `base.css`; a site's own rules still win. No token, class or HTML contract is removed or changed.
