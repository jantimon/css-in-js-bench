// bench-strategy: compose-depth
// Plumeria (styled) — compose-6, the depth-sweep upper bracket: the compose-3 chain extended
// three more levels (L3–L5), each adding one small border-left/padding-left declaration,
// so the build flattens a 6-deep styled(styled) chain.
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
const L3 = styled(L2)({ paddingLeft: 6, borderLeft: "3px solid hsl(159 70% 50%)" });
const L4 = styled(L3)({ paddingLeft: 8, borderLeft: "4px solid hsl(212 70% 50%)" });
const L5 = styled(L4)({ paddingLeft: 10, borderLeft: "5px solid hsl(265 70% 50%)" });
export default (i: number) => <L5>{i}</L5>;
