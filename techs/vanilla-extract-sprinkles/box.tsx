// The Box component: sprinkle props become atomic class names through the sprinkles()
// lookup, every other prop goes to the element, and `className` joins with clsx. The
// Sprinkles docs describe this pattern (`sprinkles.properties.has`), and the
// vanilla-extract site, Braid and RainbowKit build their Box the same way.
import { createElement, type AllHTMLAttributes, type ElementType, type ReactNode } from "react";
import clsx from "clsx";
import { sprinkles, type Sprinkles } from "./sprinkles.css";

export type BoxProps = Sprinkles &
  Omit<AllHTMLAttributes<HTMLElement>, keyof Sprinkles | "className"> & {
    as?: ElementType;
    className?: string;
    children?: ReactNode;
  };

export const Box = ({ as = "div", className, ...props }: BoxProps) => {
  const atoms: Record<string, unknown> = {};
  const native: Record<string, unknown> = {};
  for (const key in props) {
    const value = (props as Record<string, unknown>)[key];
    if (sprinkles.properties.has(key as keyof Sprinkles)) atoms[key] = value;
    else native[key] = value;
  }
  return createElement(as, { ...native, className: clsx(sprinkles(atoms as Sprinkles), className) });
};
