// The product tile styles in one module. multifile-shop splits the same rules into
// tokens, layout, controls and text modules.
import { createVar, style } from "@vanilla-extract/css";

export const srOnly = style({
  position: "absolute",
  width: "1px",
  height: "1px",
  padding: 0,
  margin: "-1px",
  overflow: "hidden",
  clip: "rect(0, 0, 0, 0)",
  whiteSpace: "nowrap",
  border: 0,
});

export const card = style({
  display: "flex",
  flexDirection: "column",
  // Each tile is its own query container, so its children adapt to the column width
  // they land in, not the viewport.
  containerType: "inline-size",
  containerName: "tile",
  border: "1px solid #e5e7eb",
  borderRadius: "8px",
  padding: "12px",
  background: "#fff",
  transition: "box-shadow 0.15s ease",
  "@media": {
    "(hover: hover)": {
      selectors: { "&:hover": { boxShadow: "0 4px 12px rgba(0, 0, 0, 0.08)" } },
    },
    "(prefers-reduced-motion: reduce)": { transition: "none" },
  },
});

export const imageWrap = style({
  position: "relative",
  aspectRatio: "1",
  background: "#f3f4f6",
  borderRadius: "6px",
  overflow: "hidden",
});

export const imagePlaceholder = style({
  position: "absolute",
  inset: 0,
  background: "linear-gradient(135deg, #f3f4f6 0%, #e5e7eb 100%)",
});

// The WCAG tap target: a ::before as large as the pointer needs, centred on the control.
const minTarget = {
  "&::before": {
    content: '""',
    position: "absolute",
    inset: "50%",
    translate: "-50% -50%",
    width: "100%",
    height: "100%",
  },
} as const;
const coarseTarget = { selectors: { "&::before": { minWidth: "44px", minHeight: "44px" } } };
const fineTarget = { selectors: { "&::before": { minWidth: "24px", minHeight: "24px" } } };
const focusRing = { "&:focus-visible": { outline: "2px solid #2563eb", outlineOffset: "2px" } } as const;

export const wishlist = style({
  position: "absolute",
  top: "6px",
  right: "6px",
  border: "none",
  borderRadius: "9999px",
  background: "rgba(255, 255, 255, 0.8)",
  cursor: "pointer",
  fontSize: "18px",
  lineHeight: 1,
  padding: "4px",
  color: "#9ca3af",
  transition: "color 0.15s ease",
  selectors: { ...focusRing, ...minTarget },
  "@media": {
    "(hover: hover)": { selectors: { "&:hover": { color: "#ef4444" } } },
    "(prefers-reduced-motion: reduce)": { transition: "none" },
    "(hover: none) and (pointer: coarse)": coarseTarget,
    "(hover: hover) and (pointer: fine)": fineTarget,
  },
});

export const wishlistOn = style([wishlist, { color: "#ef4444" }]);

export const addToCart = style({
  marginTop: "auto",
  border: "none",
  borderRadius: "6px",
  padding: "8px 12px",
  fontSize: "14px",
  fontWeight: 600,
  color: "#fff",
  background: "#2563eb",
  cursor: "pointer",
  transition: "background-color 0.15s ease",
  position: "relative",
  selectors: { ...focusRing, ...minTarget },
  "@media": {
    "(hover: hover)": { selectors: { "&:hover:not(:disabled)": { background: "#1d4ed8" } } },
    "(prefers-reduced-motion: reduce)": { transition: "none" },
    "(min-width: 992px)": { padding: "9px 12px" },
    "(hover: none) and (pointer: coarse)": coarseTarget,
    "(hover: hover) and (pointer: fine)": fineTarget,
  },
});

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
