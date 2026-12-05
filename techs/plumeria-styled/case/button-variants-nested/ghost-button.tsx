import { styled } from "@plumeria/react";
import { Button } from "./button";

// styled(Component) across a module boundary — the compiler reads the import and
// flattens the chain into one component.
export const GhostButton = styled(Button)({
  color: "#374151",
  backgroundColor: "transparent",
  borderColor: "#d1d5db"
});
