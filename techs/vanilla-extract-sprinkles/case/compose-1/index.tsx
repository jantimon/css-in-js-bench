// bench-strategy: compose-depth
// vanilla-extract Sprinkles — compose-1, the depth-sweep control. One component, one
// Box: the sprinkle props resolve to atomic class names through the sprinkles() lookup.
// Default-exports a single-instance render(i) (§6); the harness loops it.
import React, { type FunctionComponent } from "react";
import { Box } from "../../box";

const ComposedButton: FunctionComponent<{ children?: React.ReactNode }> = ({ children }) => (
  <Box as="button" display="inline-flex" alignItems="center" borderRadius="6px" paddingY="8px" paddingX="16px" background="#2563eb" color="#fff">
    {children}
  </Box>
);

export default (i: number) => <ComposedButton>{i}</ComposedButton>;
