import { style, styleVariants } from "@vanilla-extract/css";

const desktop = "(min-width: 992px)";

const base = style({
  fontSize: 16,
  lineHeight: "24px",
  letterSpacing: "0.01em",
  fontWeight: 400,
  display: "flex",
  width: "100%",
  border: "1px solid rgba(0, 0, 0, 0.2)",
  borderRadius: 3,
  alignItems: "center",
  justifyContent: "center",
  textAlign: "center",
  whiteSpace: "nowrap",
  cursor: "pointer",
  userSelect: "none",
  padding: "7px 15px",
  position: "relative",
  "@media": {
    [desktop]: {
      fontSize: 14,
      lineHeight: "20px",
      padding: "1px 11px",
      display: "inline-flex",
      width: "auto",
    },
  },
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
  // Two classes of specificity, so it beats the variant colours whatever the order.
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

const palette = {
  primary: { color: "#fff", background: "#444", hover: "#000" },
  standard: { color: "#000", background: "#eee", hover: "#ddd" },
};

// One class list for each variant, the base composed in: the documented
// styleVariants() mapping form.
export const button = styleVariants(palette, ({ color, background, hover }) => [
  base,
  {
    color,
    backgroundColor: background,
    selectors: {
      "&:link, &:visited": { color, backgroundColor: background },
      "&:hover:not(:active, :disabled), &:focus-visible:not(:active, :disabled)": { backgroundColor: hover },
    },
  },
]);

export const icon = style({
  display: "flex",
  alignItems: "center",
  minHeight: 24,
  marginRight: 12,
  "@media": {
    [desktop]: { minHeight: 20 },
  },
});
