import React from "react";
import clsx from "clsx";
import { GhostButton } from "./ghost-button";
import * as styles from "./ghost-primary-button.css";

export const GhostPrimaryButton = ({ className, children }: { className?: string; children?: React.ReactNode }) => (
  <GhostButton className={clsx(styles.ghostPrimaryButton, className)}>{children}</GhostButton>
);
