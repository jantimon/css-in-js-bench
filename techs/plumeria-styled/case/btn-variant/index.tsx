// Plumeria (styled) — the variant/state button. The base lives on the styled button and
// the variants pass through its `sx`, which the compiler resolves at build time:
// right-wins, so the ghost/secondary overrides beat the base and the inactive layer.
// Default-exports a single-instance render(i) (§6); the harness loops it.
import React, { type FunctionComponent } from "react";
import * as css from "@plumeria/core";
import { styled } from "@plumeria/react";

const Btn = styled.button({
  display: "inline-flex",
  alignItems: "center",
  justifyContent: "center",
  padding: "8px 16px",
  fontSize: 14,
  fontWeight: 500,
  lineHeight: "20px",
  color: "#ffffff",
  backgroundColor: "#2563eb",
  borderRadius: 6
});

const styles = css.create({
  inactive: {
    color: "#6b7280",
    backgroundColor: "#d1d5db"
  },
  secondary: {
    color: "#111827",
    backgroundColor: "#f3f4f6"
  },
  ghost: {
    color: "#2563eb",
    backgroundColor: "transparent"
  },
  full: {
    width: "100%"
  },
});

interface P {
  $active?: boolean;
  $fullWidth?: boolean;
  $variant?: "primary" | "secondary" | "ghost";
  children?: React.ReactNode;
}

const Button: FunctionComponent<P> = ({ $active, $fullWidth, $variant, children }) => (
  <Btn
    sx={[
      !$active && styles.inactive,
      $variant === "secondary" && styles.secondary,
      $variant === "ghost" && styles.ghost,
      $fullWidth && styles.full,
    ]}
  >
    {children}
  </Btn>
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
