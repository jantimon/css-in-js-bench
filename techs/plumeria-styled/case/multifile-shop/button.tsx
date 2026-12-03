import { styled } from "@plumeria/react";

// The base button every tap target extends — exactly the declarations the wishlist and
// add-to-cart buttons both carry in the single-file product-grid, so the computed CSS is
// unchanged and the two cases stay comparable.
export const Button = styled.button({
  cursor: "pointer",
  borderWidth: 0
});
