// Mounts the stat tile specimens that are React-rendered. Every element with data-mount="<state>" gets that state.
import { StrictMode, type ReactNode } from "react";
import { createRoot } from "react-dom/client";
import { StatTile, StatTiles } from "./stat-tile.react.tsx";

const FIGURES: Array<[string, number]> = [
  ["Registered", 212],
  ["Paid", 188],
  ["Balance due", 24],
  ["Checked in", 0],
  ["Students", 131],
  ["Postdocs", 38],
  ["Faculty", 43],
];

const Tiles = ({ widest }: { widest?: number }) => (
  <StatTiles label="Registration figures" layout="balanced" widest={widest}>
    {FIGURES.map(([label, figure]) => (
      <StatTile key={label} label={label} figure={figure} />
    ))}
  </StatTiles>
);

const SPECIMENS: Record<string, () => ReactNode> = {
  balanced: () => (
    <>
      {(["narrow", "mid", "wide", "full"] as const).map((width) => (
        <div className="balanced-block" data-width={width} key={width}>
          <Tiles />
        </div>
      ))}
    </>
  ),
};

for (const el of Array.from(document.querySelectorAll<HTMLElement>("[data-mount]"))) {
  const render = SPECIMENS[el.dataset.mount ?? ""];
  if (render) createRoot(el).render(<StrictMode>{render()}</StrictMode>);
}
