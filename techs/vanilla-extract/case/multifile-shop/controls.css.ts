// The two tap targets.
import { style } from "@vanilla-extract/css";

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
