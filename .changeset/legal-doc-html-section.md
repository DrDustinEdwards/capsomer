---
"capsomer": minor
---

A `LegalDoc` section can carry `html` (markup the server wrote, such as site-runtime's privacy page) in place of `body`. `LegalSection.body` is now optional. A section given `html` renders it in one `.cap-rich-text` block inside `.cap-legal-body`; a section given `body` renders exactly as before. No token or class is removed or renamed.
