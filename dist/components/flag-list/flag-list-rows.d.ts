import { type Flag } from "./flag-list-model.ts";
export declare function readFlag(li: HTMLElement): Flag;
export declare function flagRows(root: ParentNode): HTMLElement[];
export declare function readFlags(root: ParentNode): Flag[];
export interface Ctx {
    owner: boolean;
    ownerName: string;
}
export declare function renderFlag(li: HTMLElement, ctx: Ctx): void;
