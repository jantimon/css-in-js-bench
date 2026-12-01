// Structure prop sets.
import type { Sprinkles } from "../../sprinkles.css";
export { card as cardClass, imagePlaceholder as imagePlaceholderClass } from "./layout.css";

export const card = {
  display: "flex",
  flexDirection: "column",
  borderRadius: "8px",
  padding: "12px",
  background: "#fff",
} as const satisfies Sprinkles;

export const imageWrap = {
  position: "relative",
  aspectRatio: "1",
  background: "#f3f4f6",
  borderRadius: "6px",
  overflow: "hidden",
} as const satisfies Sprinkles;

export const imagePlaceholder = { position: "absolute", inset: "0" } as const satisfies Sprinkles;
