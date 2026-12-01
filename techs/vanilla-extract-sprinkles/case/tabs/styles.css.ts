// The tab rules that atoms cannot express: the ::before and ::after pseudo-elements,
// focus and hover selectors, the hidden scrollbar and the anchor-positioned underline
// under @supports. The plain declarations are sprinkle props in the components.
import { style } from "@vanilla-extract/css";

const anchors = "(anchor-name: --test)";

export const tab = style({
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
  // tabActive is declared below, so that its rules come later in the sheet. A getter
  // reads it lazily: the docs' pattern for circular selectors.
  get selectors() {
    return {
      "&:focus-visible::after": { borderBottom: "3px solid #007bc7" },
      [`&:not(${tabActive}):hover:not(:disabled)`]: { color: "#000" },
      [`&:not(${tabActive}):hover:not(:disabled)::after`]: { borderBottomColor: "#ddd" },
    };
  },
});

export const tabActive = style({
  "::after": { borderBottomColor: "#eeb524" },
  "@supports": {
    [anchors]: {
      anchorName: "--active-tab",
      "::after": { borderBottomColor: "#ddd", opacity: 0 },
    },
  },
});

export const tablist = style({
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
