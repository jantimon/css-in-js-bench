// The two tap targets.
import { style } from "@vanilla-extract/css";
import { focusRing, minTarget } from "./tokens.css";

export const wishlist = style([
  focusRing,
  minTarget,
  {
    border: "none",
    transition: "color 0.15s ease",
    "@media": {
      "(hover: hover)": { ":hover": { color: "#ef4444" } },
      "(prefers-reduced-motion: reduce)": { transition: "none" },
    },
  },
]);

export const addToCart = style([
  focusRing,
  minTarget,
  {
    border: "none",
    transition: "background-color 0.15s ease",
    "@media": {
      "(hover: hover)": { selectors: { "&:hover:not(:disabled)": { background: "#1d4ed8" } } },
      "(prefers-reduced-motion: reduce)": { transition: "none" },
    },
  },
]);
