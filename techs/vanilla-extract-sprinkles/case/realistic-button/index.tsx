// vanilla-extract Sprinkles — the DenseButton. The plain and responsive declarations are
// sprinkle props on a Box, with the desktop flip as conditional values. The border,
// the WCAG ::before tap target and the state selectors stay in styles.css.ts.
//
// realistic-button varies variant/disabled/icon by index: the button alternates
// standard/primary, is disabled every 5th instance, and shows the icon on even instances.
// Default-exports a single-instance render(i) (§6).
import React from "react";
import clsx from "clsx";
import { Box } from "../../box";
import * as styles from "./styles.css";

const colours = {
  primary: { color: "#fff", background: "#444" },
  standard: { color: "#000", background: "#eee" },
} as const;

const Icon = () => (
  <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
    <path d="M8 0l2 6h6l-5 4 2 6-5-4-5 4 2-6-5-4h6z" fill="currentColor" />
  </svg>
);

export default (i: number) => {
  const variant = i % 2 ? "primary" : "standard";
  const disabled = i % 5 === 0;
  const hasIcon = i % 2 === 0;
  return (
    <Box
      as="button"
      type="button"
      disabled={disabled}
      className={clsx(styles.button, styles.hover[variant])}
      fontSize={{ base: "16px", desktop: "14px" }}
      lineHeight={{ base: "24px", desktop: "20px" }}
      letterSpacing="0.01em"
      fontWeight="400"
      display={{ base: "flex", desktop: "inline-flex" }}
      width={{ base: "100%", desktop: "auto" }}
      borderRadius="3px"
      alignItems="center"
      justifyContent="center"
      textAlign="center"
      whiteSpace="nowrap"
      cursor="pointer"
      userSelect="none"
      paddingY={{ base: "7px", desktop: "1px" }}
      paddingX={{ base: "15px", desktop: "11px" }}
      position="relative"
      {...colours[variant]}
    >
      {hasIcon && (
        <Box as="span" aria-hidden="true" display="flex" alignItems="center" minHeight={{ base: "24px", desktop: "20px" }} marginRight="12px">
          <Icon />
        </Box>
      )}
      Buy {i}
    </Box>
  );
};
