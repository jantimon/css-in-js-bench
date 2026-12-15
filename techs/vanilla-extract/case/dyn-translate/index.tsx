// vanilla-extract — HIGH-cardinality dynamic transform through the library's own
// primitive for a runtime value: createVar() gives a scoped CSS variable, the static
// class reads it in `transform`, and assignInlineVars() writes the per-instance value
// as an inline style. 1,000 distinct values share one rule. Default-exports render(i)
// (§6); the harness loops it.
import React, { type FunctionComponent } from "react";
import { assignInlineVars } from "@vanilla-extract/dynamic";
import { dynBase, translateX as translateXVar } from "./styles.css";

interface P {
  translateX: number;
  children?: React.ReactNode;
}

const TranslatedDot: FunctionComponent<P> = ({ translateX, children }) => (
  <div className={dynBase} style={assignInlineVars({ [translateXVar]: `${translateX}px` })}>{children}</div>
);

export default (i: number) => {
  return <TranslatedDot translateX={i}>{i}</TranslatedDot>;
};
