import React from "react";
import clsx from "clsx";
import * as styles from "./button.css";

export const Button = ({ className, children }: { className?: string; children?: React.ReactNode }) => (
  <button className={clsx(styles.button, className)}>{children}</button>
);
