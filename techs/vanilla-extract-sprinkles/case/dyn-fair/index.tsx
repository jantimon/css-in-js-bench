// bench-strategy: inline-style
// vanilla-extract Sprinkles — atoms exist only for values known at build time, so the
// render-time translateX goes on a plain inline style over the static atoms. Sprinkles
// has no primitive for a value it did not generate. Default-exports render(i) (§6).
import React, { type FunctionComponent } from "react";
import { Box } from "../../box";

interface P {
  translateX: number;
  children?: React.ReactNode;
}

const TranslatedDot: FunctionComponent<P> = ({ translateX, children }) => (
  <Box display="inline-block" width="8px" height="8px" style={{ transform: `translateX(${translateX}px)` }}>
    {children}
  </Box>
);

export default (i: number) => {
  return <TranslatedDot translateX={i}>{i}</TranslatedDot>;
};
