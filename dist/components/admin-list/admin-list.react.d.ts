import { type ComponentProps, type ComponentType, type ReactNode } from "react";
import { FilterBar } from "../filter-bar/filter-bar.react.tsx";
import { type PageLinkProps } from "../pagination/pagination.react.tsx";
import { type BulkBarAction, type BulkBarLabels } from "../bulk-bar/bulk-bar.react.tsx";
import { type ListShape, type ListState } from "./admin-list.ts";
export interface AdminListView<T> {
    state: ListState;
    counts: Record<string, Record<string, number>>;
    total: number;
    all: number;
    pageCount: number;
    rows: readonly T[];
}
export interface AdminListColumn<T> {
    key: string;
    header: string;
    cell: (row: T) => ReactNode;
    num?: boolean;
    sortable?: boolean;
    drop?: 1 | 2;
    phone?: "status" | "key";
}
export interface AdminListLabels {
    search: string;
    find: (nouns: string) => string;
    clearFilters: string;
    count: (shown: number, all: number, narrowed: boolean, nouns: string, noun: string) => string;
    noMatch: (noun: string) => string;
    selectPage: (noun: string) => string;
    selectRow: (name: string) => string;
    actions: string;
    bulk: (nouns: string) => string;
    choice: (label: string, count: number) => string;
    pagination: string;
    previous: string;
    next: string;
    bulkBar: Partial<BulkBarLabels>;
}
export type ListLinkProps = PageLinkProps;
type RenderLink = (props: ListLinkProps) => ReactNode;
type PostForm = ComponentType<{
    method?: "post";
    action?: string;
    id?: string;
    className?: string;
    children?: ReactNode;
}>;
export interface AdminListBulk {
    id: string;
    action: string;
    idField?: string;
    choice?: ReactNode;
    actions: readonly BulkBarAction[];
    fields?: Record<string, string>;
    Form?: PostForm;
}
export interface AdminListProps<T extends {
    id: string;
}> {
    base: string;
    spec: ListShape;
    view: AdminListView<T>;
    columns: readonly AdminListColumn<T>[];
    caption: string;
    nouns: string;
    noun?: string;
    empty: ReactNode;
    rowName: (row: T) => string;
    rowAction?: (row: T) => ReactNode;
    rowDetail?: (row: T) => ReactNode;
    selectable?: (row: T) => boolean;
    foot?: ReactNode;
    bulk?: AdminListBulk;
    renderLink?: RenderLink;
    Form?: ComponentProps<typeof FilterBar>["Form"];
    onNavigate?: (href: string) => void;
    pending?: boolean;
    sending?: boolean;
    labels?: Partial<AdminListLabels>;
}
export declare function AdminList<T extends {
    id: string;
}>({ base, spec, view, columns, caption, nouns, noun, empty, rowName, rowAction, rowDetail, selectable, foot, bulk, renderLink, Form, onNavigate, pending, sending, labels: custom, }: AdminListProps<T>): import("react").JSX.Element;
export {};
