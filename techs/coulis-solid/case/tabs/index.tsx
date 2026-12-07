// @ts-nocheck
import type { JSX } from "@solidjs/web";
import { createStyles } from "../../coulis";

// The same real-project Tabs in Coulis on Solid. Atomic rules are per element, so (as in the
// StyleX lane) the anchor-positioning underline is dropped for the per-tab ::after
// fallback, and the FullWidthTabs descendant selectors are applied to the li/button
// through a threaded `fullWidth` prop. Every style is static: class names are created
// once in the module scope and a render only picks strings.

const list = createStyles({
  position: "relative",
  whiteSpace: "nowrap",
  display: { base: "flex", scrollbar: "none" },
  flexWrap: "nowrap",
  overflowX: "auto",
  gap: 24,
  boxShadow: "inset 0 -1px 0 0 #ddd",
  margin: 0,
  padding: 0,
  listStyle: "none",
  scrollbarWidth: "none",
});

const itemBase = createStyles({ margin: 0, padding: 0, width: "min-content", flexShrink: 0, minWidth: 40 });
const item = `${itemBase} ${createStyles({ display: "block" })}`;
const itemFull = `${itemBase} ${createStyles({ flex: 1, display: "flex", justifyContent: "center" })}`;

const tabBase = createStyles({
  border: "none",
  position: { base: "relative", after: "absolute", before: "absolute" },
  display: "inline-flex",
  alignItems: "center",
  fontSize: { base: 16, desktop: 14 },
  lineHeight: { base: "24px", desktop: "20px" },
  letterSpacing: "0.01em",
  fontWeight: 400,
  backgroundColor: "transparent",
  height: { base: 40, before: "100%" },
  outline: { focusVisible: "none" },
  content: { after: "''", before: "''" },
  bottom: { after: 0, before: 0 },
  left: { after: 0 },
  right: { after: 0 },
  borderBottom: { after: "3px solid" },
  transition: { after: "opacity 150ms linear" },
  width: { before: "100%" },
  minWidth: { before: 40 },
  top: { before: 0 },
});
const inactive = `${tabBase} ${createStyles({
  color: { base: "rgba(0, 0, 0, 0.6)", hoverEnabled: "#000", disabled: "rgba(0, 0, 0, 0.26)" },
  cursor: { base: "pointer", disabled: "default" },
  borderBottomColor: { after: "transparent", afterHover: "#ddd", afterFocus: "#007bc7" },
})}`;
const active = `${tabBase} ${createStyles({
  color: "#000",
  borderBottomColor: { after: "#eeb524", afterFocus: "#007bc7" },
})}`;
const tabFull = createStyles({ flex: 1 });

const LABELS = ["Overview", "Specs", "Reviews", "Q&A", "Similar", "Deals", "Support", "More"];
interface Group { id: number; count: number; activeIdx: number; fullWidth: boolean; disabledIdx: number; }
interface ITabProps {
  isActive?: boolean;
  disabled?: boolean;
  fullWidth?: boolean;
  children?: JSX.Element;
}

// aria-selected is written as an explicit string: React serializes a boolean attribute
// value, Solid would emit the attribute bare.
const Tab = (props: ITabProps) => (
  <li role="presentation" class={props.fullWidth ? itemFull : item}>
    <button
      type="button"
      role="tab"
      disabled={props.disabled}
      aria-selected={props.isActive ? "true" : "false"}
      tabindex={props.isActive ? 0 : -1}
      class={props.fullWidth ? `${props.isActive ? active : inactive} ${tabFull}` : props.isActive ? active : inactive}
    >
      {props.children}
    </button>
  </li>
);

interface ITabsProps {
  children: JSX.Element;
}

const Tabs = (props: ITabsProps) => (
  <ul role="tablist" onKeyDown={handleKeyDown} class={list}>
    {props.children}
  </ul>
);

const FullWidthTabs = (props: ITabsProps) => (
  <ul role="tablist" onKeyDown={handleKeyDown} class={list}>
    {props.children}
  </ul>
);

// roving-tabindex keyboard navigation (identical behaviour to the styled lane)
const queryTab = (el: Element | null | undefined) => el?.querySelector("button") ?? null;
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
function handleKeyDown(event: KeyboardEvent & { currentTarget: HTMLUListElement }) {
  const node = event.currentTarget;
  switch (event.key) {
    case "ArrowRight": nextTab(node); break;
    case "ArrowLeft": prevTab(node); break;
    case "Home": event.preventDefault(); firstTab(node); break;
    case "End": event.preventDefault(); lastTab(node); break;
  }
}

// The group arrives as an accessor: a dynamic JSX prop compiles to a getter, so
// `group={g()}` would rebuild the object on every read of it. `disabled` is computed by
// a call rather than written as `&&` inline, because the compiler wraps a logical
// expression in a prop position in a memo — a whole memo node per tab for a boolean.
const isDisabled = (g: Group, t: number) => t === g.disabledIdx && t !== g.activeIdx;

const TabGroup = (props: { group: () => Group }) => (
  <Tabs>
    {Array.from({ length: props.group().count }, (_, t) => (
      <Tab
        isActive={t === props.group().activeIdx}
        disabled={isDisabled(props.group(), t)}
      >
        {LABELS[t % LABELS.length]}
      </Tab>
    ))}
  </Tabs>
);

const FullWidthTabGroup = (props: { group: () => Group }) => (
  <FullWidthTabs>
    {Array.from({ length: props.group().count }, (_, t) => (
      <Tab
        isActive={t === props.group().activeIdx}
        disabled={isDisabled(props.group(), t)}
        fullWidth
      >
        {LABELS[t % LABELS.length]}
      </Tab>
    ))}
  </FullWidthTabs>
);

export default (i: () => number) => {
  // ONE tab group built from i with the same per-group formula as every other lane.
  // Cached on the index: the accessor is read many times per render and the formula is
  // the same every time, so rebuilding the object per read would be pure waste.
  let last = NaN;
  let cached!: Group;
  const g = (): Group => {
    const n = i();
    if (n !== last) {
      last = n;
      const count = 3 + (n % 6);
      cached = { id: n, count, activeIdx: n % count, fullWidth: n % 3 === 0, disabledIdx: n % 4 === 0 ? count - 1 : -1 };
    }
    return cached;
  };
  return <>{g().fullWidth ? <FullWidthTabGroup group={g} /> : <TabGroup group={g} />}</>;
};
