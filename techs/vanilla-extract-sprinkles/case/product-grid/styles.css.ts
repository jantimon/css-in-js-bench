// The product tile rules that atoms cannot express. multifile-shop splits the same
// rules into tokens, layout, controls and text modules.
import { createVar, style } from "@vanilla-extract/css";
import { tile } from "../../sprinkles.css";

// The visually-hidden helper, one class as a design system ships it.
export const srOnly = style({
  position: "absolute",
  width: 1,
  height: 1,
  padding: 0,
  margin: -1,
  overflow: "hidden",
  clip: "rect(0, 0, 0, 0)",
  whiteSpace: "nowrap",
  border: 0,
});

// Shared selector rules: the focus ring and the WCAG tap target, a ::before as large as
// the pointer needs, centred on the control.
export const focusRing = style({
  ":focus-visible": { outline: "2px solid #2563eb", outlineOffset: 2 },
});

export const minTarget = style({
  "::before": {
    content: '""',
    position: "absolute",
    inset: "50%",
    translate: "-50% -50%",
    width: "100%",
    height: "100%",
  },
  "@media": {
    "(hover: none) and (pointer: coarse)": { "::before": { minWidth: 44, minHeight: 44 } },
    "(hover: hover) and (pointer: fine)": { "::before": { minWidth: 24, minHeight: 24 } },
  },
});

export const card = style({
  // Each tile is its own query container (the `tileWide` sprinkles condition reads it),
  // so its children adapt to the column width they land in, not the viewport.
  containerType: "inline-size",
  containerName: tile,
  border: "1px solid #e5e7eb",
  transition: "box-shadow 0.15s ease",
  "@media": {
    "(hover: hover)": { ":hover": { boxShadow: "0 4px 12px rgba(0, 0, 0, 0.08)" } },
    "(prefers-reduced-motion: reduce)": { transition: "none" },
  },
});

export const imagePlaceholder = style({
  background: "linear-gradient(135deg, #f3f4f6 0%, #e5e7eb 100%)",
});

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

// The fill width is a render-time value: a scoped CSS variable, set per tile with
// assignInlineVars(). Sprinkles has no atom for a value it did not generate.
export const pct = createVar();

export const ratingFill = style({ width: pct });
