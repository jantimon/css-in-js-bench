// The rating fill.
import { createVar, style } from "@vanilla-extract/css";

// The fill width is a render-time value: a scoped CSS variable, set per tile with
// assignInlineVars(). Sprinkles has no atom for a value it did not generate.
export const pct = createVar();

export const ratingFill = style({ width: pct });
