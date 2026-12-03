// bench-strategy: variant-ladder-style-values
// Plumeria (styled) — button-variants. Three modules, each exporting a STYLE VALUE (not a
// component): base button, ghost override, ghost-primary override. A style value is
// applied with `sx`, so this is the same code as the `plumeria` lane: index.tsx merges all
// three onto ONE element, resolved at build time, right-wins. The JSX-component form of
// this ladder, built with styled(), is button-variants-nested.
import React from "react";
import "@plumeria/core";
import { buttonStyles } from "./button";
import { ghostStyles } from "./ghost-button";
import { ghostPrimaryStyles } from "./ghost-primary-button";

const GhostPrimaryButton = ({ children }: { children?: React.ReactNode }) => (
  <button sx={[buttonStyles.base, ghostStyles.ghost, ghostPrimaryStyles.ghostPrimary]}>
    {children}
  </button>
);

export default (i: number) => <GhostPrimaryButton>{i}</GhostPrimaryButton>;
