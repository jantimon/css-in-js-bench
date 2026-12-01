// The DenseButton rules that atoms cannot express: the border shorthand, the ::before
// tap target and the state selectors. :disabled and the hover rules carry two or more
// classes of specificity, so they win over the colour atoms.
import { style, styleVariants } from "@vanilla-extract/css";

export const button = style({
  border: "1px solid rgba(0, 0, 0, 0.2)",
  "::before": {
    content: '""',
    position: "absolute",
    inset: "50%",
    translate: "-50% -50%",
    width: "100%",
    height: "100%",
    minWidth: 24,
    minHeight: 24,
  },
  ":disabled": {
    color: "rgba(0, 0, 0, 0.4)",
    backgroundColor: "transparent",
    borderColor: "rgba(0, 0, 0, 0.1)",
    cursor: "default",
  },
  selectors: {
    "&:active:not(:disabled)": {
      boxShadow: "0px 0px 2px rgba(0, 0, 0, 0.16), 0px 2px 4px rgba(0, 0, 0, 0.08)",
    },
  },
});

export const hover = styleVariants({ primary: "#000", standard: "#ddd" }, (backgroundColor) => ({
  selectors: {
    "&:hover:not(:active, :disabled), &:focus-visible:not(:active, :disabled)": { backgroundColor },
  },
}));
