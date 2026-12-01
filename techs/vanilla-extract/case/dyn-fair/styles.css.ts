import { createVar, style } from "@vanilla-extract/css";

export const translateX = createVar();

export const dynBase = style({
  display: "inline-block",
  width: 8,
  height: 8,
  transform: `translateX(${translateX})`,
});
