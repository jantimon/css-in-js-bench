// The lane's design system: one atomic class per property, value and condition, built
// at compile time. Cases set these as Box props. Rules that atoms cannot express
// (pseudo-elements, complex selectors, @supports) stay in each case's .css.ts.
//
// The value lists hold the values the 13 cases use, as a design system's token scale
// would. Arrays are the documented form for values that are valid CSS as written.
import { createContainer } from "@vanilla-extract/css";
import { createSprinkles, defineProperties } from "@vanilla-extract/sprinkles";

// The product tile is a query container. Atoms can target it through `tileWide`.
export const tile = createContainer();

const space = ["0", "1px", "2px", "4px", "6px", "7px", "8px", "9px", "10px", "11px", "12px", "15px", "16px", "24px", "auto"];
const colors = [
  "#fff", "#ffffff", "#000", "#111827", "#374151", "#6b7280", "#9ca3af", "#2563eb", "#444", "#eee",
  "#f3f4f6", "#d1d5db", "#e5e7eb", "#ef4444", "#f59e0b", "#dc2626", "#fbbf24",
  "rgba(0, 0, 0, 0.6)", "rgba(0, 0, 0, 0.26)", "rgba(255, 255, 255, 0.8)", "transparent",
];

const responsiveProperties = defineProperties({
  // Conditions emit in this order, so a container rule wins over a media rule.
  conditions: {
    base: {},
    desktop: { "@media": "(min-width: 992px)" },
    tileWide: { "@container": `${tile} (min-width: 240px)` },
  },
  defaultCondition: "base",
  properties: {
    display: ["none", "block", "inline-block", "flex", "inline-flex"],
    position: ["relative", "absolute"],
    flexDirection: ["row", "column"],
    flexWrap: ["nowrap", "wrap"],
    flexShrink: ["0", "1"],
    flex: ["1"],
    alignItems: ["center", "baseline", "stretch"],
    justifyContent: ["center", "flex-start", "flex-end"],
    gap: ["6px", "10px", "24px"],
    paddingTop: space,
    paddingRight: space,
    paddingBottom: space,
    paddingLeft: space,
    marginTop: space,
    marginRight: space,
    marginBottom: space,
    marginLeft: space,
    top: ["0", "6px"],
    right: ["0", "6px"],
    bottom: ["0"],
    left: ["0", "6px"],
    inset: ["0"],
    width: ["8px", "100%", "auto", "min-content"],
    height: ["8px", "40px", "100%"],
    minWidth: ["40px"],
    minHeight: ["20px", "24px"],
    aspectRatio: ["1"],
    overflow: ["hidden"],
    overflowX: ["auto"],
    fontSize: ["12px", "14px", "15px", "16px", "18px"],
    fontWeight: ["400", "500", "600", "700"],
    lineHeight: ["1", "20px", "24px"],
    letterSpacing: ["0.01em"],
    textAlign: ["center"],
    whiteSpace: ["nowrap"],
    textOverflow: ["ellipsis"],
    textDecoration: ["line-through"],
    userSelect: ["none"],
    listStyle: ["none"],
    cursor: ["pointer", "default", "not-allowed"],
    color: colors,
    background: colors,
    borderRadius: ["3px", "4px", "6px", "8px", "9999px"],
    borderStyle: ["none", "solid"],
    borderWidth: ["0", "1px"],
    borderColor: ["transparent", "#d1d5db", "#2563eb"],
    borderLeft: [
      "1px solid hsl(53 70% 50%)",
      "2px solid hsl(106 70% 50%)",
      "3px solid hsl(159 70% 50%)",
      "4px solid hsl(212 70% 50%)",
      "5px solid hsl(265 70% 50%)",
    ],
    boxShadow: ["inset 0 -1px 0 0 #ddd"],
  },
  shorthands: {
    padding: ["paddingTop", "paddingRight", "paddingBottom", "paddingLeft"],
    paddingX: ["paddingLeft", "paddingRight"],
    paddingY: ["paddingTop", "paddingBottom"],
    margin: ["marginTop", "marginRight", "marginBottom", "marginLeft"],
    marginX: ["marginLeft", "marginRight"],
    marginY: ["marginTop", "marginBottom"],
  },
});

export const sprinkles = createSprinkles(responsiveProperties);
export type Sprinkles = Parameters<typeof sprinkles>[0];
