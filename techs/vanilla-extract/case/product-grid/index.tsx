// vanilla-extract — a product-grid TILE. Every class name is a string that
// styles.css.ts exports at build time. The rating width is a render-time value, so it
// goes through createVar() and assignInlineVars(). Compound states (the high badge,
// wishlisted, sold out) compose their base with style([base, {…}]), so the build
// already holds the full class list. Default-exports a single-instance render(i) (§6).
import React, { type FunctionComponent } from "react";
import { assignInlineVars } from "@vanilla-extract/dynamic";
import {
  srOnly, card, imageWrap, imagePlaceholder, wishlist, wishlistOn, addToCart, addToCartDisabled,
  badge, badgeHigh, title, rating, pct, ratingFill, priceRow, oldPrice, nowPrice,
} from "./styles.css";

interface Product {
  i: number;
  title: string;
  price: number;
  discount: number;
  rating: number;
  inStock: boolean;
  wishlisted: boolean;
}

const Tile: FunctionComponent<{ p: Product }> = ({ p }) => {
  const fill = assignInlineVars({ [pct]: (p.rating / 5) * 100 + "%" });
  return (
    <li className={card}>
      <div className={imageWrap}>
        <div aria-hidden="true" className={imagePlaceholder} />
        {p.discount > 0 && (
          <span className={p.discount >= 30 ? badgeHigh : badge}>
            <span className={srOnly}>Reduced by </span>-{p.discount}%
          </span>
        )}
        <button
          type="button"
          aria-pressed={p.wishlisted}
          aria-label={p.wishlisted ? "Remove from wishlist" : "Add to wishlist"}
          className={p.wishlisted ? wishlistOn : wishlist}
        >
          <span aria-hidden="true">♥</span>
        </button>
      </div>
      <h3 className={title}>{p.title}</h3>
      <div role="img" aria-label={`Rated ${p.rating} out of 5`} className={rating}>
        <div aria-hidden="true" className={ratingFill} style={fill} />
      </div>
      <div className={priceRow}>
        {p.discount > 0 && (
          <span className={oldPrice}>
            <span className={srOnly}>Was </span>${(p.price * (1 + p.discount / 100)).toFixed(2)}
          </span>
        )}
        <span className={nowPrice}>
          {p.discount > 0 && <span className={srOnly}>Now </span>}${p.price.toFixed(2)}
        </span>
      </div>
      <button
        disabled={!p.inStock}
        aria-label={p.inStock ? `Add ${p.title} to cart` : `${p.title} is sold out`}
        className={p.inStock ? addToCart : addToCartDisabled}
      >
        {p.inStock ? "Add to cart" : "Sold out"}
      </button>
    </li>
  );
};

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
