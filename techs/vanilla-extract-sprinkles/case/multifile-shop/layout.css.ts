// Structure rules and the tile container.
import { style } from "@vanilla-extract/css";
import { tile } from "../../sprinkles.css";

export const card = style({
  // Each tile is its own query container (the `tileWide` sprinkles condition reads it),
  // so its children adapt to the column width they land in, not the viewport.
  containerType: "inline-size",
  containerName: tile,
  border: "1px solid #e5e7eb",
  transition: "box-shadow 0.15s ease",
  "@media": {
    "(hover: hover)": { ":hover": { boxShadow: "0 4px 12px rgba(0, 0, 0, 0.08)" } },
    "(prefers-reduced-motion: reduce)": { transition: "none" },
  },
});

export const imagePlaceholder = style({
  background: "linear-gradient(135deg, #f3f4f6 0%, #e5e7eb 100%)",
});
