// vanilla-extract Sprinkles — a Tabs GROUP. The plain declarations are sprinkle props on
// Box, with the state colours picked at render time. The pseudo-elements, the focus and
// hover selectors and the @supports underline come from styles.css.ts. Default-exports a
// single-instance render(i) (§6); the harness loops it.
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

// --- workload ----------------------------------------------------------------
const LABELS = ["Overview", "Specs", "Reviews", "Q&A", "Similar", "Deals", "Support", "More"];
interface Group { id: number; count: number; activeIdx: number; fullWidth: boolean; disabledIdx: number; }

const TabGroup = ({ group }: { group: Group }) => (
  <Tabs>
    {Array.from({ length: group.count }, (_, t) => (
      <Tab
        key={t}
        isActive={t === group.activeIdx}
        disabled={t === group.disabledIdx && t !== group.activeIdx}
        fullWidth={group.fullWidth}
      >
        {LABELS[t % LABELS.length]}
      </Tab>
    ))}
  </Tabs>
);

export default (i: number) => {
  // ONE tab group built from i with the same per-group formula as the original DATA array.
  const count = 3 + (i % 6);
  const g: Group = {
    id: i,
    count,
    activeIdx: i % count,
    fullWidth: i % 3 === 0,
    disabledIdx: i % 4 === 0 ? count - 1 : -1,
  };
  return <TabGroup group={g} />;
};
