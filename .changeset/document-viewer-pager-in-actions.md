---
"capsomer": minor
---

`DocumentViewer`: Previous and Next are now buttons in the same row as Download and Open, above the viewer's own bar, so a reader can browse a category without scrolling past the document. The `nav.cap-signs` after the viewer is gone. New HTML: `div.cap-docview-actions` wraps `p.cap-docview-download` and `nav.cap-docview-pager`; the pager's links are `a.cap-btn` with `rel="prev"` and `rel="next"` and the neighbor's title as screen-reader text. A reader now reaches them with Tab after Open and before the viewer.
