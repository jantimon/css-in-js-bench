// bench-strategy: variant-ladder-style-values
// vanilla-extract Sprinkles — button-variants. Three modules, each exporting a STYLE
// VALUE: a set of sprinkle props. index.tsx spreads all three onto ONE Box, later
// spreads winning, so the element gets one atomic class for each property with no
// override classes. Paired with button-variants-nested (the same ladder as components).
import React from "react";
import { Box } from "../../box";
import { button } from "./button";
import { ghostButton } from "./ghost-button";
import { ghostPrimaryButton } from "./ghost-primary-button";

const GhostPrimaryButton = ({ children }: { children?: React.ReactNode }) => (
  <Box as="button" {...button} {...ghostButton} {...ghostPrimaryButton}>{children}</Box>
);

export default (i: number) => <GhostPrimaryButton>{i}</GhostPrimaryButton>;
