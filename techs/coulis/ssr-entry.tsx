// Coulis SSR entry — runtime atomic family. Coulis creates its atomic rules at runtime
// (once per value, cached for the instance lifetime), so each render pulls the critical
// CSS of exactly this markup with getCriticalStyleSheets(html): the rules whose class
// names the HTML uses. It is the API Coulis recommends with renderToString, so that a
// page only ships its own CSS. The same call serves the timing, the snapshot and the
// payload: there is no renderHtml, the per-request collection stays inside the timing.
import React from "react";
import { renderToString } from "react-dom/server";
import type { RenderCase, RenderResult } from "../../report/types";
import { getCriticalStyleSheets } from "./coulis";

const renders = import.meta.glob<{ default: RenderCase }>("./case/*/index.tsx", { eager: true });

export function renderCase(caseId: string, n: number): RenderResult {
  const mod = renders[`./case/${caseId}/index.tsx`];
  if (!mod) throw new Error(`coulis: no case/${caseId}/index.tsx`);
  const render = mod.default;
  const children = Array.from({ length: n }, (_, i) => React.createElement(React.Fragment, { key: i }, render(i)));
  const html = renderToString(React.createElement(React.Fragment, null, children));
  const sheets = getCriticalStyleSheets(html);
  let css = "";
  for (const sheet of sheets) css += sheet.content;
  return { html, css, head: String(sheets) };
}
