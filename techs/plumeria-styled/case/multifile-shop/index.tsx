// bench-strategy: same-as-product-grid-multifile
// The product-grid workload is split into design-system modules that export styled
// components. Plumeria flattens the cross-module styled() chains and resolves the `sx`
// variants to literal class names just as it does in one file.
import React, { type FunctionComponent } from "react";
import * as css from "@plumeria/core";
import { shared } from "./tokens";
import { Card, ImageWrap, ImagePlaceholder } from "./layout";
import { Wishlist, AddToCart } from "./controls";
import { Badge, Title, Rating, RatingFill, PriceRow, OldPrice, NowPrice } from "./text";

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
