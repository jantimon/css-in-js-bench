import { style } from "@vanilla-extract/css";

export const btn = style({
  display: "inline-flex",
  alignItems: "center",
  borderRadius: "6px",
  padding: "8px 16px",
  background: "#2563eb",
  color: "#fff",
});

export const lvl1 = style({
  borderLeft: "1px solid hsl(53 70% 50%)",
  paddingLeft: "2px",
});

export const lvl2 = style({
  borderLeft: "2px solid hsl(106 70% 50%)",
  paddingLeft: "4px",
});
