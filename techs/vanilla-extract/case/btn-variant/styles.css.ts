import { recipe } from "@vanilla-extract/recipes";

// Variant groups emit in the order they are declared, and a later group wins at equal
// specificity. `inactive` comes first, so the secondary and ghost colours beat the
// inactive colours, as in the other lanes.
export const button = recipe({
  base: {
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 6,
    padding: "8px 16px",
    fontSize: 14,
    lineHeight: "20px",
    fontWeight: 500,
    backgroundColor: "#2563eb",
    color: "#ffffff",
  },
  variants: {
    inactive: {
      true: { backgroundColor: "#d1d5db", color: "#6b7280" },
    },
    variant: {
      primary: {},
      secondary: { backgroundColor: "#f3f4f6", color: "#111827" },
      ghost: { backgroundColor: "transparent", color: "#2563eb" },
    },
    fullWidth: {
      true: { width: "100%" },
    },
  },
  defaultVariants: {
    variant: "primary",
  },
});
