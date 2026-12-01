// Copy, rating and price styles.
import { createVar, style } from "@vanilla-extract/css";

export const badge = style({
  position: "absolute",
  top: "6px",
  left: "6px",
  borderRadius: "4px",
  padding: "2px 6px",
  fontSize: "12px",
  fontWeight: 700,
  color: "#fff",
  background: "#f59e0b",
});

export const badgeHigh = style([badge, { background: "#dc2626" }]);

export const title = style({
  margin: "8px 0 4px",
  fontSize: "14px",
  fontWeight: 500,
  whiteSpace: "nowrap",
  overflow: "hidden",
  textOverflow: "ellipsis",
  "@media": {
    "(min-width: 992px)": { fontSize: "15px" },
  },
  // Wider columns get a slightly larger title.
  "@container": {
    "tile (min-width: 240px)": { fontSize: "16px" },
  },
});

export const rating = style({
  height: "8px",
  borderRadius: "4px",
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
  gap: "6px",
  margin: "6px 0 10px",
  // Roomier price row in wide columns.
  "@container": {
    "tile (min-width: 240px)": { gap: "10px" },
  },
});

export const oldPrice = style({
  fontSize: "12px",
  color: "#9ca3af",
  textDecoration: "line-through",
});

export const nowPrice = style({
  fontSize: "16px",
  fontWeight: 700,
  color: "#111827",
});
