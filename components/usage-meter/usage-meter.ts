// The usage meter: a pure assessment of one usage figure against its free limit (tone, projection by the reset,
// when it runs out, and the sentence that says so), and `enhance`, which draws each row's bar through the shared meter.
import { plural } from "@drdustinedwards/site-helpers/text";
import { enhance as enhanceMeter, update as drawBar } from "../meter/meter.ts";
import { DAY, HOUR, toMs } from "../time/time.ts";

// Rules: warning at 75% used or when the projection runs out before the reset; critical at 90%; no projection
// until 7 days of history.

export const MIN_HISTORY = 7;
export const WARN_AT = 0.75;
export const CRIT_AT = 0.9;

export type UsageTone = "ok" | "warn" | "crit";

export interface UsageInput {
  used: number;
  limit: number;
  // Totals of past whole periods (days), oldest first. Fewer than 7: no projection.
  history: number[];
  // When the count resets, or null for a total that does not reset (storage).
  resetsAt: number | Date | null;
  now: number | Date;
  // The length of one period; a day unless said otherwise.
  periodMs?: number;
  // A plural noun for what is counted, for "38 writes left". Optional.
  unit?: string;
  // What happens at the limit, completing "At the limit, ... until 00:00 UTC.":
  // "reads fail", "the watcher cannot save its pass". Optional.
  atLimit?: string;
}

export interface UsageAssessment {
  tone: UsageTone;
  percent: number;
  projectedAtReset: number | null;
  fullAt: number | null;
  label: string;
  // The "why" line. It starts with `lead`, the part shown in the tone's color.
  text: string;
  lead: string;
  // The projection in words for aria-valuetext: "projected 87 percent by the reset".
  projection: string;
}

export function duration(span: number): string {
  const m = Math.max(0, Math.round(span / 60_000));
  if (m < 1) return "less than a minute";
  if (m < 60) return plural(m, "minute");
  const h = Math.round(span / HOUR);
  if (h < 48) return plural(h, "hour");
  return plural(Math.round(span / DAY), "day");
}

// "00:00 UTC". A reset is a UTC time in every provider this family uses.
export function utcClock(t: number | Date): string {
  return `${new Date(toMs(t)).toISOString().slice(11, 16)} UTC`;
}

export function assess(input: UsageInput): UsageAssessment {
  const { used, limit, history, unit, atLimit } = input;
  const now = toMs(input.now);
  const resetsAt = input.resetsAt == null ? null : toMs(input.resetsAt);
  const periodMs = input.periodMs ?? DAY;
  const frac = limit > 0 ? used / limit : 1;
  const percent = Math.round(frac * 100);
  const left = Math.max(0, limit - used);
  const leftWords = `${left.toLocaleString("en-US")}${unit ? ` ${unit}` : ""} left.`;
  const until = resetsAt != null ? ` until ${utcClock(resetsAt)}` : "";
  const atLimitSentence = atLimit ? ` At the limit, ${atLimit}${until}.` : "";

  // The projection: today's rate so far, or the typical rate from history for the first
  // hour of a period, when today's rate is mostly noise.
  let projectedAtReset: number | null = null;
  let fullAt: number | null = null;
  const enoughHistory = history.length >= MIN_HISTORY;
  if (resetsAt != null && enoughHistory && resetsAt > now) {
    const elapsed = now - (resetsAt - periodMs);
    const recent = history.slice(-MIN_HISTORY);
    const typical = recent.reduce((a, b) => a + b, 0) / recent.length / periodMs;
    const rate = elapsed >= HOUR ? used / elapsed : typical;
    projectedAtReset = used + rate * (resetsAt - now);
    if (projectedAtReset >= limit && rate > 0 && used < limit) fullAt = now + (limit - used) / rate;
  }
  const projectedPct =
    projectedAtReset == null ? null : Math.round((projectedAtReset / limit) * 100);
  const needHistory = `No projection: ${plural(history.length, "day")} of history, ${MIN_HISTORY} needed.`;
  // The text starts with the lead, which the React wrapper bolds and slices off.
  const noProjection =
    resetsAt == null && enoughHistory
      ? "Does not reset: this total has no reset to project to."
      : needHistory;

  const projection =
    used >= limit
      ? "at the limit"
      : fullAt != null
        ? `projected to run out in about ${duration(fullAt - now)}${resetsAt != null && fullAt < resetsAt ? ", before the reset" : ""}`
        : projectedPct != null
          ? `projected ${projectedPct} percent by the reset`
          : "no projection yet";

  const out = (tone: UsageTone, label: string, lead: string, text: string): UsageAssessment => ({
    tone,
    percent,
    projectedAtReset,
    fullAt,
    label,
    lead,
    text,
    projection,
  });

  if (used >= limit) {
    const lead = "At the limit";
    return out("crit", "At the limit", lead, `${lead}${atLimit ? `: ${atLimit}${until}` : ""}.`);
  }
  if (frac >= CRIT_AT) {
    const runOut = fullAt != null ? ` Full in about ${duration(fullAt - now)}.` : "";
    const why = projectedAtReset == null && resetsAt != null ? ` ${noProjection}` : "";
    return out("crit", "Nearly out", leftWords, `${leftWords}${runOut}${atLimitSentence}${why}`);
  }
  if (fullAt != null && resetsAt != null && fullAt < resetsAt) {
    const lead = `Full in about ${duration(fullAt - now)}`;
    return out(
      "warn",
      "Runs out before the reset",
      lead,
      `${lead}, ${duration(resetsAt - fullAt)} before the reset.${atLimitSentence}`,
    );
  }
  if (projectedAtReset == null || resetsAt == null) {
    const lead = resetsAt == null && enoughHistory ? "Does not reset" : "No projection";
    return out(
      frac >= WARN_AT ? "warn" : "ok",
      frac >= WARN_AT ? "Over 75% used" : "No projection yet",
      lead,
      noProjection,
    );
  }
  const by = `about ${projectedPct}% by the reset at ${utcClock(resetsAt)}, in ${duration(resetsAt - now)}.`;
  if (frac >= WARN_AT) {
    const lead = `${percent}% used`;
    return out("warn", "Over 75% used", lead, `${lead}: ${by}`);
  }
  return out("ok", "On track", "On track", `On track: ${by}`);
}

// The rows as Enarratio's DataTable shape, for its dataTableBlock(): the meter is the picture, this its numbers as text.
export function usageTable(items: Array<UsageInput & { name: string }>): {
  columns: string[];
  rows: string[][];
} {
  const n = (v: number) => Math.round(v).toLocaleString("en-US");
  return {
    columns: ["Measure", "Used", "Limit", "Percent used", "Projected at the reset"],
    rows: items.map((item) => {
      const a = assess(item);
      return [
        item.name,
        n(item.used),
        n(item.limit),
        `${a.percent}%`,
        a.projectedAtReset == null ? "no projection" : n(a.projectedAtReset),
      ];
    }),
  };
}

export const sizeBar: (bar: HTMLElement) => void = drawBar;

// Attaches to every [data-cap="usage-meter"] under root that is not attached yet, and draws
// its rows' bars (each row is a [data-cap="meter"]). Returns a function that detaches them.
export function enhance(root: ParentNode = document): () => void {
  const undo: Array<() => void> = [];
  for (const meter of root.querySelectorAll<HTMLElement>(
    "[data-cap='usage-meter']:not([data-cap-ready])",
  )) {
    meter.dataset.capReady = "";
    undo.push(enhanceMeter(meter));
    undo.push(() => {
      delete meter.dataset.capReady;
    });
  }
  return () => undo.forEach((f) => f());
}
