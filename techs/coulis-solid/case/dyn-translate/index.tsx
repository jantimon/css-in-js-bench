// Coulis on Solid — dyn-translate, the value written directly: every distinct translateX
// goes through createStyles at render. The FIRST render of a value creates its atomic
// rule; a Coulis instance lives for the server lifetime and keeps its rules, so later
// renders of the same value (every timed sample after warmup) are cache lookups: one per
// property, plus the hash of the new value string. The rules are never removed: with
// unbounded values the instance keeps growing, which is why dyn-fair (an inline style)
// is the documented path for them.
import type { JSX } from "@solidjs/web";
import { createStyles } from "../../coulis";

interface P {
  translateX: number;
  children?: JSX.Element;
}

const TranslatedDot = (props: P) => (
  <div class={createStyles({ display: "inline-block", width: 8, height: 8, transform: `translateX(${props.translateX}px)` })}>{props.children}</div>
);

export default (i: () => number) => {
  return <TranslatedDot translateX={i()}>{i()}</TranslatedDot>;
};
