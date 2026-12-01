// bench-strategy: variant-ladder-jsx-components
// vanilla-extract — button-variants-nested. Three modules, each exporting a JSX
// COMPONENT: Button, GhostButton extending it, GhostPrimaryButton extending that. Each
// component owns a .css.ts style, takes a `className` prop and joins the two with clsx,
// the form the vanilla-extract docs site, Braid and RainbowKit use. Each component
// module imports its parent before its own .css.ts, so the parent rules come first in
// the sheet and the overrides win at equal specificity. Paired with button-variants.
import React from "react";
import { GhostPrimaryButton } from "./ghost-primary-button";

export default (i: number) => <GhostPrimaryButton>{i}</GhostPrimaryButton>;
