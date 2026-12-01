// bench-strategy: same-as-product-grid-multifile
// vanilla-extract Sprinkles — multifile-shop. The SAME tile as product-grid (same DOM,
// same CSS), with the sprinkle prop sets and the style() rules split across modules the
// way a design system ships them.
import React, { type FunctionComponent } from "react";
import { assignInlineVars } from "@vanilla-extract/dynamic";
import { Box } from "../../box";
import { srOnly } from "./tokens";
import { card, cardClass, imageWrap, imagePlaceholder, imagePlaceholderClass } from "./layout";
import { wishlist, wishlistOn, wishlistClass, addToCart, addToCartDisabled, addToCartClass } from "./controls";
import { badge, badgeHigh, title as titleAtoms, rating, ratingFill, ratingFillClass, pct, priceRow, oldPrice, nowPrice } from "./text";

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
  <Box as="li" className={cardClass} {...card}>
    <Box {...imageWrap}>
      <Box aria-hidden="true" className={imagePlaceholderClass} {...imagePlaceholder} />
      {p.discount > 0 && (
        <Box as="span" {...(p.discount >= 30 ? badgeHigh : badge)}>
          <span className={srOnly}>Reduced by </span>-{p.discount}%
        </Box>
      )}
      <Box
        as="button"
        type="button"
        aria-pressed={p.wishlisted}
        aria-label={p.wishlisted ? "Remove from wishlist" : "Add to wishlist"}
        className={wishlistClass}
        {...(p.wishlisted ? wishlistOn : wishlist)}
      >
        <span aria-hidden="true">♥</span>
      </Box>
    </Box>
    <Box as="h3" {...titleAtoms}>{p.title}</Box>
    <Box role="img" aria-label={`Rated ${p.rating} out of 5`} {...rating}>
      <Box
        aria-hidden="true"
        className={ratingFillClass}
        style={assignInlineVars({ [pct]: (p.rating / 5) * 100 + "%" })}
        {...ratingFill}
      />
    </Box>
    <Box {...priceRow}>
      {p.discount > 0 && (
        <Box as="span" {...oldPrice}>
          <span className={srOnly}>Was </span>${(p.price * (1 + p.discount / 100)).toFixed(2)}
        </Box>
      )}
      <Box as="span" {...nowPrice}>
        {p.discount > 0 && <span className={srOnly}>Now </span>}${p.price.toFixed(2)}
      </Box>
    </Box>
    <Box
      as="button"
      disabled={!p.inStock}
      aria-label={p.inStock ? `Add ${p.title} to cart` : `${p.title} is sold out`}
      className={addToCartClass}
      {...(p.inStock ? addToCart : addToCartDisabled)}
    >
      {p.inStock ? "Add to cart" : "Sold out"}
    </Box>
  </Box>
);

export default (i: number) => {
  // ONE product built from i with the same per-item formula as the original ITEMS array.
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
