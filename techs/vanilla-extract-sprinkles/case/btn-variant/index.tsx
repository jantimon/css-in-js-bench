// vanilla-extract Sprinkles — the variant/state button. An atomic system picks one value
// per property at render time instead of stacking override classes: the secondary and
// ghost colours win over the inactive colours, which win over the primary colours, as
// in the other lanes. Default-exports a single-instance render(i) (§6).
import React, { type FunctionComponent } from "react";
import { Box } from "../../box";

interface P {
  $active?: boolean;
  $fullWidth?: boolean;
  $variant?: "primary" | "secondary" | "ghost";
  children?: React.ReactNode;
}

const colours = {
  primary: { background: "#2563eb", color: "#ffffff" },
  inactive: { background: "#d1d5db", color: "#6b7280" },
  secondary: { background: "#f3f4f6", color: "#111827" },
  ghost: { background: "transparent", color: "#2563eb" },
} as const;

const Button: FunctionComponent<P> = ({ $active, $fullWidth, $variant, children }) => (
  <Box
    as="button"
    display="inline-flex"
    alignItems="center"
    justifyContent="center"
    borderRadius="6px"
    paddingY="8px"
    paddingX="16px"
    fontSize="14px"
    lineHeight="20px"
    fontWeight="500"
    width={$fullWidth ? "100%" : undefined}
    {...colours[$variant === "secondary" || $variant === "ghost" ? $variant : $active ? "primary" : "inactive"]}
  >
    {children}
  </Box>
);

export default (i: number) => {
  const variant = (["primary", "secondary", "ghost"] as const)[i % 3];
  return (
    <Button
      $active={i % 4 !== 0}
      $fullWidth={i % 3 === 0}
      $variant={variant}
    >
      {i}
    </Button>
  );
};
