export interface ToolbarOptions {
    keepFocus?: () => HTMLElement | null;
}
export declare function attachToolbar(bar: HTMLElement, items?: string, options?: ToolbarOptions): () => void;
export declare function enhance(root?: ParentNode): () => void;
