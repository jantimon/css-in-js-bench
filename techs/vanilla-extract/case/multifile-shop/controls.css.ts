// The two tap targets.
import { style } from "@vanilla-extract/css";
import { focusRing, minTarget } from "./tokens.css";

export const wishlist = style([
  focusRing,
  minTarget,
  {
    position: "absolute",
    top: 6,
    right: 6,
    border: "none",
    borderRadius: 9999,
    background: "rgba(255, 255, 255, 0.8)",
    cursor: "pointer",
    fontSize: 18,
    lineHeight: 1,
    padding: 4,
    color: "#9ca3af",
    transition: "color 0.15s ease",
    "@media": {
      "(hover: hover)": { ":hover": { color: "#ef4444" } },
      "(prefers-reduced-motion: reduce)": { transition: "none" },
    },
  },
]);

export const wishlistOn = style([wishlist, { color: "#ef4444" }]);

export const addToCart = style([
  focusRing,
  minTarget,
  {
    marginTop: "auto",
    border: "none",
    borderRadius: 6,
    padding: "8px 12px",
    fontSize: 14,
    fontWeight: 600,
    color: "#fff",
    background: "#2563eb",
    cursor: "pointer",
    transition: "background-color 0.15s ease",
    position: "relative",
    "@media": {
      "(hover: hover)": { selectors: { "&:hover:not(:disabled)": { background: "#1d4ed8" } } },
      "(prefers-reduced-motion: reduce)": { transition: "none" },
      "(min-width: 992px)": { padding: "9px 12px" },
    },
  },
]);

export const addToCartDisabled = style([
  addToCart,
  {
    background: "#d1d5db",
    color: "#6b7280",
    cursor: "not-allowed",
  },
]);
