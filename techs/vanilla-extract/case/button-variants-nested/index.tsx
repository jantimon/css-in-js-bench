// bench-strategy: variant-ladder-jsx-components
// vanilla-extract — button-variants-nested. Three modules, each exporting a JSX
// COMPONENT: Button, GhostButton extending it, GhostPrimaryButton extending that. Each
// level adds its own build-time class name and passes the string down, so the page
// renders one element with three classes. Paired with button-variants.
import React from "react";
import { GhostPrimaryButton } from "./ghost-primary-button";

export default (i: number) => <GhostPrimaryButton>{i}</GhostPrimaryButton>;
