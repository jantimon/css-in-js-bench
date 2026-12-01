// Copy, rating and price styles.
import { createVar, style } from "@vanilla-extract/css";
import { tile } from "./layout.css";

export const badge = style({
  position: "absolute",
  top: 6,
  left: 6,
  borderRadius: 4,
  padding: "2px 6px",
  fontSize: 12,
  fontWeight: 700,
  color: "#fff",
  background: "#f59e0b",
});

export const badgeHigh = style([badge, { background: "#dc2626" }]);

export const title = style({
  margin: "8px 0 4px",
  fontSize: 14,
  fontWeight: 500,
  whiteSpace: "nowrap",
  overflow: "hidden",
  textOverflow: "ellipsis",
  "@media": {
    "(min-width: 992px)": { fontSize: 15 },
  },
  // Wider columns get a slightly larger title.
  "@container": {
    [`${tile} (min-width: 240px)`]: { fontSize: 16 },
  },
});

export const rating = style({
  height: 8,
  borderRadius: 4,
  background: "#e5e7eb",
  overflow: "hidden",
});

// The fill width is a render-time value: a scoped CSS variable, set per tile with
// assignInlineVars().
export const pct = createVar();

export const ratingFill = style({
  height: "100%",
  background: "#fbbf24",
  width: pct,
});

export const priceRow = style({
  display: "flex",
  alignItems: "baseline",
  gap: 6,
  margin: "6px 0 10px",
  // Roomier price row in wide columns.
  "@container": {
    [`${tile} (min-width: 240px)`]: { gap: 10 },
  },
});

export const oldPrice = style({
  fontSize: 12,
  color: "#9ca3af",
  textDecoration: "line-through",
});

export const nowPrice = style({
  fontSize: 16,
  fontWeight: 700,
  color: "#111827",
});
