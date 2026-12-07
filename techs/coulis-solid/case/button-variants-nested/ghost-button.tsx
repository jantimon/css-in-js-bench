// @ts-nocheck
import type { JSX } from "@solidjs/web";
import { Button } from "./button";

const ghost = {
  backgroundColor: "transparent",
  borderColor: "#d1d5db",
  color: "#374151",
};

export const GhostButton = (props: { styles?: object; children?: JSX.Element }) => (
  <Button styles={{ ...ghost, ...props.styles }}>{props.children}</Button>
);
