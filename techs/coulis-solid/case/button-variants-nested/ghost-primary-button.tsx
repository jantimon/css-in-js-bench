// @ts-nocheck
import type { JSX } from "@solidjs/web";
import { GhostButton } from "./ghost-button";

const ghostPrimary = {
  borderColor: "#2563eb",
  color: "#2563eb",
};

export const GhostPrimaryButton = (props: { children?: JSX.Element }) => (
  <GhostButton styles={ghostPrimary}>{props.children}</GhostButton>
);
