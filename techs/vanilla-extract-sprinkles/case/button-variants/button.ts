/** The style value an atomic system exposes: a set of sprinkle props. */
import type { Sprinkles } from "../../sprinkles.css";

export const button = {
  display: "inline-flex",
  alignItems: "center",
  justifyContent: "center",
  gap: "6px",
  borderWidth: "1px",
  borderStyle: "solid",
  borderColor: "transparent",
  borderRadius: "6px",
  paddingY: "8px",
  paddingX: "16px",
  fontSize: "14px",
  fontWeight: "600",
  lineHeight: "20px",
  cursor: "pointer",
  background: "#2563eb",
  color: "#fff",
} satisfies Sprinkles;
