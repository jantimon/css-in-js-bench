// vanilla-extract — the DenseButton. A base style holds the responsive flip, the :active
// shadow, the WCAG ::before tap target and :disabled. styleVariants() composes it into a
// primary and a standard class list at build time, so a render only picks one string.
// Default-exports a single-instance render(i) (§6).
//
// realistic-button varies variant/disabled/icon by index: the button alternates
// standard/primary, is disabled every 5th instance, and shows the icon on even instances.
import React from "react";
import { button, icon } from "./styles.css";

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
    <button type="button" className={button[variant]} disabled={disabled}>
      {hasIcon && (
        <span className={icon} aria-hidden="true">
          <Icon />
        </span>
      )}
      Buy {i}
    </button>
  );
};
