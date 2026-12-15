// vanilla-extract Sprinkles — the Tabs primitives. The plain declarations are sprinkle
// props on Box, with the state colours picked at render time. The pseudo-elements and
// selectors come from styles.css.ts. The full-width variant is a prop on each part, as
// an atomic system sets it on the element itself.
import React, { type FunctionComponent, type KeyboardEvent, type ReactNode } from "react";
import clsx from "clsx";
import { Box } from "../../box";
import * as styles from "./styles.css";

interface ITabProps {
  isActive?: boolean;
  disabled?: boolean;
  fullWidth?: boolean;
  children?: ReactNode;
}

const Tab: FunctionComponent<ITabProps> = ({ isActive, disabled, fullWidth, children }) => (
  <Box
    as="li"
    role="presentation"
    display={fullWidth ? "flex" : "block"}
    margin="0"
    padding="0"
    width="min-content"
    flexShrink="0"
    minWidth="40px"
    flex={fullWidth ? "1" : undefined}
    justifyContent={fullWidth ? "center" : undefined}
  >
    <Box
      as="button"
      type="button"
      role="tab"
      disabled={disabled}
      aria-selected={isActive}
      tabIndex={isActive ? 0 : -1}
      className={clsx(styles.tab, isActive && styles.tabActive)}
      borderStyle="none"
      position="relative"
      display="inline-flex"
      alignItems="center"
      fontSize={{ base: "16px", desktop: "14px" }}
      lineHeight={{ base: "24px", desktop: "20px" }}
      letterSpacing="0.01em"
      fontWeight="400"
      cursor={!isActive && disabled ? "default" : "pointer"}
      color={isActive ? "#000" : disabled ? "rgba(0, 0, 0, 0.26)" : "rgba(0, 0, 0, 0.6)"}
      background="transparent"
      height="40px"
      flex={fullWidth ? "1" : undefined}
    >
      {children}
    </Box>
  </Box>
);

interface ITabsProps {
  children: ReactNode;
}

const Tabs: FunctionComponent<ITabsProps> = ({ children }) => (
  <Box
    as="ul"
    role="tablist"
    onKeyDown={handleKeyDown}
    className={styles.tablist}
    position="relative"
    whiteSpace="nowrap"
    display="flex"
    flexWrap="nowrap"
    overflowX="auto"
    gap="24px"
    boxShadow="inset 0 -1px 0 0 #ddd"
    margin="0"
    padding="0"
    listStyle="none"
  >
    {children}
  </Box>
);

// --- keyboard navigation (roving tabindex) ----------------------------------
const queryTab = (el: Element | null | undefined) =>
  el?.querySelector("button") ?? null;
const firstTab = (list: HTMLUListElement) => queryTab(list.firstElementChild)?.focus();
const lastTab = (list: HTMLUListElement) => queryTab(list.lastElementChild)?.focus();
const nextTab = (list: HTMLUListElement) => {
  const n = queryTab(document.activeElement?.parentElement?.nextElementSibling);
  n ? n.focus() : firstTab(list);
};
const prevTab = (list: HTMLUListElement) => {
  const p = queryTab(document.activeElement?.parentElement?.previousElementSibling);
  p ? p.focus() : lastTab(list);
};
function handleKeyDown(event: KeyboardEvent<HTMLUListElement>) {
  const node = event.currentTarget;
  switch (event.key) {
    case "ArrowRight": nextTab(node); break;
    case "ArrowLeft": prevTab(node); break;
    case "Home": event.preventDefault(); firstTab(node); break;
    case "End": event.preventDefault(); lastTab(node); break;
  }
}

export { Tab, Tabs };
