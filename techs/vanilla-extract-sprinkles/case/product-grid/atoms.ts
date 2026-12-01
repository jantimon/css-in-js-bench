// The sprinkle prop sets for the product tile, a style value for each part.
// multifile-shop splits the same sets into layout, controls and text modules.
import type { Sprinkles } from "../../sprinkles.css";

export const card = {
  display: "flex",
  flexDirection: "column",
  borderRadius: "8px",
  padding: "12px",
  background: "#fff",
} as const satisfies Sprinkles;

export const imageWrap = {
  position: "relative",
  aspectRatio: "1",
  background: "#f3f4f6",
  borderRadius: "6px",
  overflow: "hidden",
} as const satisfies Sprinkles;

export const imagePlaceholder = { position: "absolute", inset: "0" } as const satisfies Sprinkles;

export const wishlist = {
  position: "absolute",
  top: "6px",
  right: "6px",
  borderRadius: "9999px",
  background: "rgba(255, 255, 255, 0.8)",
  cursor: "pointer",
  fontSize: "18px",
  lineHeight: "1",
  padding: "4px",
  color: "#9ca3af",
} as const satisfies Sprinkles;

export const wishlistOn = { ...wishlist, color: "#ef4444" } as const satisfies Sprinkles;

export const addToCart = {
  marginTop: "auto",
  borderRadius: "6px",
  paddingY: { base: "8px", desktop: "9px" },
  paddingX: "12px",
  fontSize: "14px",
  fontWeight: "600",
  color: "#fff",
  background: "#2563eb",
  cursor: "pointer",
  position: "relative",
} as const satisfies Sprinkles;

export const addToCartDisabled = {
  ...addToCart,
  background: "#d1d5db",
  color: "#6b7280",
  cursor: "not-allowed",
} as const satisfies Sprinkles;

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
