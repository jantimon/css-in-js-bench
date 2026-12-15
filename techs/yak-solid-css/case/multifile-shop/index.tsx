// bench-strategy: same-as-product-grid-multifile
// @yak/solid (css prop) — multifile-shop. The SAME tile as product-grid (same DOM, same
// CSS, same product data), laid out the way a design system ships it: shared fragments
// in tokens.ts, a base button in button.ts, and the primitives split by role over
// layout / controls / text. The css prop folds on the element where it is WRITTEN and
// resolves interpolated fragments at build time, so an imported fragment costs nothing
// — but a $-prop closure reads component scope, so the three dynamic halves cannot
// leave this file. That asymmetry is the point of the cell.
import { css } from "@yak/solid";
import { srOnly } from "./tokens";
import { button } from "./button";
import { card, imageWrap, imagePlaceholder } from "./layout";
import { wishlist, addToCart } from "./controls";
import { badge, title, rating, ratingFill, priceRow, oldPrice, nowPrice } from "./text";

interface Product {
  i: number;
  title: string;
  price: number;
  discount: number;
  rating: number;
  inStock: boolean;
  wishlisted: boolean;
}

// The product arrives as an accessor, as in every Solid lane. Each css-prop closure reads
// it in place, so the class follows the product.
const Tile = (props: { p: () => Product }) => {
  return (
    <li css={css`${card}`}>
      <div css={css`${imageWrap}`}>
        <div aria-hidden="true" css={css`${imagePlaceholder}`} />
        {props.p().discount > 0 && (
          <span
            css={css`
              ${badge};
              ${() => props.p().discount >= 30 && css`background: #dc2626;`}
            `}
          >
            <span css={css`${srOnly}`}>Reduced by </span>-{props.p().discount}%
          </span>
        )}
        <button
          type="button"
          aria-pressed={props.p().wishlisted ? "true" : "false"}
          aria-label={props.p().wishlisted ? "Remove from wishlist" : "Add to wishlist"}
          css={css`
            ${button};
            ${wishlist};
            ${() => props.p().wishlisted && css`color: #ef4444;`}
          `}
        >
          <span aria-hidden="true">♥</span>
        </button>
      </div>
      <h3 css={css`${title}`}>{props.p().title}</h3>
      <div role="img" aria-label={`Rated ${props.p().rating} out of 5`} css={css`${rating}`}>
        <div
          aria-hidden="true"
          css={css`
            ${ratingFill};
            width: ${() => (props.p().rating / 5) * 100}%;
          `}
        />
      </div>
      <div css={css`${priceRow}`}>
        {props.p().discount > 0 && (
          <span css={css`${oldPrice}`}>
            <span css={css`${srOnly}`}>Was </span>${(props.p().price * (1 + props.p().discount / 100)).toFixed(2)}
          </span>
        )}
        <span css={css`${nowPrice}`}>
          {props.p().discount > 0 && <span css={css`${srOnly}`}>Now </span>}${props.p().price.toFixed(2)}
        </span>
      </div>
      <button
        disabled={!props.p().inStock}
        aria-label={props.p().inStock ? `Add ${props.p().title} to cart` : `${props.p().title} is sold out`}
        css={css`
          ${button};
          ${addToCart};
          ${() =>
            !props.p().inStock &&
            css`
              background: #d1d5db;
              color: #6b7280;
              cursor: not-allowed;
            `}
        `}
      >
        {props.p().inStock ? "Add to cart" : "Sold out"}
      </button>
    </li>
  );
};

export default (i: () => number) => {
  // ONE product built from i with the same per-item formula as every other lane.
  // Cached on the index: `Tile` reads the product many times per render and a dynamic JSX
  // prop compiles to a getter, so the accessor is forwarded as a plain prop and the object
  // is built once per distinct index instead of once per read.
  let last = NaN;
  let cached!: Product;
  const p = (): Product => {
    const n = i();
    if (n !== last) {
      last = n;
      cached = {
        i: n,
        title: "Product " + n,
        price: (n % 50) + 9.99,
        discount: n % 4 === 0 ? (n % 3 === 0 ? 40 : 20) : 0,
        rating: (n % 5) + 1,
        inStock: n % 7 !== 0,
        wishlisted: n % 6 === 0,
      };
    }
    return cached;
  };
  return <Tile p={p} />;
};
