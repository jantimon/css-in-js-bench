// vanilla-extract Sprinkles — a product-grid TILE. The plain, responsive and
// container-query declarations are sprinkle prop sets in atoms.ts, spread onto Box and
// picked by state at render time. The hover and reduced-motion rules, the focus rings,
// the ::before tap targets, the gradient and the visually-hidden helper come from
// styles.css.ts. The rating width goes through createVar() and assignInlineVars().
// Default-exports a single-instance render(i) (§6); the harness loops it.
import React, { type FunctionComponent } from "react";
import { assignInlineVars } from "@vanilla-extract/dynamic";
import { Box } from "../../box";
import * as atoms from "./atoms";
import * as css from "./styles.css";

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
  <Box as="li" className={css.card} {...atoms.card}>
    <Box {...atoms.imageWrap}>
      <Box aria-hidden="true" className={css.imagePlaceholder} {...atoms.imagePlaceholder} />
      {p.discount > 0 && (
        <Box as="span" {...(p.discount >= 30 ? atoms.badgeHigh : atoms.badge)}>
          <span className={css.srOnly}>Reduced by </span>-{p.discount}%
        </Box>
      )}
      <Box
        as="button"
        type="button"
        aria-pressed={p.wishlisted}
        aria-label={p.wishlisted ? "Remove from wishlist" : "Add to wishlist"}
        className={css.wishlist}
        {...(p.wishlisted ? atoms.wishlistOn : atoms.wishlist)}
      >
        <span aria-hidden="true">♥</span>
      </Box>
    </Box>
    <Box as="h3" {...atoms.title}>{p.title}</Box>
    <Box role="img" aria-label={`Rated ${p.rating} out of 5`} {...atoms.rating}>
      <Box
        aria-hidden="true"
        className={css.ratingFill}
        style={assignInlineVars({ [css.pct]: (p.rating / 5) * 100 + "%" })}
        {...atoms.ratingFill}
      />
    </Box>
    <Box {...atoms.priceRow}>
      {p.discount > 0 && (
        <Box as="span" {...atoms.oldPrice}>
          <span className={css.srOnly}>Was </span>${(p.price * (1 + p.discount / 100)).toFixed(2)}
        </Box>
      )}
      <Box as="span" {...atoms.nowPrice}>
        {p.discount > 0 && <span className={css.srOnly}>Now </span>}${p.price.toFixed(2)}
      </Box>
    </Box>
    <Box
      as="button"
      disabled={!p.inStock}
      aria-label={p.inStock ? `Add ${p.title} to cart` : `${p.title} is sold out`}
      className={css.addToCart}
      {...(p.inStock ? atoms.addToCart : atoms.addToCartDisabled)}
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
