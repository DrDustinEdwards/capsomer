export declare const FOLD_COOKIE = "cap_nav_folded";
export declare function readFolded(cookie: string | null | undefined, name?: string): string[];
export declare function writeFolded(folded: readonly string[], name?: string): string;
export declare function withFolded(folded: readonly string[], group: string, fold: boolean): string[];
