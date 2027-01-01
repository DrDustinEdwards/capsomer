import type { ComponentPropsWithRef, ReactNode } from "react";
import type { LinkProps } from "../shell/shell.react.tsx";
import type { HeaderExtra, HeaderHelp, HeaderLogo, HeaderSwitcher, SiteHeaderProps } from "../site-header/site-header.react.tsx";
import type { Suggest } from "../site-header/site-header.ts";
import type { FamilyAppId } from "./apps.tsx";
export interface AdminShellLabels {
    collapseMenu: string;
    expandMenu: string;
    refresh: string;
}
export interface AdminEntry {
    id: string;
    label: string;
    href: string;
    icon?: ReactNode;
    current?: boolean;
    match?: ReadonlyArray<string | RegExp>;
    count?: number;
    countNote?: string;
    tone?: "need" | "crit" | "warn";
    group?: string;
}
export interface AdminApp {
    id: string;
    label: string;
    href: string;
    logo?: ReactNode;
    mono?: string;
    current?: boolean;
    count?: number;
    countNote?: string;
}
export interface AdminAccountLink {
    label: string;
    href?: string;
    onClick?: () => void;
    current?: boolean;
}
export interface AdminBadge {
    count?: number;
    countNote?: string;
}
export interface AdminCrumb {
    label: string;
    href: string;
}
export interface AdminAccount {
    name?: string;
    initials?: string;
    avatar?: string;
    role?: string;
    email?: string;
    appLinks?: AdminAccountLink[];
    appLabel?: string;
    onSignOut?: () => void;
    accessLogout?: boolean;
    signOutAction?: string;
    signOutFields?: Record<string, string>;
    signOutDisabled?: boolean;
}
export interface AdminShellProps {
    variant?: "owner" | "user";
    app?: FamilyAppId;
    badges?: Partial<Record<FamilyAppId, AdminBadge>>;
    title?: string;
    apps?: AdminApp[];
    nav: AdminEntry[];
    pathname?: string;
    page?: string;
    documentTitle?: boolean;
    trail?: AdminCrumb[];
    tabs?: AdminEntry[];
    navLabel?: string;
    foldedGroups?: readonly string[];
    onFoldGroup?: (label: string, folded: boolean) => void;
    openGroups?: readonly string[];
    logo?: HeaderLogo;
    letterhead?: boolean;
    search?: {
        action: string;
        label: string;
        name?: string;
        suggest?: Suggest;
    };
    band?: "dark";
    translucent?: boolean;
    switchers?: HeaderSwitcher[];
    extras?: HeaderExtra[];
    onSearch?: () => void;
    searchShortcut?: string;
    inbox?: {
        count?: number;
        countNote?: string;
        href?: string;
        onOpen?: () => void;
        shortcut?: string;
    };
    onHelp?: () => void;
    help?: HeaderHelp;
    viewSite?: string;
    account?: AdminAccount;
    updated?: {
        at: number | Date | string;
        auto?: boolean;
    };
    status?: ReactNode;
    actions?: ReactNode;
    onRefresh?: () => void;
    refreshing?: boolean;
    refreshShortcut?: string;
    themePrefKey?: string;
    themeKey?: string;
    themeCookie?: SiteHeaderProps["themeCookie"];
    onThemeSave?: SiteHeaderProps["onThemeSave"];
    themeInitial?: SiteHeaderProps["themeInitial"];
    themeAction?: SiteHeaderProps["themeAction"];
    hydrate?: SiteHeaderProps["hydrate"];
    prefKey?: string;
    jumpKeys?: boolean;
    collapseKey?: string | false;
    renderLink?: (props: LinkProps) => ReactNode;
    mainProps?: Omit<ComponentPropsWithRef<"main">, "id" | "className" | "tabIndex" | "children">;
    collapsed?: boolean;
    onCollapsedChange?: (collapsed: boolean) => void;
    transition?: boolean;
    labels?: Partial<AdminShellLabels>;
    children: ReactNode;
}
