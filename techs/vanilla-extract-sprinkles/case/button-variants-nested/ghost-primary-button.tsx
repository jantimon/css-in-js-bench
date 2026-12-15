import React from "react";
import type { BoxProps } from "../../box";
import { GhostButton } from "./ghost-button";

export const GhostPrimaryButton = (props: BoxProps) => (
  <GhostButton {...{
  borderColor: "#2563eb",
  color: "#2563eb",
}} {...props} />
);
