import { globalStyle, style } from "@vanilla-extract/css";

const desktop = "(min-width: 992px)";
const anchors = "(anchor-name: --test)";

export const tabItem = style({
  display: "block",
  margin: 0,
  padding: 0,
  width: "min-content",
  flexShrink: 0,
  minWidth: "40px",
});

// An empty marker class. The base tab rule must come BEFORE the active rules in the
// sheet (equal specificity), but its hover selector must name the active class. The
// marker breaks that cycle: the tab reads it, and `tabActive` composes it later.
const activeMarker = style({});

export const tab = style({
  borderStyle: "none",
  position: "relative",
  display: "inline-flex",
  alignItems: "center",
  fontSize: "16px",
  lineHeight: "24px",
  letterSpacing: "0.01em",
  fontWeight: 400,
  cursor: "pointer",
  color: "rgba(0, 0, 0, 0.6)",
  backgroundColor: "transparent",
  height: "40px",
  "@media": {
    [desktop]: { fontSize: "14px", lineHeight: "20px" },
  },
  selectors: {
    "&::after": {
      content: '""',
      position: "absolute",
      bottom: 0,
      left: 0,
      right: 0,
      borderBottom: "3px solid transparent",
      transition: "opacity 150ms linear",
    },
    "&::before": {
      position: "absolute",
      content: '""',
      width: "100%",
      minWidth: "40px",
      top: 0,
      bottom: 0,
      height: "100%",
    },
    "&:focus-visible": { outline: "none" },
    "&:focus-visible::after": { borderBottom: "3px solid #007bc7" },
    [`&:not(${activeMarker}):hover:not(:disabled)`]: { color: "#000" },
    [`&:not(${activeMarker}):hover:not(:disabled)::after`]: { borderBottomColor: "#ddd" },
    [`&:not(${activeMarker}):disabled`]: { color: "rgba(0, 0, 0, 0.26)", cursor: "default" },
  },
});

export const tabActive = style([
  activeMarker,
  {
    color: "#000",
    "@supports": {
      [anchors]: {
        anchorName: "--active-tab",
        selectors: {
          "&::after": { borderBottomColor: "#ddd", opacity: 0 },
        },
      },
    },
    selectors: {
      "&::after": { borderBottomColor: "#eeb524" },
    },
  },
]);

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
  gap: "24px",
  boxShadow: "inset 0 -1px 0 0 #ddd",
  margin: 0,
  padding: 0,
  listStyle: "none",
  scrollbarWidth: "none",
  selectors: {
    "&::-webkit-scrollbar": { display: "none" },
  },
  "@supports": {
    [anchors]: {
      selectors: {
        "&::before": {
          content: '""',
          position: "absolute",
          bottom: 0,
          positionAnchor: "--active-tab",
          left: "anchor(left)",
          right: "anchor(right)",
          height: "3px",
          backgroundColor: "#eeb524",
          transition: "left 150ms ease-out, right 150ms ease-out",
        },
      },
    },
  },
});

export const tablistFull = style({});

// style() only styles its own element. Rules for the children of the list go through
// globalStyle(), the documented way to target descendants.
globalStyle(`${tablistFull} > li`, {
  flex: 1,
  display: "flex",
  justifyContent: "center",
});
globalStyle(`${tablistFull} button`, {
  flex: 1,
});
