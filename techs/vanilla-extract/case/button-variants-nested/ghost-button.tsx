import React from "react";
import { Button } from "./button";
import { ghostButton } from "./ghost-button.css";

export const GhostButton = ({ className, children }: { className?: string; children?: React.ReactNode }) => (
  <Button className={className ? `${ghostButton} ${className}` : ghostButton}>{children}</Button>
);
