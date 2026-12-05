import { styled } from "@plumeria/react";

import { media } from "./tokens.static";

// Copy, rating and price components. Declarations only — no JSX use site lives here.
export const Badge = styled.span({
  position: "absolute",
  top: 6,
  left: 6,
  padding: "2px 6px",
  fontSize: 12,
  fontWeight: 700,
  color: "#fff",
  backgroundColor: "#f59e0b",
  borderRadius: 4
});

export const Title = styled.h3({
  margin: "8px 0 4px",
  overflow: "hidden",
  textOverflow: "ellipsis",
  fontSize: 14,
  fontWeight: 500,
  whiteSpace: "nowrap",
  [media.desktop]: {
    fontSize: 15
  },
  [media.wide]: {
    fontSize: 16
  }
});

export const Rating = styled.div({
  height: 8,
  overflow: "hidden",
  backgroundColor: "#e5e7eb",
  borderRadius: 4
});

export const RatingFill = styled.div({
  width: (props: { pct: number }) => `${props.pct}%`,
  height: "100%",
  backgroundColor: "#fbbf24",
});

export const PriceRow = styled.div({
  display: "flex",
  gap: 6,
  alignItems: "baseline",
  margin: "6px 0 10px",
  [media.wide]: {
    gap: 10
  }
});

export const OldPrice = styled.span({
  fontSize: 12,
  color: "#9ca3af",
  textDecoration: "line-through"
});

export const NowPrice = styled.span({
  fontSize: 16,
  fontWeight: 700,
  color: "#111827"
});
