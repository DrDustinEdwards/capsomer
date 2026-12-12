export type DateStepState = "past" | "next" | "later";
export interface DateStep {
    key: string;
    label: string;
    at: Date | string | number;
    state: DateStepState;
}
export interface DateTimelineLabels {
    next: string;
    passed: string;
}
export interface DateTimelineProps {
    steps: readonly DateStep[];
    label: string;
    zone?: string;
    dateOnly?: boolean;
    labels?: Partial<DateTimelineLabels>;
}
export declare function DateTimeline({ steps, label, zone, dateOnly, labels: custom, }: DateTimelineProps): import("react").JSX.Element;
