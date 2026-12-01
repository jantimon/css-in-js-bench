// The design system's shared rules: the visually-hidden helper, the focus ring and
// the tap target.
import { style } from "@vanilla-extract/css";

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
