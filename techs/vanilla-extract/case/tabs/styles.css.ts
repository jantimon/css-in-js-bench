import { style } from "@vanilla-extract/css";

const desktop = "(min-width: 992px)";
const anchors = "(anchor-name: --test)";

// The full-width variant only changes the children of the list. Each child style
// targets it with `${tablistFull} …&`, as the docs advise for rules about another class.
export const tablistFull = style({});

export const tabItem = style({
  display: "block",
  margin: 0,
  padding: 0,
  width: "min-content",
  flexShrink: 0,
  minWidth: 40,
  selectors: {
    [`${tablistFull} > &`]: { flex: 1, display: "flex", justifyContent: "center" },
  },
});

export const tab = style({
  borderStyle: "none",
  position: "relative",
  display: "inline-flex",
  alignItems: "center",
  fontSize: 16,
  lineHeight: "24px",
  letterSpacing: "0.01em",
  fontWeight: 400,
  cursor: "pointer",
  color: "rgba(0, 0, 0, 0.6)",
  backgroundColor: "transparent",
  height: 40,
  "@media": {
    [desktop]: { fontSize: 14, lineHeight: "20px" },
  },
  "::after": {
    content: '""',
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    borderBottom: "3px solid transparent",
    transition: "opacity 150ms linear",
  },
  "::before": {
    position: "absolute",
    content: '""',
    width: "100%",
    minWidth: 40,
    top: 0,
    bottom: 0,
    height: "100%",
  },
  ":focus-visible": { outline: "none" },
  // tabActive is declared below, so that its rules win over the base tab at equal
  // specificity. A getter reads it lazily: the docs' pattern for circular selectors.
  get selectors() {
    return {
      "&:focus-visible::after": { borderBottom: "3px solid #007bc7" },
      [`&:not(${tabActive}):hover:not(:disabled)`]: { color: "#000" },
      [`&:not(${tabActive}):hover:not(:disabled)::after`]: { borderBottomColor: "#ddd" },
      [`&:not(${tabActive}):disabled`]: { color: "rgba(0, 0, 0, 0.26)", cursor: "default" },
      [`${tablistFull} &`]: { flex: 1 },
    };
  },
});

export const tabActive = style({
  color: "#000",
  "::after": { borderBottomColor: "#eeb524" },
  "@supports": {
    [anchors]: {
      anchorName: "--active-tab",
      "::after": { borderBottomColor: "#ddd", opacity: 0 },
    },
  },
});

export const tabDisabled = style({
  color: "rgba(0, 0, 0, 0.26)",
  cursor: "default",
});

export const tablist = style({
  position: "relative",
  whiteSpace: "nowrap",
  display: "flex",
  flexWrap: "nowrap",
  overflowX: "auto",
  gap: 24,
  boxShadow: "inset 0 -1px 0 0 #ddd",
  margin: 0,
  padding: 0,
  listStyle: "none",
  scrollbarWidth: "none",
  "::-webkit-scrollbar": { display: "none" },
  "@supports": {
    [anchors]: {
      "::before": {
        content: '""',
        position: "absolute",
        bottom: 0,
        positionAnchor: "--active-tab",
        left: "anchor(left)",
        right: "anchor(right)",
        height: 3,
        backgroundColor: "#eeb524",
        transition: "left 150ms ease-out, right 150ms ease-out",
      },
    },
  },
});
