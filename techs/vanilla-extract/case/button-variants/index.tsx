// bench-strategy: variant-ladder-style-values
// vanilla-extract — button-variants. Three modules, each exporting a STYLE VALUE (not a
// component): base button, ghost override, ghost-primary override. Each level composes
// the one before it with style([parent, {…}]), so the build resolves the ladder to one
// string of three class names, and index.tsx puts that string on ONE element.
// Paired with button-variants-nested, which ships the same ladder as a JSX component API.
import React from "react";
import { ghostPrimaryButton } from "./ghost-primary-button.css";

const GhostPrimaryButton = ({ children }: { children?: React.ReactNode }) => (
  <button className={ghostPrimaryButton}>{children}</button>
);

export default (i: number) => <GhostPrimaryButton>{i}</GhostPrimaryButton>;
