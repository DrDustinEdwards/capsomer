import { type ReactNode } from "react";
import { type BulkItem, type BulkOutcome } from "./bulk-bar.ts";
export type { BulkOutcome };
export interface BulkBarLabels {
    selectAll: (total: number) => string;
    clearSelection: string;
    dismissResults: string;
    nothingSelected: string;
    done: string;
    notDone: string;
}
export interface BulkBarAction {
    id: string;
    label: ReactNode;
    destructive?: boolean;
    confirmTitle?: string;
    confirmLead?: string;
    confirmAction?: string;
    said?: string;
    undone?: string;
    submit?: boolean;
    run?: (items: readonly BulkItem[]) => void | Promise<void>;
    handOff?: (items: readonly BulkItem[]) => void;
    undo?: (items: readonly BulkItem[]) => void | Promise<void>;
    disabled?: boolean;
}
export interface BulkBarProps {
    items: readonly BulkItem[];
    actions: readonly BulkBarAction[];
    onClear: () => void;
    total?: number;
    onSelectAll?: () => void;
    detail?: ReactNode;
    position?: "bottom" | "top";
    returnTo?: HTMLElement | null;
    children?: ReactNode;
    label?: string;
    form?: string;
    prompt?: string;
    outcomes?: readonly BulkOutcome[];
    onDismissOutcomes?: () => void;
    labels?: Partial<BulkBarLabels>;
}
export declare function BulkBar({ items, actions, onClear, total, onSelectAll, detail, position, returnTo, children, label, form, prompt, outcomes, onDismissOutcomes, labels: custom, }: BulkBarProps): import("react").JSX.Element;
export interface BulkSelection {
    ids: string[];
    has: (id: string) => boolean;
    toggle: (id: string) => void;
    toggleAll: () => void;
    allSelected: boolean;
    someSelected: boolean;
    clear: () => void;
    keepFailed: (outcomes: readonly BulkOutcome[]) => void;
}
export declare function useBulkSelection(rows: ReadonlyArray<{
    id: string;
}>): BulkSelection;
