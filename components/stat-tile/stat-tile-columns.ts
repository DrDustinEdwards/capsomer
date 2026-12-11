// How a balanced block of stat tiles is laid out: the column count at each width, chosen so the last row is never one
// small tile alone. The React wrapper writes the answers as data attributes and the stylesheet reads them, so the
// server's markup is already right (no script, no inline style).

export const MOST_COLUMNS = 8;

// How many columns a block of `count` tiles takes where at most `max` fit: the count that leaves the last row fullest,
// and never one tile alone on the last row (a count of one more than a multiple of the columns), unless every choice
// does that. Two or more columns only; one column is the answer for a single tile.
export function tileColumns(count: number, max: number): number {
  if (count <= 1) return 1;
  if (count <= max) return count;
  let best = 0;
  let bestEmpty = Infinity;
  for (let columns = max; columns >= 2; columns -= 1) {
    const rest = count % columns;
    if (rest === 1) continue;
    const empty = rest === 0 ? 0 : columns - rest;
    if (empty < bestEmpty) {
      best = columns;
      bestEmpty = empty;
    }
  }
  return best || max;
}

export interface TileSteps {
  narrow: number;
  mid: number;
  wide: number;
  full: number;
}

// The widest each step may be: a phone's two, then three, four, and the block's own most on a wide screen.
export function tileSteps(count: number, widest: number): TileSteps {
  const most = Math.min(Math.max(Math.floor(widest) || 1, 1), MOST_COLUMNS);
  return {
    narrow: tileColumns(count, Math.min(2, most)),
    mid: tileColumns(count, Math.min(3, most)),
    wide: tileColumns(count, Math.min(4, most)),
    full: tileColumns(count, most),
  };
}

// Whether the last tile would stand alone on its row at this many columns: it then takes the whole row.
export function standsAlone(count: number, columns: number): boolean {
  return columns > 1 && count % columns === 1;
}

// The data attributes the stylesheet reads for a block of `count` tiles.
export function tileAttributes(count: number, widest: number): Record<string, string | undefined> {
  const steps = tileSteps(count, widest);
  const out: Record<string, string | undefined> = {};
  for (const [step, columns] of Object.entries(steps)) {
    out[`data-cols-${step}`] = String(columns);
    out[`data-alone-${step}`] = standsAlone(count, columns) ? "" : undefined;
  }
  return out;
}
