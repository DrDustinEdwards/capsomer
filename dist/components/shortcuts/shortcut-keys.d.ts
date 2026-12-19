import { type Shortcut } from "./shortcut-registry.ts";
export declare function grouped(): Array<{
    group: string;
    items: Shortcut[];
}>;
export declare function capName(cap: string): string | undefined;
export declare function keyCaps(spec: string): string[];
export declare function keysFragment(key: string | string[]): DocumentFragment;
