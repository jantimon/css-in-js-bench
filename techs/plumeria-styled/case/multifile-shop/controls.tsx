import { styled } from "@plumeria/react";

import { Button } from "./button";
import { media } from "./tokens.static";

// The two tap targets extend the imported base button with styled(); the compiler reads
// the import and flattens each chain into one component.
export const Wishlist = styled(Button)({
  position: "absolute",
  top: 6,
  right: 6,
  padding: 4,
  fontSize: 18,
  lineHeight: 1,
  color: "#9ca3af",
  backgroundColor: "rgba(255, 255, 255, 0.8)",
  borderRadius: 9999,
  transition: "color 0.15s ease",
  ":hover": {
    color: "#ef4444"
  },
  [media.reduce]: {
    transition: "none"
  }
});

export const AddToCart = styled(Button)({
  position: "relative",
  padding: "8px 12px",
  marginTop: "auto",
  fontSize: 14,
  fontWeight: 600,
  color: "#fff",
  backgroundColor: "#2563eb",
  borderRadius: 6,
  transition: "background-color 0.15s ease",
  ":hover:not(:disabled)": {
    backgroundColor: "#1d4ed8"
  },
  [media.desktop]: {
    padding: "9px 12px"
  },
  [media.reduce]: {
    transition: "none"
  }
});
