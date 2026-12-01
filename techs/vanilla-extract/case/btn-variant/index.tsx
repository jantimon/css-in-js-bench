// vanilla-extract — the variant/state button through recipe(), the library's documented
// variant API. The build emits one class per variant value, and the small recipe
// runtime picks the class list for each prop set. Default-exports a single-instance
// render(i) (§6); the harness loops it.
import React, { type FunctionComponent } from "react";
import { button } from "./styles.css";

interface P {
  $active?: boolean;
  $fullWidth?: boolean;
  $variant?: "primary" | "secondary" | "ghost";
  children?: React.ReactNode;
}

const Button: FunctionComponent<P> = ({ $active, $fullWidth, $variant, children }) => (
  <button className={button({ active: !!$active, variant: $variant, fullWidth: !!$fullWidth })}>{children}</button>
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
