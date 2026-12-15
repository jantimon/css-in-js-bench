// The two tap targets.
import type { Sprinkles } from "../../sprinkles.css";
export { wishlist as wishlistClass, addToCart as addToCartClass } from "./controls.css";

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
