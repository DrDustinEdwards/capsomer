export interface PdfViewerProps {
    src: string;
    title?: string;
    pdfjs?: string;
    /** The plain "Open the PDF" link under the page. Pass false when the page around the viewer links the file itself. */
    link?: boolean;
}
export declare function PdfViewer({ src, title, pdfjs, link }: PdfViewerProps): import("react").JSX.Element;
