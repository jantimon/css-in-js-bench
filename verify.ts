// verify — the parity GATE (run automatically at the end of every gen, and standalone
// via `pnpm verify`). The whole benchmark rests on one invariant: for a given case,
// EVERY tech renders the SAME thing — same DOM, same pixels — and only the styling
// runtime differs. If a lane's build is broken (an extra wrapper div, a leaked prop, an
// under-styled component) its numbers are meaningless. verify proves the invariant holds
// instead of trusting it.
//
// It checks four things, escalating from cheap+always to heavy+optional:
//   1. DOM ATTRIBUTE HYGIENE  (static) — every element's attributes are on a whitelist,
//      so a transient `$prop` or any framework-leaked attribute fails loudly.
//   2. DOM PARITY ACROSS TECHS (static) — for each case, all techs share one element
//      count AND one tag skeleton (the structure, ignoring class/id/style values).
//   3. PIXEL PARITY ACROSS TECHS (browser) — each tech's screenshot matches the case's
//      reference pixel-for-pixel (writes a red diff PNG on mismatch). Needs result/assets.
//   4. BROWSER STYLE PARITY — emitted assets style the SSR markup before JavaScript.
//      Hydration retains that DOM and appearance; changed input and cold mount match
//      independently rendered expected styles. Needs dist/.
//
// 1–2 read only result/snapshot.json (always present after any gen:samples). 3–4 reuse the
// artifacts a full gen:samples already produced (screenshots / per-tech dist) and are SKIPPED, never
// rebuilt, when absent — so a quick `pnpm gen:samples` gets a fast static verify and a full run
// gets the works. verify never builds and never writes result/ data; it writes only its
// own report (result/verify.json + result/verify/*.png diffs) and exits non-zero on any
// violation.
import { readFileSync, writeFileSync, existsSync, mkdirSync, rmSync } from "node:fs";
import { join, dirname, extname } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { serveBrowserFixture } from "./scripts/browser-fixture.ts";
import { validateBrowserFixtureWithRetry } from "./scripts/browser-validation.ts";
import { chromium, type Browser, type Page } from "@playwright/test";
import type { Snapshot, SsrModule } from "./report/types.ts";
import { validateWpdResults } from "./report/wpd-results.ts";

const ROOT = dirname(fileURLToPath(import.meta.url));
const TECHS_DIR = join(ROOT, "techs");
const RESULT_DIR = join(ROOT, "result");
const VERIFY_DIR = join(RESULT_DIR, "verify");

// The ONLY attributes a faithful render should put on the DOM: the styling hooks
// (class/id/style) plus the genuinely-functional HTML/SVG/ARIA attributes the cases
// actually use. Anything else — most importantly a `$`-prefixed transient prop that a
// runtime forgot to strip — is a fidelity bug. Seeded from the attributes present today;
// extend it consciously when a NEW legitimate attribute appears (that's the point: a
// surprise attribute should fail the gate, not slip through).
const ALLOWED_ATTRS = new Set([
  "class", "id", "style", // styling hooks — the only ones that should be common
  "disabled", "type", "tabindex", "role", "name", "value", "href", // functional HTML
  "viewbox", "fill", "d", "focusable", "width", "height", "xmlns", // SVG (names compared lowercased)
  "_hk", // Solid's hydration key — markup the Solid lanes genuinely ship, like React's <!-- --> markers
]);
const allowedFamily = (a: string) => a.startsWith("aria-") || a.startsWith("data-");

interface Element { tag: string; attrs: string[] }

// A tolerant tokenizer (a stat, not a spec parser): pull every OPENING tag — `<div ...>`,
// `<path .../>` — with its attribute names, in document order. `</div>` (starts with `/`),
// comments and `<!doctype` (start with `!`) are skipped by the leading `[a-zA-Z]` anchor.
function parseElements(html: string): Element[] {
  const els: Element[] = [];
  const tagRe = /<([a-zA-Z][\w-]*)((?:[^>"']|"[^"]*"|'[^']*')*)>/g;
  for (let m = tagRe.exec(html); m; m = tagRe.exec(html)) {
    const attrs: string[] = [];
    const aRe = /([:a-zA-Z_][\w:.-]*)(?:\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+))?/g;
    for (let a = aRe.exec(m[2]); a; a = aRe.exec(m[2])) attrs.push(a[1]);
    els.push({ tag: m[1].toLowerCase(), attrs });
  }
  return els;
}

interface Violation { kind: string; detail: string }

// (1) attribute hygiene over one cell's elements.
function attrViolations(els: Element[]): Violation[] {
  const out: Violation[] = [];
  for (const el of els)
    for (const a of el.attrs) {
      const low = a.toLowerCase();
      if (ALLOWED_ATTRS.has(low) || allowedFamily(low)) continue;
      out.push({ kind: a[0] === "$" ? "transient-prop-leak" : "unexpected-attr", detail: `<${el.tag} ${a}>` });
    }
  // de-dup identical leaks (every instance repeats them) → one line per distinct (tag,attr).
  const seen = new Set<string>();
  return out.filter((v) => (seen.has(v.detail) ? false : seen.add(v.detail) && true));
}

// ---- static phase (always) ------------------------------------------------------
interface CaseReport { caseId: string; ok: boolean; notes: string[] }

function staticChecks(snaps: Record<string, Snapshot>): { reports: CaseReport[]; failed: boolean } {
  // group cells by case → { tech: elements }
  const byCase: Record<string, Record<string, Element[]>> = {};
  for (const [cell, snap] of Object.entries(snaps)) {
    const [caseId, tech] = cell.split("/");
    (byCase[caseId] ??= {})[tech] = parseElements(snap.html);
  }
  const reports: CaseReport[] = [];
  let failed = false;
  for (const caseId of Object.keys(byCase).sort()) {
    const techs = byCase[caseId];
    const notes: string[] = [];
    let ok = true;

    // attribute hygiene, per tech
    for (const tech of Object.keys(techs).sort()) {
      const vs = attrViolations(techs[tech]);
      if (vs.length) {
        ok = false;
        notes.push(`✗ ${tech}: ${vs.map((v) => `${v.kind} ${v.detail}`).join(", ")}`);
      }
    }

    // DOM parity: element count + tag skeleton must agree across techs. The reference is
    // the MODE skeleton (most techs agree) so even a wrong baseline is caught as the outlier.
    const skeletons = Object.fromEntries(Object.entries(techs).map(([t, els]) => [t, els.map((e) => e.tag).join(">")]));
    const tally = new Map<string, string[]>();
    for (const [t, sk] of Object.entries(skeletons)) (tally.get(sk) ?? tally.set(sk, []).get(sk)!).push(t);
    const ref = [...tally.entries()].sort((a, b) => b[1].length - a[1].length)[0];
    const refCount = ref[0] ? ref[0].split(">").length : 0;
    for (const [sk, ts] of tally) {
      if (sk === ref[0]) continue;
      ok = false;
      const n = sk ? sk.split(">").length : 0;
      notes.push(`✗ ${ts.join(", ")}: DOM differs — ${n} elements vs reference ${refCount} (tags don't match ${ref[1].join("/")})`);
    }
    if (ok) notes.push(`✓ ${Object.keys(techs).length} techs · ${refCount} elements · attrs clean`);
    if (!ok) failed = true;
    reports.push({ caseId, ok, notes });
  }
  return { reports, failed };
}

// ---- pixel parity across techs (browser) ----------------------------------------
const MIME: Record<string, string> = { ".avif": "image/avif", ".png": "image/png" };
const dataUrl = (file: string) => `data:${MIME[extname(file)] ?? "image/png"};base64,${readFileSync(file).toString("base64")}`;

// Compare two screenshots pixel-by-pixel inside the page (canvas getImageData) — no native image
// deps. Different dimensions are NOT a separate hard-fail: both images are drawn top-left
// onto a common max(w)×max(h) canvas (the area only one image covers stays transparent and
// counts as differing), so a size delta folds into the SAME ratio. A 2px rounding drift is
// then a sub-1% ratio (pass); a collapsed image or wrong border is double digits (fail).
async function pixelDiff(page: Page, aUrl: string, bUrl: string, thr = 2) {
  return page.evaluate(
    async ([a, b, t]: [string, string, number]) => {
      const load = (src: string) => new Promise<HTMLImageElement>((res, rej) => { const im = new Image(); im.onload = () => res(im); im.onerror = rej; im.src = src; });
      const [ia, ib] = await Promise.all([load(a), load(b)]);
      const W = Math.max(ia.width, ib.width), H = Math.max(ia.height, ib.height);
      const c = document.createElement("canvas"); c.width = W; c.height = H;
      const ctx = c.getContext("2d")!;
      const dataOf = (im: HTMLImageElement) => { ctx.clearRect(0, 0, W, H); ctx.drawImage(im, 0, 0); return ctx.getImageData(0, 0, W, H).data; };
      const da = dataOf(ia), db = dataOf(ib);
      const out = ctx.createImageData(W, H);
      let diff = 0;
      for (let i = 0; i < da.length; i += 4) {
        const d = Math.max(Math.abs(da[i] - db[i]), Math.abs(da[i + 1] - db[i + 1]), Math.abs(da[i + 2] - db[i + 2]), Math.abs(da[i + 3] - db[i + 3]));
        if (d > t) { diff++; out.data[i] = 255; out.data[i + 3] = 255; }
        else { out.data[i] = da[i]; out.data[i + 1] = da[i + 1]; out.data[i + 2] = da[i + 2]; out.data[i + 3] = 60; }
      }
      ctx.putImageData(out, 0, 0);
      const dims = ia.width !== ib.width || ia.height !== ib.height ? ` (${ib.width}×${ib.height} vs ${ia.width}×${ia.height})` : "";
      return { ratio: diff / (W * H), diffUrl: c.toDataURL("image/png"), dims };
    },
    [aUrl, bUrl, thr] as [string, string, number],
  );
}

// Lanes that render the same DOM with the same styles produce byte-identical screenshots,
// so the gate is tight: a pixel counts as different beyond a 2-level rounding allowance, and
// 0.05 % of the image (about a thousand pixels at 1520×1456) is the most a lane may differ.
// A six-tile rating bar at the wrong width is 0.8 %; a gradient rendered flat moves a third
// of the pixels by a few levels each.
const PIXEL_EPS = 0.0005;

// tsx/esbuild compiles this file with `keepNames`, wrapping inner functions in a `__name`
// helper that only exists at module scope. Playwright serializes just the evaluate callback
// (not that helper), so the browser would hit `__name is not defined`. Seed a no-op shim via
// a STRING evaluate (a string literal esbuild leaves untouched) before any function evaluate.
const installNameShim = (page: Page) => page.evaluate("globalThis.__name ??= (f) => f");

async function pixelChecks(page: Page, assets: Record<string, string[]>, reports: CaseReport[]): Promise<boolean> {
  await installNameShim(page);
  // group screenshot paths by case
  const byCase: Record<string, Record<string, string>> = {};
  for (const [cell, paths] of Object.entries(assets)) {
    const [caseId, tech] = cell.split("/");
    const p = join(RESULT_DIR, paths[0]);
    if (existsSync(p)) (byCase[caseId] ??= {})[tech] = p;
  }
  let failed = false;
  for (const [caseId, techs] of Object.entries(byCase)) {
    const names = Object.keys(techs);
    if (names.length < 2) continue;
    // styled-components is the canonical author of the shared template; every other lane
    // (incl. the hand-written vanilla) derives from it — so it's the authoritative pixel
    // reference. Fall back to vanilla, then alphabetical.
    const refTech = names.includes("styled-components") ? "styled-components" : names.includes("vanilla") ? "vanilla" : names.sort()[0];
    let refUrl = ""; // base64 of a 1500px-wide image — only paid for once a lane actually differs
    const report = reports.find((r) => r.caseId === caseId) ?? (reports.push({ caseId, ok: true, notes: [] }), reports[reports.length - 1]);
    for (const tech of names.sort()) {
      if (tech === refTech) continue;
      // Screenshots are content-addressed, so lanes that render identically share one file.
      // Same path means same bytes means same pixels — nothing for the browser to decide.
      if (techs[tech] === techs[refTech]) continue;
      refUrl ||= dataUrl(techs[refTech]);
      const res = await pixelDiff(page, refUrl, dataUrl(techs[tech]));
      if (res.ratio > PIXEL_EPS) {
        report.ok = false; failed = true;
        const out = join(VERIFY_DIR, `${caseId}__${tech}__diff.png`);
        writeFileSync(out, Buffer.from(res.diffUrl.split(",")[1], "base64"));
        report.notes.push(`✗ pixels ${tech}: ${(res.ratio * 100).toFixed(2)}% differ from ${refTech}${res.dims} → verify/${caseId}__${tech}__diff.png`);
      }
    }
    if (report.ok) report.notes.push(`✓ pixels: ${names.length} techs match ${refTech}`);
  }
  return failed;
}

// ---- SSR↔hydrate parity (browser, reuses dist) ----------------------------------
// Check the same document and emitted assets used by both timing runners.
async function hydrateChecks(browser: Browser, techs: string[], cases: string[], reports: CaseReport[]): Promise<boolean> {
  let failed = false;
  for (const tech of techs) {
    const ssrPath = join(TECHS_DIR, tech, "dist", "microbench", "entry.mjs");
    const directory = join(TECHS_DIR, tech, "dist", "hydrate");
    if (!existsSync(ssrPath) || !existsSync(join(directory, "entry.js"))) continue;
    let close: (() => Promise<void>) | undefined;
    try {
      const ssrMod = await import(pathToFileURL(ssrPath).href + `?t=${Date.now()}`) as SsrModule;
      const fixture = await serveBrowserFixture({ directory, ssrMod });
      close = fixture.close;
      for (const caseId of cases) {
        if (!existsSync(join(TECHS_DIR, tech, "case", caseId, "index.tsx"))) continue;
        const report = reports.find((r) => r.caseId === caseId)!;
        try {
          await validateBrowserFixtureWithRetry(browser, { port: fixture.port, ssrMod, caseId });
          report.notes.push(`✓ styled SSR, hydration, update and mount: ${tech}`);
        } catch (error) {
          report.ok = false; failed = true;
          report.notes.push(`✗ browser ${tech}: ${String(error).slice(0, 240)}`);
        }
      }
    } catch (error) {
      failed = true;
      for (const report of reports) {
        if (!existsSync(join(TECHS_DIR, tech, "case", report.caseId, "index.tsx"))) continue;
        report.ok = false;
        report.notes.push(`✗ browser fixture ${tech}: ${String(error).slice(0, 240)}`);
      }
    } finally { await close?.(); }
  }
  return failed;
}

// ---- orchestration --------------------------------------------------------------
export interface VerifyResult { ok: boolean; reports: CaseReport[] }

export async function verify({ quiet = false }: { quiet?: boolean } = {}): Promise<VerifyResult> {
  const snapPath = join(RESULT_DIR, "snapshot.json");
  if (!existsSync(snapPath)) {
    if (!quiet) console.error("verify: no result/snapshot.json — run `pnpm gen:samples` first.");
    return { ok: false, reports: [] };
  }
  const snaps: Record<string, Snapshot> = JSON.parse(readFileSync(snapPath, "utf8"));
  try {
    validateWpdResults(RESULT_DIR);
  } catch (error) {
    if (!quiet) console.error(`verify: ${(error as Error).message}`);
    return { ok: false, reports: [] };
  }
  rmSync(VERIFY_DIR, { recursive: true, force: true });
  mkdirSync(VERIFY_DIR, { recursive: true });

  const { reports, failed: staticFailed } = staticChecks(snaps);
  let visualFailed = false;

  const assetsFile = join(RESULT_DIR, "measurement-screenshots.json");
  const hasAssets = existsSync(assetsFile);
  const techs = [...new Set(Object.keys(snaps).map((k) => k.split("/")[1]))].sort();
  const cases = [...new Set(Object.keys(snaps).map((k) => k.split("/")[0]))].sort();
  const anyDist = techs.some((t) => existsSync(join(TECHS_DIR, t, "dist", "hydrate", "entry.js")));

  if (hasAssets || anyDist) {
    const browser = await chromium.launch();
    try {
      if (hasAssets) {
        const page = await browser.newPage();
        const assets: Record<string, string[]> = JSON.parse(readFileSync(assetsFile, "utf8"));
        visualFailed = (await pixelChecks(page, assets, reports)) || visualFailed;
        await page.close();
      } else if (!quiet) console.log("verify: no screenshots — skipping pixel parity (run `gen --measure=screenshots`).");
      if (anyDist) visualFailed = (await hydrateChecks(browser, techs, cases, reports)) || visualFailed;
      else if (!quiet) console.log("verify: no hydrate builds — skipping SSR↔hydrate parity (run `gen --measure=hydrate`).");
    } finally {
      await browser.close();
    }
  }

  const ok = !staticFailed && !visualFailed;
  writeFileSync(join(RESULT_DIR, "verify.json"), JSON.stringify({ ok, generatedAt: new Date().toISOString(), reports }, null, 2) + "\n");

  if (!quiet) {
    console.log(`\nverify — DOM + pixel parity across ${techs.length} techs · ${cases.length} cases`);
    for (const r of reports) {
      console.log(`\n${r.ok ? "✓" : "✗"} ${r.caseId}`);
      for (const note of r.notes) console.log(`    ${note}`);
    }
    console.log(`\n${ok ? "✓ verify passed — all lanes render identically" : "✗ verify FAILED — see violations above + result/verify/*.png"}`);
  }
  return { ok, reports };
}

// Checks 1–2 alone, from result/snapshot.json: no browser, no WPD results, nothing written.
export function verifyStatic(): boolean {
  const snaps: Record<string, Snapshot> = JSON.parse(readFileSync(join(RESULT_DIR, "snapshot.json"), "utf8"));
  const { reports, failed } = staticChecks(snaps);
  for (const r of reports) for (const note of r.notes) console.log(`  ${r.caseId} ${note}`);
  console.log(failed ? "✗ static verify FAILED" : "✓ static verify passed");
  return !failed;
}

// CLI: `node ./verify.ts [--static]` (also imported by gen:samples at the end of a run).
if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  if (process.argv.includes("--static")) process.exit(verifyStatic() ? 0 : 1);
  verify().then((r) => process.exit(r.ok ? 0 : 1));
}
