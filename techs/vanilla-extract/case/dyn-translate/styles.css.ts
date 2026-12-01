import { createVar, style } from "@vanilla-extract/css";

export const translateX = createVar();

export const dynBase = style({
  display: "inline-block",
  width: "8px",
  height: "8px",
  transform: `translateX(${translateX})`,
});
