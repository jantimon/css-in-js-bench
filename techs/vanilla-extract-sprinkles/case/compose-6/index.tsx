// bench-strategy: compose-depth
// vanilla-extract Sprinkles — compose-6 as a REAL 6-level wrapper chain. Each level sets
// its own sprinkle props and spreads the props it received after them, so an outer level
// wins, as a later class wins in the other lanes. Only the leaf Box resolves the merged
// props to atomic class names. Default-exports a single-instance render(i) (§6).
import React, { type FunctionComponent } from "react";
import { Box, type BoxProps } from "../../box";

const L0: FunctionComponent<BoxProps> = (props) => (
  <Box as="button" display="inline-flex" alignItems="center" borderRadius="6px" paddingY="8px" paddingX="16px" background="#2563eb" color="#fff" {...props} />
);
const L1: FunctionComponent<BoxProps> = (props) => <L0 borderLeft="1px solid hsl(53 70% 50%)" paddingLeft="2px" {...props} />;
const L2: FunctionComponent<BoxProps> = (props) => <L1 borderLeft="2px solid hsl(106 70% 50%)" paddingLeft="4px" {...props} />;
const L3: FunctionComponent<BoxProps> = (props) => <L2 borderLeft="3px solid hsl(159 70% 50%)" paddingLeft="6px" {...props} />;
const L4: FunctionComponent<BoxProps> = (props) => <L3 borderLeft="4px solid hsl(212 70% 50%)" paddingLeft="8px" {...props} />;
const L5: FunctionComponent<BoxProps> = (props) => <L4 borderLeft="5px solid hsl(265 70% 50%)" paddingLeft="10px" {...props} />;
export default (i: number) => <L5>{i}</L5>;
