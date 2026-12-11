export declare const MOST_COLUMNS = 8;
export declare function tileColumns(count: number, max: number): number;
export interface TileSteps {
    narrow: number;
    mid: number;
    wide: number;
    full: number;
}
export declare function tileSteps(count: number, widest: number): TileSteps;
export declare function standsAlone(count: number, columns: number): boolean;
export declare function tileAttributes(count: number, widest: number): Record<string, string | undefined>;
