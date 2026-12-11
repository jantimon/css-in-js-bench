// bench-strategy: dynamic-style-fn
// Plumeria (styled) — a prop read in the rule IS the documented path for a runtime value:
// it compiles to one static atomic class holding a CSS variable plus an inline style that
// sets it, so 1,000 distinct values still share a single rule. Default-exports render(i)
// (§6); the harness loops it.
import React from "react";
import { styled } from "@plumeria/react";

const TranslatedDot = styled.div({
  display: "inline-block",
  width: 8,
  height: 8,
  transform: (props: { translateX: number }) => `translateX(${props.translateX}px)`,
});

export default (i: number) => {
  return <TranslatedDot translateX={i}>{i}</TranslatedDot>;
};
