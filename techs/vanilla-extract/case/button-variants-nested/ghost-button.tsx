import React from "react";
import clsx from "clsx";
import { Button } from "./button";
import * as styles from "./ghost-button.css";

export const GhostButton = ({ className, children }: { className?: string; children?: React.ReactNode }) => (
  <Button className={clsx(styles.ghostButton, className)}>{children}</Button>
);
