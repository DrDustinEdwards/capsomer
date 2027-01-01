import { type TourOptions, type TourStep } from "./tour.ts";
export type { TourStep } from "./tour.ts";
export { available as tourAvailable } from "./tour.ts";
export interface TourProps {
    steps: TourStep[];
    /** The tour runs while this is true. Set it false from onEnd. */
    open: boolean;
    onEnd: NonNullable<TourOptions["onEnd"]>;
    labels?: {
        skip?: string;
        back?: string;
        next?: string;
        done?: string;
    };
}
export declare function Tour({ steps, open, onEnd, labels }: TourProps): import("react").JSX.Element;
