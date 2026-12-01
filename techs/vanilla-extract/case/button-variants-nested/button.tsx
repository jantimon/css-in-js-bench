import React from "react";
import { button } from "./button.css";

export const Button = ({ className, children }: { className?: string; children?: React.ReactNode }) => (
  <button className={className ? `${button} ${className}` : button}>{children}</button>
);
