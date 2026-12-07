// bench-strategy: inline-style
// Coulis on Solid — the documented best practice for a fully dynamic value: static
// styles are created once in the module scope (ONE set of class names for all
// instances) and the per-instance transform is a plain inline style, so no per-value
// rule is created.
import type { JSX } from "@solidjs/web";
import { createStyles } from "../../coulis";

interface P {
  translateX: number;
  children?: JSX.Element;
}

const dot = createStyles({ display: "inline-block", width: 8, height: 8 });

const TranslatedDot = (props: P) => (
  <div class={dot} style={{ transform: `translateX(${props.translateX}px)` }}>{props.children}</div>
);

export default (i: () => number) => {
  return <TranslatedDot translateX={i()}>{i()}</TranslatedDot>;
};
