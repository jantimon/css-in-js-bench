import { style } from "@vanilla-extract/css";
import "./button.css";

// The import puts the button rules first in the sheet, so these overrides win at equal
// specificity.
export const ghostButton = style({
  background: "transparent",
  borderColor: "#d1d5db",
  color: "#374151",
});
