import { style } from "@vanilla-extract/css";
import { button } from "./button.css";

// Composition: the ghost class list is "button ghost". The import also puts the button
// rules first in the sheet, so the ghost overrides win at equal specificity.
export const ghostButton = style([
  button,
  {
    background: "transparent",
    borderColor: "#d1d5db",
    color: "#374151",
  },
]);
