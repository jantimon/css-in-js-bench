// bench-strategy: compose-depth
// Plumeria (styled) — compose-3: each level extends the one below with styled(), and the
// compiler flattens the chain into one component at build time.
import React from "react";
import { styled } from "@plumeria/react";

const L0 = styled.button({
  display: "inline-flex",
  alignItems: "center",
  padding: "8px 16px",
  color: "#fff",
  background: "#2563eb",
  borderRadius: 6
});
const L1 = styled(L0)({ paddingLeft: 2, borderLeft: "1px solid hsl(53 70% 50%)" });
const L2 = styled(L1)({ paddingLeft: 4, borderLeft: "2px solid hsl(106 70% 50%)" });
export default (i: number) => <L2>{i}</L2>;
