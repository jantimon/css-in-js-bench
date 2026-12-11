import { styled } from "@plumeria/react";

import { media } from "./tokens.static";

// Structure components. Declarations only — no JSX use site lives in this module.
export const Grid = styled.ul({
  display: "grid",
  gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
  gap: 8,
  padding: 0,
  margin: 0,
  listStyle: "none",
  "@media (min-width: 640px)": {
    gridTemplateColumns: "repeat(3, minmax(0, 1fr))"
  },
  [media.desktop]: {
    gridTemplateColumns: "repeat(4, minmax(0, 1fr))",
    gap: 16
  }
});

export const Card = styled.li({
  display: "flex",
  flexDirection: "column",
  padding: 12,
  backgroundColor: "#fff",
  borderColor: "#e5e7eb",
  borderStyle: "solid",
  borderWidth: 1,
  borderRadius: 8,
  transition: "box-shadow 0.15s ease",
  containerType: "inline-size",
  containerName: "tile",
  ":hover": {
    boxShadow: "0 4px 12px rgba(0, 0, 0, 0.08)"
  },
  [media.reduce]: {
    transition: "none"
  }
});

export const ImageWrap = styled.div({
  position: "relative",
  aspectRatio: "1",
  overflow: "hidden",
  backgroundColor: "#f3f4f6",
  borderRadius: 6
});

export const ImagePlaceholder = styled.div({
  position: "absolute",
  inset: 0,
  backgroundImage: "linear-gradient(135deg, #f3f4f6 0%, #e5e7eb 100%)",
});
