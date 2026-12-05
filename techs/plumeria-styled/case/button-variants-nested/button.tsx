import { styled } from "@plumeria/react";

// The design system's base button. The module's API is the component itself. Longhand
// border-* so the levels above can override the colour alone.
export const Button = styled.button({
  display: "inline-flex",
  gap: 6,
  alignItems: "center",
  justifyContent: "center",
  padding: "8px 16px",
  fontSize: 14,
  fontWeight: 600,
  lineHeight: "20px",
  color: "#fff",
  cursor: "pointer",
  backgroundColor: "#2563eb",
  borderColor: "transparent",
  borderStyle: "solid",
  borderWidth: 1,
  borderRadius: 6
});
