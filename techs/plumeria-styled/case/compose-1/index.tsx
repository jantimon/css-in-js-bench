// bench-strategy: compose-depth
// Plumeria (styled) — compose-1, the depth-sweep control: ONE styled component carrying
// only the compose-3 base-level styles, no styled(styled) chain to flatten.
import React from "react";
import { styled } from "@plumeria/react";

const ComposedButton = styled.button({
  display: "inline-flex",
  alignItems: "center",
  padding: "8px 16px",
  color: "#fff",
  background: "#2563eb",
  borderRadius: 6
});

export default (i: number) => <ComposedButton>{i}</ComposedButton>;
