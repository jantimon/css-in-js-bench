// Coulis on Solid SSR entry — runtime atomic family, as the coulis lane with Solid 2 in
// place of React. Coulis creates its atomic rules at runtime (once per value, cached for
// the instance lifetime), so each render pulls the critical CSS of exactly this markup
// with getCriticalStyleSheets(html): the rules whose class names the HTML uses. The same
// call serves the timing, the snapshot and the payload: there is no renderHtml, the
// per-request collection stays inside the timing.
import { renderToString } from "@solidjs/web";
import type { RenderResult, SolidRenderCase } from "../../report/types";
import { getCriticalStyleSheets } from "./coulis";

const renders = import.meta.glob<{ default: SolidRenderCase }>("./case/*/index.tsx", { eager: true });

export function renderCase(caseId: string, n: number): RenderResult {
  const mod = renders[`./case/${caseId}/index.tsx`];
  if (!mod) throw new Error(`coulis-solid: no case/${caseId}/index.tsx`);
  const render = mod.default;
  // Solid cases take an ACCESSOR (the client entry drives it from a signal for the
  // interaction pass); on the server it is a constant read. noScripts: see
  // yak-solid/ssr-entry.tsx.
  const html = renderToString(() => Array.from({ length: n }, (_, i) => render(() => i)), { noScripts: true });
  const sheets = getCriticalStyleSheets(html);
  let css = "";
  for (const sheet of sheets) css += sheet.content;
  return { html, css, head: String(sheets) };
}
