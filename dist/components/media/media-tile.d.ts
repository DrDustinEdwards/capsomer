import { type MediaRecord } from "./media-record.ts";
export declare function recordOf(tile: HTMLElement): MediaRecord;
export declare function writeRecord(tile: HTMLElement, r: Partial<MediaRecord>): void;
export declare function syncTile(tile: HTMLElement): void;
export declare function buildTile(r: MediaRecord): HTMLLIElement;
export declare function showProgress(tile: HTMLElement, progress: number): boolean;
