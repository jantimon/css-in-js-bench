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

export const lvl3 = style({
  borderLeft: "3px solid hsl(159 70% 50%)",
  paddingLeft: "6px",
});

export const lvl4 = style({
  borderLeft: "4px solid hsl(212 70% 50%)",
  paddingLeft: "8px",
});

export const lvl5 = style({
  borderLeft: "5px solid hsl(265 70% 50%)",
  paddingLeft: "10px",
});
