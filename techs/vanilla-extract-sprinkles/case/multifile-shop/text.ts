// Copy, rating and price prop sets.
import type { Sprinkles } from "../../sprinkles.css";
export { pct, ratingFill as ratingFillClass } from "./text.css";

export const badge = {
  position: "absolute",
  top: "6px",
  left: "6px",
  borderRadius: "4px",
  paddingY: "2px",
  paddingX: "6px",
  fontSize: "12px",
  fontWeight: "700",
  color: "#fff",
  background: "#f59e0b",
} as const satisfies Sprinkles;

export const badgeHigh = { ...badge, background: "#dc2626" } as const satisfies Sprinkles;

// Wider columns get a slightly larger title.
export const title = {
  marginTop: "8px",
  marginX: "0",
  marginBottom: "4px",
  fontSize: { base: "14px", desktop: "15px", tileWide: "16px" },
  fontWeight: "500",
  whiteSpace: "nowrap",
  overflow: "hidden",
  textOverflow: "ellipsis",
} as const satisfies Sprinkles;

export const rating = {
  height: "8px",
  borderRadius: "4px",
  background: "#e5e7eb",
  overflow: "hidden",
} as const satisfies Sprinkles;

export const ratingFill = { height: "100%", background: "#fbbf24" } as const satisfies Sprinkles;

// Roomier price row in wide columns.
export const priceRow = {
  display: "flex",
  alignItems: "baseline",
  gap: { base: "6px", tileWide: "10px" },
  marginTop: "6px",
  marginX: "0",
  marginBottom: "10px",
} as const satisfies Sprinkles;

export const oldPrice = { fontSize: "12px", color: "#9ca3af", textDecoration: "line-through" } as const satisfies Sprinkles;

export const nowPrice = { fontSize: "16px", fontWeight: "700", color: "#111827" } as const satisfies Sprinkles;
