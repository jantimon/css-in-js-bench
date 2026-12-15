// The product tile styles in one module. multifile-shop splits the same rules into
// tokens, layout, controls and text modules.
import { createContainer, createVar, style } from "@vanilla-extract/css";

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

// Shared layers. The controls compose them with style([…]), so each rule exists once.
export const focusRing = style({
  ":focus-visible": { outline: "2px solid #2563eb", outlineOffset: 2 },
});

// The WCAG tap target: a ::before as large as the pointer needs, centred on the control.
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

// Each tile is its own query container, so its children adapt to the column width they
// land in, not the viewport. createContainer() gives the container a scoped name.
export const tile = createContainer();

export const card = style({
  display: "flex",
  flexDirection: "column",
  containerType: "inline-size",
  containerName: tile,
  border: "1px solid #e5e7eb",
  borderRadius: 8,
  padding: 12,
  background: "#fff",
  transition: "box-shadow 0.15s ease",
  "@media": {
    "(hover: hover)": { ":hover": { boxShadow: "0 4px 12px rgba(0, 0, 0, 0.08)" } },
    "(prefers-reduced-motion: reduce)": { transition: "none" },
  },
});

export const imageWrap = style({
  position: "relative",
  aspectRatio: "1",
  background: "#f3f4f6",
  borderRadius: 6,
  overflow: "hidden",
});

export const imagePlaceholder = style({
  position: "absolute",
  inset: 0,
  background: "linear-gradient(135deg, #f3f4f6 0%, #e5e7eb 100%)",
});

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
