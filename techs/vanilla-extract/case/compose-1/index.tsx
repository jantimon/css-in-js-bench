// bench-strategy: compose-depth
// vanilla-extract — compose-1, the depth-sweep control. One component, one element, one
// class name that styles.css.ts exports as a build-time string. Default-exports a
// single-instance render(i) (§6); the harness loops it.
import React, { type FunctionComponent } from "react";
import { btn } from "./styles.css";

const ComposedButton: FunctionComponent<{ children?: React.ReactNode }> = ({ children }) => <button className={btn}>{children}</button>;

export default (i: number) => <ComposedButton>{i}</ComposedButton>;
