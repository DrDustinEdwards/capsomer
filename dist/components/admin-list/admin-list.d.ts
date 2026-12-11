export interface ListOption<T> {
    value: string;
    label: string;
    test: (row: T) => boolean;
}
export interface ListFilter<T> {
    key: string;
    label: string;
    options: readonly [ListOption<T>, ...ListOption<T>[]];
}
export type SortValue = string | number | null;
export type SortDir = "asc" | "desc";
export interface ListShape {
    search?: unknown;
    filters?: readonly {
        key: string;
        label: string;
        options: readonly {
            value: string;
            label: string;
        }[];
    }[];
    sorts: Record<string, unknown>;
    sort: {
        key: string;
        dir: SortDir;
    };
    perPage: number;
}
export interface ListSpec<T> extends ListShape {
    search?: (row: T) => string;
    filters?: readonly ListFilter<T>[];
    sorts: Record<string, (row: T) => SortValue>;
    sort: {
        key: string;
        dir: SortDir;
    };
    perPage: number;
}
export interface ListState {
    q: string;
    filters: Record<string, string>;
    sort: string;
    dir: SortDir;
    page: number;
}
export type ListSource = URL | URLSearchParams;
export interface ListChange {
    q?: string;
    filters?: Record<string, string>;
    sort?: string;
    dir?: SortDir;
    page?: number;
}
export declare function readListState(source: ListSource, spec: ListShape): ListState;
export declare function isNarrowed(state: ListState, spec: ListShape): boolean;
export declare function listHref(base: string, spec: ListShape, state: ListState, change?: ListChange): string;
export declare function clearListHref(base: string, spec: ListShape, state: ListState): string;
export declare function sortHref(base: string, spec: ListShape, state: ListState, column: string): string;
export declare function queryList<T>(items: readonly T[], source: ListSource, spec: ListSpec<T>): {
    state: {
        page: number;
        q: string;
        filters: Record<string, string>;
        sort: string;
        dir: SortDir;
    };
    counts: Record<string, Record<string, number>>;
    total: number;
    all: number;
    pageCount: number;
    rows: T[];
    matching: T[];
};
export declare const PLAIN_SPEC: {
    readonly sorts: {
        readonly order: true;
    };
    readonly sort: {
        readonly key: "order";
        readonly dir: "asc";
    };
    readonly perPage: number;
};
export declare function plainView<T>(rows: T[]): {
    state: ListState;
    counts: {};
    total: number;
    all: number;
    pageCount: number;
    rows: T[];
};
