// vanilla-extract — the Tabs primitives. Every state maps to class-name strings that
// styles.css.ts exports at build time, so a render only joins strings.
import React, { type FunctionComponent, type KeyboardEvent, type ReactNode } from "react";
import { tab, tabActive, tabDisabled, tabItem, tablist, tablistFull } from "./styles.css";

interface ITabProps {
  isActive?: boolean;
  disabled?: boolean;
  children?: ReactNode;
}

const Tab: FunctionComponent<ITabProps> = ({ isActive, disabled, children }) => {
  let c = tab;
  if (isActive) c += " " + tabActive;
  else if (disabled) c += " " + tabDisabled;
  return (
    <li role="presentation" className={tabItem}>
      <button
        type="button"
        role="tab"
        disabled={disabled}
        aria-selected={isActive}
        tabIndex={isActive ? 0 : -1}
        className={c}
      >
        {children}
      </button>
    </li>
  );
};

interface ITabsProps {
  className?: string;
  children: ReactNode;
}

const Tabs: FunctionComponent<ITabsProps> = ({ children, className }) => (
  <ul role="tablist" onKeyDown={handleKeyDown} className={className ? tablist + " " + className : tablist}>
    {children}
  </ul>
);

const FullWidthTabs: FunctionComponent<ITabsProps> = ({ children, className }) => (
  <Tabs className={className ? tablistFull + " " + className : tablistFull}>{children}</Tabs>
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

export { Tab, Tabs, FullWidthTabs };
