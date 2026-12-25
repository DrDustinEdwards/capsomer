import { type ComponentType, type FormEvent, type ReactNode, type Ref } from "react";
export { clearedHref, isFiltered, withParams, type Params } from "./filter-bar.ts";
export interface ActiveFilter {
    label: string;
    href: string;
}
type FormLike = ComponentType<{
    method?: "get";
    action?: string;
    role?: string;
    "aria-label"?: string;
    className?: string;
    onSubmit?: (e: FormEvent<HTMLFormElement>) => void;
    ref?: Ref<HTMLFormElement>;
    replace?: boolean;
    preventScrollReset?: boolean;
    children?: ReactNode;
}>;
export interface FilterBarProps {
    label: string;
    children: ReactNode;
    count?: ReactNode;
    clearHref?: string | null;
    Form?: FormLike | "form";
    action?: string;
    live?: boolean;
    delay?: number;
    applyLabel?: string;
    active?: readonly ActiveFilter[];
    resultCount?: number;
    resultsLabel?: (n: number) => string;
    drawer?: boolean;
    search?: ReactNode;
    drawerLabel?: string;
    closeLabel?: string;
    applyVariant?: "default" | "primary";
    clearLabel?: string;
    renderLink?: (props: {
        href: string;
        className: string;
        children: ReactNode;
    }) => ReactNode;
    onSubmit?: (e: FormEvent<HTMLFormElement>) => void;
    className?: string;
}
export declare function FilterBar(props: FilterBarProps): import("react").JSX.Element;
export declare function FilterGroup({ label, children }: {
    label: string;
    children: ReactNode;
}): import("react").JSX.Element;
export declare function FilterOption(props: {
    name: string;
    value: string;
    label: string;
    count?: number;
    checked?: boolean;
    type?: "checkbox" | "radio";
}): import("react").JSX.Element;
