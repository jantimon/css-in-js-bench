// Bamboo Solid SSR entry — built by vite.microbench.config.ts and imported by gen. The
// @bamboocss/vite compiler replaces every css() call with its class-string literal at
// build time, so the markup carries precompiled atomic classes and no styling code runs
// per render (only the cx() joins a component's runtime class prop needs). The CSS is
// build-time: the sheet the plugin emits for the virtual:bamboo.css import below, which
// the microbench build keeps next to this bundle. renderCase returns the slice of that
// sheet for exactly the classes this render used — the same { html, css } contract as
// every other tech (§6.1), and the same slice as the Bamboo React lane's.
import { renderToString } from "@solidjs/web";
import { readdirSync, readFileSync } from "node:fs";
import "virtual:bamboo.css";
import type { SolidRenderCase } from "../../report/types";

const renders = import.meta.glob<{ default: SolidRenderCase }>("./case/*/index.tsx", { eager: true });

// The sheet this build emitted, with the same rules as the one the client build ships. Only the
// plugin's sheet styles the markup: a production build writes a class string as one compound
// class (`_z8wXqn7`) standing for its atoms, and adds it beside each atom's selector, in the
// atom's own rule, while it prunes the sheet. Where that leaves a compound's rules in a cascade
// sublayer naming no atom, it merges them into one, unless their order there decides a value.
// An atom whose rule styles another element, as `& > li` does, stays out of the compound: the
// class string carries it beside the compound.
function emittedSheet(): string {
  const assets = new URL("./assets/", import.meta.url);
  const sheets = readdirSync(assets).filter((file) => file.endsWith(".css"));
  if (sheets.length !== 1) throw new Error(`bamboo: expected one stylesheet in ${assets.pathname}, found ${sheets.length}`);
  return readFileSync(new URL(sheets[0], assets), "utf8");
}

// Every style rule of the sheet, in the order the sheet writes them: its selectors one by one,
// each with the (unescaped) classes it names, and any @media/@container/@supports headers around
// it to re-apply. A brace-aware walk (not a flat regex) is required: Bamboo nests the
// responsive/container variants inside @media/@container blocks, and a flat `.class{…}` match
// would lift those rules OUT of their at-rule and apply them unconditionally (e.g. the
// `@container tile (min-width:240px)` title bump firing at every width). @layer wrappers are
// flattened (children emitted at top level — the slice is critical CSS, not layer-ordered), which
// keeps the cascade only because the sheet writes each layer's rules after those of every layer
// it outranks; the walk checks that rather than assume it.
interface SheetRule {
  conditions: string[];
  selectors: { text: string; classes: string[] }[];
  body: string;
}
let ruleList: SheetRule[] | null = null;
// Bamboo, like Panda, tokenizes some literal values (e.g. `transparent` → var(--colors-transparent)) and
// DEFINES those vars in a `:root`/`:where(:root,:host)` block under `@layer tokens`. Those root
// blocks carry no atomic class, so a class-keyed slice emits `var(--spacing-0)` with the variable
// UNDEFINED — harmless where the property falls back to its initial value (margin/padding 0) but
// fatal for `bottom: var(--spacing-0)` on the absolutely-positioned active-tab underline, which
// collapses to `bottom: auto` and floats to the top of the anchor. We capture the token table
// here and re-emit only the REFERENCED tokens as a slice preamble (cssFor).
let tokenMap: Map<string, string> | null = null;
const ROOT_SELECTOR = /(?:^|,)\s*(?::root\b|:where\(\s*:root|:host\b|\[data-bamboo)/i;
// A selector list split at its top-level commas: `._a:is(:hover,[data-hover])` is one selector.
function selectorsOf(list: string): string[] {
  const out: string[] = [];
  let depth = 0;
  let start = 0;
  for (let i = 0; i < list.length; i++) {
    const c = list[i];
    if (c === "\\") i++;
    else if (c === "(" || c === "[") depth++;
    else if (c === ")" || c === "]") depth--;
    else if (c === "," && depth === 0) {
      out.push(list.slice(start, i).trim());
      start = i + 1;
    }
  }
  out.push(list.slice(start).trim());
  return out;
}
function rules(): SheetRule[] {
  if (ruleList) return ruleList;
  ruleList = [];
  tokenMap = new Map();
  const src = emittedSheet().replace(/\/\*[\s\S]*?\*\//g, "");
  const cond: string[] = []; // active @media/@container/@supports headers (outermost → innermost)
  // A layer ranks among its siblings by where it is first named, and a rule outside any sublayer
  // of a layer outranks the rules inside them, so each rule's rank is its layers' ranks followed by
  // Infinity. Flattened, a rule wins over every rule before it, so no rule may rank below one
  // before it.
  const ranks = new Map<string, number>(); // "parent/child" → rank among the parent's layers
  const named = new Map<string, number>(); // parent → layers it has named so far
  const layers: string[] = [""]; // the layers around the walk, as keys of `ranks`
  const name = (child: string) => {
    const key = `${layers.at(-1)}/${child.trim()}`;
    if (!ranks.has(key)) {
      const parent = layers.at(-1)!;
      ranks.set(key, named.get(parent) ?? 0);
      named.set(parent, (named.get(parent) ?? 0) + 1);
    }
    return key;
  };
  let previous: number[] = [];
  const outranked = (rank: number[]) => {
    for (let k = 0; k < Math.min(rank.length, previous.length); k++) if (rank[k] !== previous[k]) return rank[k] < previous[k];
    return false;
  };
  let i = 0;
  const add = (selector: string, body: string) => {
    if (ROOT_SELECTOR.test(selector)) {
      // The sheet is minified, which drops the `;` after a block's last declaration.
      for (const d of body.matchAll(/(--(?:\\.|[\w.-])+)\s*:\s*([^;]+)(?:;|$)/g))
        if (!tokenMap!.has(d[1])) tokenMap!.set(d[1], d[2].trim());
      return;
    }
    const selectors = selectorsOf(selector)
      .map((text) => ({ text, classes: [...text.matchAll(/\.((?:\\.|[\w-])+)/g)].map((m) => m[1].replace(/\\(.)/g, "$1")) }))
      .filter((s) => s.classes.length); // a selector without a class (e.g. a @keyframes step) is never sliced
    if (!selectors.length) return;
    const rank = [...layers.slice(1).map((key) => ranks.get(key)!), Infinity];
    if (outranked(rank)) throw new Error(`bamboo: the sheet writes \`${selector}\` after a rule it outranks, so a slice without its layers would lose the cascade`);
    previous = rank;
    ruleList!.push({ conditions: [...cond], selectors, body });
  };
  const block = () => {
    while (i < src.length) {
      while (i < src.length && /\s/.test(src[i])) i++;
      if (i >= src.length || src[i] === "}") { i++; return; }
      const start = i;
      while (i < src.length && src[i] !== "{" && src[i] !== "}" && src[i] !== ";") i++;
      if (src[i] === ";") {
        // a statement, e.g. `@layer a, b, c;`, which ranks the layers it names
        const statement = src.slice(start, i).trim();
        if (statement.toLowerCase().startsWith("@layer")) for (const layer of statement.slice(6).split(",")) name(layer);
        i++;
        continue;
      }
      if (src[i] !== "{") return;
      const header = src.slice(start, i).trim();
      i++; // consume "{"
      const at = header.toLowerCase();
      if (at.startsWith("@layer")) {
        layers.push(name(header.slice(6)));
        block(); // flatten: descend without wrapping
        layers.pop();
      } else if (at.startsWith("@media") || at.startsWith("@container") || at.startsWith("@supports")) {
        cond.push(header);
        block();
        cond.pop();
      } else if (header[0] === "@") {
        // @keyframes/@font-face/etc. — consume the block but don't key it (matches prior behavior)
        for (let depth = 1; i < src.length && depth > 0; i++) depth += src[i] === "{" ? 1 : src[i] === "}" ? -1 : 0;
      } else {
        let depth = 1;
        const bodyStart = i;
        for (; i < src.length && depth > 0; i++) depth += src[i] === "{" ? 1 : src[i] === "}" ? -1 : 0;
        add(header, src.slice(bodyStart, i - 1));
      }
    }
  };
  block();
  return ruleList;
}
function cssFor(html: string): string {
  const used = new Set<string>();
  for (const m of html.matchAll(/class="([^"]*)"/g))
    for (const raw of m[1].split(/\s+/)) {
      // class attributes are HTML-escaped (Bamboo's &-selector and content:"" classes carry
      // &amp; / &quot; in the markup); unescape so tokens match the unescaped class names.
      const t = raw.replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, String.fromCharCode(34)).replace(/&#39;/g, "'").replace(/&amp;/g, "&");
      if (t) used.add(t);
    }
  // Each rule a class of this render reaches, once and in sheet order, with only the selectors
  // naming one: an atom's rule also lists every compound class standing for that atom, most of
  // them other renders'. (A selector repeating a class, `._atom._atom`, has one beside it for each
  // compound, `._compound._compound`, so naming any used class is enough.)
  let css = "";
  for (const rule of rules()) {
    const kept = rule.selectors.filter((s) => s.classes.some((c) => used.has(c)));
    if (kept.length) css += rule.conditions.reduceRight((inner, h) => `${h}{${inner}}`, `${kept.map((s) => s.text).join(",")}{${rule.body}}`) + "\n";
  }
  // Prepend the design tokens this slice actually references (resolving nested var() chains), so
  // var(--spacing-0) et al. resolve instead of collapsing to their initial value.
  const need = new Set<string>();
  const want = (text: string) => {
    for (const r of text.matchAll(/var\(\s*(--(?:\\.|[\w.-])+)/g)) {
      const name = r[1];
      if (need.has(name) || !tokenMap!.has(name)) continue;
      need.add(name);
      want(tokenMap!.get(name)!); // a token value may reference further tokens
    }
  };
  want(css);
  if (need.size) {
    const decls = [...need].map((n) => `${n}: ${tokenMap!.get(n)};`).join("");
    css = `:root,:host{${decls}}\n` + css;
  }
  return css.trim();
}

// Production SSR hot path the microbench times: renderToString over precompiled class
// strings. The sheet slice (cssFor) is build-time work, excluded here.
export function renderHtml(caseId: string, n: number): string {
  const mod = renders[`./case/${caseId}/index.tsx`];
  if (!mod) throw new Error(`bamboo-solid: no case/${caseId}/index.tsx`);
  const render = mod.default;
  // The harness owns the loop: render the case fn n times into one tree (§6). Solid cases
  // take an ACCESSOR (the client entry drives it from a signal for the interaction pass);
  // on the server it is a constant read. noScripts: see yak-solid/ssr-entry.tsx.
  return renderToString(() => Array.from({ length: n }, (_, i) => render(() => i)), { noScripts: true });
}

export function renderCase(caseId: string, n: number): { html: string; css: string } {
  const html = renderHtml(caseId, n);
  return { html, css: cssFor(html) };
}
