import React from "react";
import { GhostButton } from "./ghost-button";
import { ghostPrimaryButton } from "./ghost-primary-button.css";

export const GhostPrimaryButton = ({ children }: { children?: React.ReactNode }) => (
  <GhostButton className={ghostPrimaryButton}>{children}</GhostButton>
);
