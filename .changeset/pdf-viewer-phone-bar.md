---
"capsomer": minor
---

The PDF viewer's bar is tidy on a phone, and a document page keeps both ways to the file together. Where the viewer is under 30rem wide, the bar is two rows that share their edges: Previous and Next on the left with the page count on the right, then Zoom out and Zoom in at those same edges with the value between them. It used to wrap the zoom group onto a ragged second row pushed to the right. `.cap-pdf` is now a named inline-size container (`cap-pdf`). `DocumentViewer` takes `open` (`{ href, label? }`), a second button beside Download that opens the file in the browser, and `PdfViewer` takes `link={false}` to leave its own "Open the PDF" link out when the page has that button; a PDF that fails to load still gets a link. No token or class is removed or renamed, and the HTML contracts are unchanged for a site that passes neither.
