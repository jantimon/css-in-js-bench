// bench-strategy: inline-style
// vanilla-extract — the value exists only at render time, so no build step can put it in
// the sheet. The lane keeps one static class from styles.css.ts and passes the
// per-instance transform as a plain inline style. Default-exports render(i) (§6); the
// harness loops it.
import React, { type FunctionComponent } from "react";
import { dynBase } from "./styles.css";

interface P {
  translateX: number;
  children?: React.ReactNode;
}

const TranslatedDot: FunctionComponent<P> = ({ translateX, children }) => (
  <div className={dynBase} style={{ transform: `translateX(${translateX}px)` }}>{children}</div>
);

export default (i: number) => {
  return <TranslatedDot translateX={i}>{i}</TranslatedDot>;
};
