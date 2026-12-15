import { style } from "@vanilla-extract/css";
import { ghostButton } from "./ghost-button.css";

export const ghostPrimaryButton = style([
  ghostButton,
  {
    borderColor: "#2563eb",
    color: "#2563eb",
  },
]);
