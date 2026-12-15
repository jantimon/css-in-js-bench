import React from "react";
import type { BoxProps } from "../../box";
import { Button } from "./button";

export const GhostButton = (props: BoxProps) => (
  <Button {...{
  background: "transparent",
  borderColor: "#d1d5db",
  color: "#374151",
}} {...props} />
);
