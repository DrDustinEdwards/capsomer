import { type GlyphName, type Tone } from "../status/status.ts";
import { type Destination, type HistoryEntry, type Run, type Sign } from "./history-list-model.ts";
export declare const SIGN_GLYPH: Record<Sign, string>;
export declare function destinationGlyph(s: Destination["status"]): GlyphName;
export declare function destinationTone(s: Destination["status"]): Tone;
export interface BuildOptions {
    prefix: string;
    current?: boolean;
    now?: number;
    versionHref?: string;
    loadHref?: string;
    readOnly?: boolean;
}
export declare function actionFor(e: HistoryEntry, now: number, o: BuildOptions): HTMLElement | null;
export declare function buildRow(e: HistoryEntry, delta: number | undefined, o: BuildOptions): HTMLLIElement;
export declare function buildRun(run: Run, deltas: (number | undefined)[], o: BuildOptions): HTMLLIElement[];
