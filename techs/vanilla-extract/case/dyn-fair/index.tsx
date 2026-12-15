// bench-strategy: dynamic-style-fn
// vanilla-extract — the documented path for a value that exists only at render time:
// createVar() gives a scoped CSS variable, the static class reads it in `transform`, and
// assignInlineVars() from @vanilla-extract/dynamic sets the value as an inline style.
// This matches the dyn-translate lane. Default-exports render(i) (§6); the harness loops it.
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
