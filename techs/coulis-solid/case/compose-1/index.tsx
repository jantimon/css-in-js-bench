// bench-strategy: compose-depth
// Coulis on Solid — compose-1, the depth-sweep control: one component whose static
// styles are created once in the module scope, carrying the compose-3 base-level
// declarations.
import type { JSX } from "@solidjs/web";
import { createStyles } from "../../coulis";

const l0 = createStyles({ display: "inline-flex", alignItems: "center", borderRadius: 6, padding: "8px 16px", background: "#2563eb", color: "#fff" });

const ComposedButton = (props: { children?: JSX.Element }) => <button class={l0}>{props.children}</button>;

export default (i: () => number) => <ComposedButton>{i()}</ComposedButton>;
