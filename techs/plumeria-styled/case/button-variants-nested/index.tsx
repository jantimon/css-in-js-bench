// bench-strategy: variant-ladder-jsx-components
// Plumeria (styled) — button-variants-nested. Three modules, each exporting a JSX COMPONENT:
// Button, GhostButton extending it, GhostPrimaryButton extending that. The page only
// renders the leaf. Paired with button-variants (same ladder as style values merged at
// one element).
import React from "react";
import { GhostPrimaryButton } from "./ghost-primary-button";

export default (i: number) => <GhostPrimaryButton>{i}</GhostPrimaryButton>;
