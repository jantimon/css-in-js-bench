import { style, styleVariants } from "@vanilla-extract/css";

const desktop = "(min-width: 992px)";

export const button = style({
  fontSize: "16px",
  lineHeight: "24px",
  letterSpacing: "0.01em",
  fontWeight: 400,
  display: "flex",
  width: "100%",
  border: "1px solid rgba(0, 0, 0, 0.2)",
  borderRadius: "3px",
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
      fontSize: "14px",
      lineHeight: "20px",
      padding: "1px 11px",
      display: "inline-flex",
      width: "auto",
    },
  },
  selectors: {
    "&:active:not(:disabled)": {
      boxShadow: "0px 0px 2px rgba(0, 0, 0, 0.16), 0px 2px 4px rgba(0, 0, 0, 0.08)",
    },
    "&::before": {
      content: '""',
      position: "absolute",
      inset: "50%",
      translate: "-50% -50%",
      width: "100%",
      height: "100%",
      minWidth: "24px",
      minHeight: "24px",
    },
    // Two classes of specificity, so it beats the variant colours whatever the order.
    "&:disabled": {
      color: "rgba(0, 0, 0, 0.4)",
      backgroundColor: "transparent",
      borderColor: "rgba(0, 0, 0, 0.1)",
      cursor: "default",
    },
  },
});

export const variant = styleVariants({
  primary: {
    color: "#fff",
    backgroundColor: "#444",
    selectors: {
      "&:link, &:visited": { color: "#fff", backgroundColor: "#444" },
      "&:hover:not(:active, :disabled), &:focus-visible:not(:active, :disabled)": { backgroundColor: "#000" },
    },
  },
  standard: {
    color: "#000",
    backgroundColor: "#eee",
    selectors: {
      "&:link, &:visited": { color: "#000", backgroundColor: "#eee" },
      "&:hover:not(:active, :disabled), &:focus-visible:not(:active, :disabled)": { backgroundColor: "#ddd" },
    },
  },
});

export const icon = style({
  display: "flex",
  alignItems: "center",
  minHeight: "24px",
  marginRight: "12px",
  "@media": {
    [desktop]: { minHeight: "20px" },
  },
});
