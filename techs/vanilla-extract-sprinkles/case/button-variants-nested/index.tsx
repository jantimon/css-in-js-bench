// bench-strategy: variant-ladder-jsx-components
// vanilla-extract Sprinkles — button-variants-nested. Three modules, each exporting a JSX
// COMPONENT: Button, GhostButton extending it, GhostPrimaryButton extending that. Each
// level sets its sprinkle props and spreads the received props after them, so the outer
// level wins. Only the leaf Box resolves the merged props to atomic class names.
// Paired with button-variants.
import React from "react";
import { GhostPrimaryButton } from "./ghost-primary-button";

export default (i: number) => <GhostPrimaryButton>{i}</GhostPrimaryButton>;
