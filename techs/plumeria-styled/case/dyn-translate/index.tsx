// Plumeria (styled) — HIGH-cardinality dynamic transform. The prop is read in the rule,
// exactly as in dyn-fair: one shared atomic class carrying a CSS variable, the value on an
// inline style. Default-exports render(i) (§6); the harness loops it.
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
