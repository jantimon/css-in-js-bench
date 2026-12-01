// bench-strategy: compose-depth
// vanilla-extract — compose-3 as a REAL 3-level wrapper chain: three React components,
// each prepending its own build-time class name and forwarding the rest down. The class
// names are plain strings from styles.css.ts, so each level costs one string join.
// Default-exports a single-instance render(i) (§6); the harness loops it.
import React, { type FunctionComponent } from "react";
import { btn, lvl1, lvl2 } from "./styles.css";

interface P { className?: string; children?: React.ReactNode }
const join = (own: string, rest?: string) => (rest ? `${own} ${rest}` : own);

const L0: FunctionComponent<P> = ({ className, children }) => <button className={join(btn, className)}>{children}</button>;
const L1: FunctionComponent<P> = ({ className, children }) => <L0 className={join(lvl1, className)}>{children}</L0>;
const L2: FunctionComponent<P> = ({ className, children }) => <L1 className={join(lvl2, className)}>{children}</L1>;
export default (i: number) => <L2>{i}</L2>;
