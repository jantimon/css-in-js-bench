// Each element is a styled component; shared layers and variants are composed at the call
// site through `sx`. Plumeria nesting is one-directional, so conditional target sizes use
// `@media { "::before": { … } }` rather than placing the media query inside the
// pseudo-selector.
import React, { type FunctionComponent } from "react";
import * as css from "@plumeria/core";
import { styled } from "@plumeria/react";

const desktop = "@media (min-width: 992px)";
const coarse = "@media (hover: none) and (pointer: coarse)";
const fine = "@media (hover: hover) and (pointer: fine)";
const reduce = "@media (prefers-reduced-motion: reduce)";
const wide = "@container tile (min-width: 240px)";

const shared = css.create({
  srOnly: {
    position: "absolute",
    width: 1,
    height: 1,
    padding: 0,
    margin: -1,
    overflow: "hidden",
    whiteSpace: "nowrap",
    borderWidth: 0,
    clip: "rect(0, 0, 0, 0)"
  },
  minTarget: {
    "::before": {
      position: "absolute",
      inset: "50%",
      width: "100%",
      height: "100%",
      content: '""',
      translate: "-50% -50%"
    },
    [coarse]: {
      "::before": {
        minWidth: 44,
        minHeight: 44
      }
    },
    [fine]: {
      "::before": {
        minWidth: 24,
        minHeight: 24
      }
    }
  },
  focusRing: {
    ":focus-visible": {
      outline: "2px solid #2563eb",
      outlineOffset: 2
    },
  },
});

const Card = styled.li({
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
  [reduce]: {
    transition: "none"
  }
});

const ImageWrap = styled.div({
  position: "relative",
  aspectRatio: "1",
  overflow: "hidden",
  backgroundColor: "#f3f4f6",
  borderRadius: 6
});

const ImagePlaceholder = styled.div({
  position: "absolute",
  inset: 0,
  backgroundImage: "linear-gradient(135deg, #f3f4f6 0%, #e5e7eb 100%)",
});

const Badge = styled.span({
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

const Wishlist = styled.button({
  position: "absolute",
  top: 6,
  right: 6,
  padding: 4,
  fontSize: 18,
  lineHeight: 1,
  color: "#9ca3af",
  cursor: "pointer",
  backgroundColor: "rgba(255, 255, 255, 0.8)",
  borderWidth: 0,
  borderRadius: 9999,
  transition: "color 0.15s ease",
  ":hover": {
    color: "#ef4444"
  },
  [reduce]: {
    transition: "none"
  }
});

const Title = styled.h3({
  margin: "8px 0 4px",
  overflow: "hidden",
  textOverflow: "ellipsis",
  fontSize: 14,
  fontWeight: 500,
  whiteSpace: "nowrap",
  [desktop]: {
    fontSize: 15
  },
  [wide]: {
    fontSize: 16
  }
});

const Rating = styled.div({
  height: 8,
  overflow: "hidden",
  backgroundColor: "#e5e7eb",
  borderRadius: 4
});

const RatingFill = styled.div({
  width: (props: { pct: number }) => `${props.pct}%`,
  height: "100%",
  backgroundColor: "#fbbf24",
});

const PriceRow = styled.div({
  display: "flex",
  gap: 6,
  alignItems: "baseline",
  margin: "6px 0 10px",
  [wide]: {
    gap: 10
  }
});

const OldPrice = styled.span({
  fontSize: 12,
  color: "#9ca3af",
  textDecoration: "line-through"
});

const NowPrice = styled.span({
  fontSize: 16,
  fontWeight: 700,
  color: "#111827"
});

const AddToCart = styled.button({
  position: "relative",
  padding: "8px 12px",
  marginTop: "auto",
  fontSize: 14,
  fontWeight: 600,
  color: "#fff",
  cursor: "pointer",
  backgroundColor: "#2563eb",
  borderWidth: 0,
  borderRadius: 6,
  transition: "background-color 0.15s ease",
  ":hover:not(:disabled)": {
    backgroundColor: "#1d4ed8"
  },
  [desktop]: {
    padding: "9px 12px"
  },
  [reduce]: {
    transition: "none"
  }
});

const styles = css.create({
  badgeHigh: {
    backgroundColor: "#dc2626"
  },
  wishlistOn: {
    color: "#ef4444"
  },
  addToCartDisabled: {
    color: "#6b7280",
    cursor: "not-allowed",
    backgroundColor: "#d1d5db"
  },
});

interface Product {
  i: number;
  title: string;
  price: number;
  discount: number;
  rating: number;
  inStock: boolean;
  wishlisted: boolean;
}

const Tile: FunctionComponent<{ p: Product }> = ({ p }) => (
  <Card>
    <ImageWrap>
      <ImagePlaceholder aria-hidden="true" />
      {p.discount > 0 && (
        <Badge sx={p.discount >= 30 && styles.badgeHigh}>
          <span sx={shared.srOnly}>Reduced by </span>-{p.discount}%
        </Badge>
      )}
      <Wishlist
        type="button"
        aria-pressed={p.wishlisted}
        aria-label={p.wishlisted ? "Remove from wishlist" : "Add to wishlist"}
        sx={[shared.focusRing, shared.minTarget, p.wishlisted && styles.wishlistOn]}
      >
        <span aria-hidden="true">♥</span>
      </Wishlist>
    </ImageWrap>
    <Title>{p.title}</Title>
    <Rating role="img" aria-label={`Rated ${p.rating} out of 5`}>
      <RatingFill aria-hidden="true" pct={(p.rating / 5) * 100} />
    </Rating>
    <PriceRow>
      {p.discount > 0 && (
        <OldPrice>
          <span sx={shared.srOnly}>Was </span>${(p.price * (1 + p.discount / 100)).toFixed(2)}
        </OldPrice>
      )}
      <NowPrice>
        {p.discount > 0 && <span sx={shared.srOnly}>Now </span>}${p.price.toFixed(2)}
      </NowPrice>
    </PriceRow>
    <AddToCart
      disabled={!p.inStock}
      aria-label={p.inStock ? `Add ${p.title} to cart` : `${p.title} is sold out`}
      sx={[shared.focusRing, shared.minTarget, !p.inStock && styles.addToCartDisabled]}
    >
      {p.inStock ? "Add to cart" : "Sold out"}
    </AddToCart>
  </Card>
);

export default (i: number) => {
  const p: Product = {
    i,
    title: "Product " + i,
    price: (i % 50) + 9.99,
    discount: i % 4 === 0 ? (i % 3 === 0 ? 40 : 20) : 0,
    rating: (i % 5) + 1,
    inStock: i % 7 !== 0,
    wishlisted: i % 6 === 0,
  };
  return <Tile p={p} />;
};
