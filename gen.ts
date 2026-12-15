// gen — the ONE data-generation script (§8). Discovers cells from the filesystem
// (a cell exists iff techs/<t>/case/<c>/index.tsx exists — no enumerated matrix),
// builds each tech in ISOLATION via its own vite.<measurement>.config.ts, runs each
// measurement `sampleCount` times writing RAW samples (the statistic is the report's
// choice), and always captures the cheap {tsx,html,css} snapshot triplet.
//
// gen imports NOTHING from ../packages — only from inside benchmarks/ — which is what
// keeps the folder extraction-ready (§13).
//
//   pnpm gen:samples                             full battery · all techs · all cases
//   pnpm gen:samples --measure=microbench        narrow to listed measurements
//   pnpm gen:samples --tech 'yak-react*'         glob over tech dirnames
//   pnpm gen:samples --case 'realistic-button'   glob over cases
import { build } from "vite";
import { execSync, execFileSync } from "node:child_process";
import { readFileSync, writeFileSync, existsSync, readdirSync, mkdirSync, rmSync, unlinkSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import os from "node:os";
import { createHash } from "node:crypto";
import benchConfig from "./bench.config.ts";
import { gzipSync } from "node:zlib";
import { setFlagsFromString } from "node:v8";
import { runInNewContext } from "node:vm";
import { Bench } from "tinybench";
import { runHttpPass } from "./scripts/http-pass.mjs";
import { writeJsonAtomic } from "./report/wpd-results.ts";
import { chromium, type Browser } from "@playwright/test";
import type { CaseMeta, InteractionSamples, NsweepSample, PayloadSample, RenderHtmlFn, RunMeta, Snapshot, SourceFile, SsrModule } from "./report/types.ts";
import { INTERACTION_PROTOCOL, SOURCE_EXT } from "./report/types.ts";
import { laneVersions, type LaneVersions } from "./report/versions.ts";
import { verify } from "./verify.ts";
import { serveBrowserFixture } from "./scripts/browser-fixture.ts";
import { settleStatic, validateBrowserFixtureWithRetry } from "./scripts/browser-validation.ts";

// @yak/swc chooses dev vs prod class naming from process.env.NODE_ENV at
// PLUGIN INIT — which is BEFORE `vite build` sets NODE_ENV itself. If we don't pin it
// here, the first lane built in a run (and any yak-only run) silently transforms in DEV
// mode (longer class names, unoptimized) — an unfair, non-deterministic mix. Pin prod for
// the whole gen process so every tech, in every run order, is built identically. The
// per-config `define` only fixes the runtime bundle (react-dom), not the build-time plugin.
process.env.NODE_ENV = "production";

const ROOT = dirname(fileURLToPath(import.meta.url));
const TECHS_DIR = join(ROOT, "techs");
const CASES_DIR = join(ROOT, "cases");
const RESULT_DIR = join(ROOT, "result");

// Deliberate, shared viewport for every Playwright pass (hydrate / inp / screenshots) so
// the browser metrics aren't taken at Playwright's implicit default. The SSR passes render
// to a string in node and never touch a screen.
const PAGE_OPTS = {
  viewport: { width: benchConfig.browser.width, height: benchConfig.browser.height },
  deviceScaleFactor: benchConfig.browser.deviceScaleFactor,
};

// CPU_THROTTLE=<rate> slows the browser CPU by `rate`× (CDP Emulation.setCPUThrottlingRate)
// for the wall-clock interactive passes (hydrate / inp / mount). Default 4× (set CPU_THROTTLE=1
// to disable). The point is measurement resolution, not realism-for-its-own-sake: React 18
// hydration is time-sliced into ~5ms scheduler frames, so at unthrottled hydrate times (a
// handful of frames) sitting near a frame boundary flips you ±1 whole slice = large relative
// jitter. Throttling makes each hydration span many more frames, so ±1 frame is a smaller
// fraction, and fixed overhead (timer granularity, poll interval) shrinks relative to the
// larger signal. Measured effect (14 techs × 6 cases, back-to-back): run-to-run movers >15%
// 41 → 7, within-cell relIQR ~37% → 24% and reproducible run-to-run. 4× also matches the
// Lighthouse/CWV default, so it's more representative too. Applied identically to every lane,
// so cross-lane comparisons stay fair.
const CPU_THROTTLE = Math.max(1, Number(process.env.CPU_THROTTLE) || 4);
async function applyCpuThrottle(page: import("@playwright/test").Page): Promise<void> {
  if (CPU_THROTTLE <= 1) return;
  const client = await page.context().newCDPSession(page);
  await client.send("Emulation.setCPUThrottlingRate", { rate: CPU_THROTTLE });
}

// All measurements gen knows how to run. Each maps to a vite.<name>.config.ts and a
// sampler over the built SSR entry. The slice ships `microbench`; new measurements
// are added here, not by editing the per-tech folders.
const ALL_MEASUREMENTS = ["microbench", "payload", "nsweep", "autocannon", "hydrate", "inp", "mount", "screenshots", "buildtime"] as const;
type Measurement = (typeof ALL_MEASUREMENTS)[number];
// Fast + deterministic → run by default. The heavy ones (autocannon/hydrate/
// inp) and the nsweep are opt-in via `--measure=…` so a plain `pnpm gen:samples` stays quick.
// `buildtime` is opt-in too — it times whole vite builds, so it is slow and machine-dependent.
const DEFAULT_MEASUREMENTS: Measurement[] = ["microbench", "payload"];
// Measurements that run off the microbench SSR build (no separate vite config).
const SSR_MEASUREMENTS = new Set<Measurement>(["microbench", "payload", "nsweep", "autocannon"]);

// ---- tiny CLI ------------------------------------------------------------------
function parseArgs(argv: string[]) {
  const out: { measure?: string; tech?: string; case?: string; resumeHttp?: boolean } = {};
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === "--resume-http") out.resumeHttp = true;
    else if (a.startsWith("--measure=")) out.measure = a.slice("--measure=".length);
    else if (a === "--measure") out.measure = argv[++i];
    else if (a === "--tech") out.tech = argv[++i];
    else if (a === "--case") out.case = argv[++i];
  }
  return out;
}
// dirname glob: only `*` is supported (matches the spec's `yak-react*` examples).
const globToRe = (g: string) => new RegExp("^" + g.replace(/[.+^${}()|[\]\\]/g, "\\$&").replace(/\*/g, ".*") + "$");
const matches = (glob: string | undefined, name: string) => !glob || globToRe(glob).test(name);

const dirsIn = (p: string) => (existsSync(p) ? readdirSync(p, { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => d.name) : []);

// ---- discovery (§8.2 step 2) ---------------------------------------------------
interface Cell { tech: string; caseId: string; entry: string }
function discover(args: ReturnType<typeof parseArgs>) {
  const techs = dirsIn(TECHS_DIR)
    .filter((t) => existsSync(join(TECHS_DIR, t, "package.json")))
    .filter((t) => matches(args.tech, t));
  const cases = readdirSync(CASES_DIR)
    .filter((f) => f.endsWith(".ts"))
    .map((f) => f.replace(/\.ts$/, ""))
    .filter((c) => matches(args.case, c));
  const cells: Cell[] = [];
  for (const tech of techs)
    for (const caseId of cases) {
      const entry = join(TECHS_DIR, tech, "case", caseId, "index.tsx");
      if (existsSync(entry)) cells.push({ tech, caseId, entry });
    }
  return { techs, cases, cells };
}

// ---- build one tech's measurement bundle, return its renderCase (§8.2 step 3) ---
async function buildTech(tech: string, measurement: Measurement): Promise<SsrModule> {
  const configPath = join(TECHS_DIR, tech, `vite.${measurement}.config.ts`);
  if (!existsSync(configPath)) throw new Error(`${tech}: missing vite.${measurement}.config.ts`);
  // Import the config module directly (gen runs under tsx/ESM) instead of letting
  // vite re-bundle it — vite's config loader requires() the file, which breaks on
  // ESM-only plugins like @yak/react/vite. Resolve fn/promise → inline config.
  let cfg = (await import(pathToFileURL(configPath).href + `?t=${Date.now()}`)).default;
  if (typeof cfg === "function") cfg = cfg();
  cfg = await cfg;
  await build({ ...cfg, configFile: false, logLevel: "warn" });
  const out = join(TECHS_DIR, tech, "dist", measurement, "entry.mjs");
  if (!existsSync(out)) throw new Error(`${tech}: build produced no ${out}`);
  return (await import(pathToFileURL(out).href + `?t=${Date.now()}`)) as SsrModule;
}

// ---- microbench sampler: SSR render throughput (renders/sec, higher better) -----
// Times the production SSR render ONLY (renderHtml) with tinybench — never the
// snapshot/payload CSS collection (a tailwind JIT or panda slice is build-time work, not
// per-request). One tinybench iteration is one renderHtml(caseId, n) call; warmup renders
// at the same n, so the warmed paths are the measured ones. A full GC runs before every
// iteration, so one lane's garbage, or a major GC, does not land in a random sample.
setFlagsFromString("--expose-gc");
const gc = runInNewContext("gc") as () => void;
// Each render's HTML is encoded to bytes, as a server does to send the response.
// renderToString returns a lazily concatenated string; reading .length does not flatten
// it, so without the encode only lanes whose renderHtml reads the markup (runtime CSS
// collection) would pay for assembling it.
let sink = 0; // keeps each render's result observable

function microbench(renderHtml: RenderHtmlFn, caseId: string, n: number): number[] {
  const bench = new Bench({
    time: 0,
    iterations: samplesFor("microbench"),
    warmupTime: 0,
    warmupIterations: benchConfig.warmup,
    retainSamples: true,
    timestampProvider: "hrtimeNow",
    throws: true,
  });
  bench.add(caseId, () => void (sink += Buffer.byteLength(renderHtml(caseId, n))), { beforeEach: gc });
  const [task] = bench.runSync();
  const result = task.result;
  if (!("latency" in result) || !result.latency.samples) throw new Error(`${caseId}: tinybench returned no samples (${result.state})`);
  return result.latency.samples.map((ms) => Math.round(n / (ms / 1000))); // instance renders per second
}

// ---- nsweep sampler: SSR render time vs instance count (the scaling/crossover) ---
// Times one render of the case at each instance count n (= distinct values for dynamic
// cases). Shows how each lane scales — flat-ish for build-time CSS, super-linear for the
// pathological runtimes. Reuses renderHtml (no CSS work).
function nsweepSample(mod: SsrModule, caseId: string): NsweepSample[] {
  const { ns, iters } = benchConfig.nsweep;
  const render = htmlOf(mod);
  return ns.map((n) => {
    for (let w = 0; w < 3; w++) render(caseId, n); // warmup
    const walls: number[] = [];
    for (let it = 0; it < iters; it++) {
      const t0 = process.hrtime.bigint();
      sink += Buffer.byteLength(render(caseId, n)); // encode, as in microbench
      walls.push(Number(process.hrtime.bigint() - t0) / 1e6);
    }
    return { n, ms: Math.round(median(walls) * 1000) / 1000 };
  });
}

// ---- payload sampler: bytes shipped for the page (gzipped, lower better) --------
// Deterministic, so one "sample" suffices. CSS is the deduped sheet that render
// needed; HTML is the n-instance markup; JS is the lane's marginal client-bundle cost
// (see payloadJsBytes — same for every case of a tech, it's the runtime footprint).
function payload(mod: SsrModule, caseId: string, n: number, js: number): PayloadSample[] {
  const { html, css } = mod.renderCase(caseId, n);
  return [{ js, css: gzipSync(css).length, html: gzipSync(html).length }];
}

// JS bytes a lane ships, as the MARGINAL gzipped client bundle over the bare-framework
// floor. Each tech's hydrate browser build (vite.hydrate.config) is its real client
// bundle — the UI framework + the styling runtime + the case components. The floor is
// the lane's OWN framework: `vanilla` (react only) for the React lanes, `vanilla-solid`
// (solid only) for the Solid ones, so subtracting it leaves the lane's own runtime cost
// either way. It's per-TECH (the bundle isn't case-split), so every case of a tech
// reports the same js — the lane's footprint, not a per-page split.
// Which UI framework a lane renders with (techs/<t>/package.json bench.framework;
// absent = react, this suite's default). Drives the marginal-JS floor below.
const frameworkCache = new Map<string, "react" | "solid">();
function frameworkOf(tech: string): "react" | "solid" {
  const cached = frameworkCache.get(tech);
  if (cached) return cached;
  const pkg = JSON.parse(readFileSync(join(TECHS_DIR, tech, "package.json"), "utf8")) as { bench?: { framework?: "solid" } };
  const fw = pkg.bench?.framework ?? "react";
  frameworkCache.set(tech, fw);
  return fw;
}

const hydrateGzCache = new Map<string, number>();
async function hydrateBundleGz(tech: string): Promise<number> {
  const cached = hydrateGzCache.get(tech);
  if (cached !== undefined) return cached;
  await buildOnly(tech, "hydrate");
  const bundle = join(TECHS_DIR, tech, "dist", "hydrate", "entry.js");
  if (!existsSync(bundle)) throw new Error(`${tech}: hydrate build produced no entry.js`);
  const gz = gzipSync(readFileSync(bundle)).length;
  hydrateGzCache.set(tech, gz);
  return gz;
}
// The baseline lane per framework: the same client-entry with no styling library at all.
const FLOOR_LANE = { react: "vanilla", solid: "vanilla-solid" } as const;
const frameworkFloors = new Map<string, number>();
async function frameworkFloorGz(tech: string): Promise<number> {
  const lane = FLOOR_LANE[frameworkOf(tech)];
  const cached = frameworkFloors.get(lane);
  if (cached !== undefined) return cached;
  const gz = existsSync(join(TECHS_DIR, lane, "vite.hydrate.config.ts")) ? await hydrateBundleGz(lane) : 0;
  frameworkFloors.set(lane, gz);
  return gz;
}
async function payloadJsBytes(tech: string): Promise<number> {
  try {
    return Math.max(0, (await hydrateBundleGz(tech)) - (await frameworkFloorGz(tech)));
  } catch (e) {
    console.error(`  ! ${tech}: payload js unavailable (${(e as Error).message.split("\n")[0]}) — js=0`);
    return 0;
  }
}

/** The hot-path renderer for a tech: renderHtml if provided, else renderCase().html. */
const htmlOf = (mod: SsrModule): RenderHtmlFn => mod.renderHtml ?? ((c, n) => mod.renderCase(c, n).html);

const median = (xs: number[]): number => {
  const sorted = [...xs].sort((a, b) => a - b);
  return sorted.length ? sorted[sorted.length >> 1] : 0;
};
// Measured samples for a measurement — a per-measurement override (bench.config `samples`)
// or the shared default.
const samplesFor = (measurement: string): number => benchConfig.samples?.[measurement] ?? benchConfig.sampleCount;

// ---- hydrate: client hydration time (ms, lower better) ---------------------------
// Reuses the SSR markup (renderHtml) as the thing to hydrate, plus a per-tech BROWSER
// build (vite.hydrate.config) whose client-entry calls hydrateRoot on it. A tiny server
// serves both; Playwright loads the page and reads window.__hydrateMs (set by the
// entry's useEffect once the hydration commit lands). Heavy + machine-dependent.
async function buildOnly(tech: string, measurement: Measurement): Promise<void> {
  const configPath = join(TECHS_DIR, tech, `vite.${measurement}.config.ts`);
  if (!existsSync(configPath)) throw new Error(`${tech}: missing vite.${measurement}.config.ts`);
  let cfg = (await import(pathToFileURL(configPath).href + `?t=${Date.now()}`)).default;
  if (typeof cfg === "function") cfg = cfg();
  cfg = await cfg;
  await build({ ...cfg, configFile: false, logLevel: "warn" });
}
// ---- buildtime sampler: how long a lane's CLIENT (hydrate) build takes (ms, lower better) --
// Keyed per LANE, not per cell — a build compiles every workload at once, so there is one
// number per tech, not one per case. We time the SAME hydrate build a user actually ships
// (vite production client bundle over client-entry.tsx), via buildOnly.
//
// Honest semantics (documented here + in the report tooltip):
//   cold — before each build, delete everything a fresh checkout would have to regenerate:
//          the lane's hydrate output, vite's on-disk caches, and Panda's generated
//          styled-system (its codegen runs in the build's buildStart, so clearing it forces a
//          full regen). This is the cache-miss build.
//   warm — the same build repeated immediately with nothing cleared.
//   LIMITATION: buildOnly runs vite's build() IN THIS node process, not a fresh spawn, so V8
//   and ESM module caches stay warm across samples — this is not an OS-cold process build.
//   And `vite build` keeps NO persistent build cache of its own, so for most lanes cold≈warm;
//   that closeness is the finding, not a defect. The report shows cold as the headline and
//   warm as context so the two can be compared directly.
function clearBuildCaches(tech: string): void {
  const techDir = join(TECHS_DIR, tech);
  const targets = [
    join(techDir, "dist", "hydrate"), // the client bundle we rebuild + time
    join(techDir, "node_modules", ".vite"), // per-lane vite cache, if any
    join(ROOT, "node_modules", ".vite"), // workspace-root vite cache, if any
    join(techDir, "styled-system"), // Panda codegen output (regenerated in buildStart)
  ];
  for (const t of targets) rmSync(t, { recursive: true, force: true }); // paths absent for a lane are no-ops
}
async function buildtimeSample(tech: string): Promise<{ cold: number[]; warm: number[] }> {
  const S = samplesFor("buildtime");
  const timeBuild = async (): Promise<number> => {
    const t0 = process.hrtime.bigint();
    await buildOnly(tech, "hydrate");
    return Math.round(Number(process.hrtime.bigint() - t0) / 1e6);
  };
  const cold: number[] = [];
  for (let s = 0; s < S; s++) {
    clearBuildCaches(tech);
    cold.push(await timeBuild());
  }
  const warm: number[] = [];
  for (let s = 0; s < S; s++) warm.push(await timeBuild()); // immediate repeat, nothing cleared
  return { cold, warm };
}

// Build the hydrate client bundle and stand up the SSR-markup + bundle server (no browser).
// Shared by the hydrate, INP, and mount Playwright passes.
async function serveHydrate(tech: string, ssrMod: SsrModule): Promise<{ port: number; close: () => Promise<void> }> {
  await buildOnly(tech, "hydrate");
  return serveBrowserFixture({ directory: join(TECHS_DIR, tech, "dist", "hydrate"), ssrMod });
}

// Serve the hydrate bundle, launch a browser, and hand (browser, port) to `run`. Shared by
// hydrate + inp + mount (same client-entry bundle).
async function withHydrateServer<T>(tech: string, ssrMod: SsrModule, run: (browser: Browser, port: number) => Promise<T>): Promise<T> {
  const { port, close } = await serveHydrate(tech, ssrMod);
  const browser = await chromium.launch();
  try {
    return await run(browser, port);
  } finally {
    await browser.close();
    await close();
  }
}

// Time hydration to DOM commit on a ready page. Rotate cases between samples.
// Page load and two animation frames settle outside the timer in every lane.
async function hydrateTech(tech: string, ssrMod: SsrModule, cells: Cell[], caseMeta: Record<string, CaseMeta>): Promise<Record<string, number[]>> {
  return withHydrateServer(tech, ssrMod, async (browser, port) => {
    for (const cell of cells) await validateBrowserFixtureWithRetry(browser, { port, ssrMod, caseId: cell.caseId });
    const S = samplesFor("hydrate");
    const acc: Record<string, number[]> = Object.fromEntries(cells.map((c) => [`${c.caseId}/${tech}`, [] as number[]]));
    for (let r = -1; r < S; r++) {
      for (const cell of cells) {
        const n = caseMeta[cell.caseId].n;
        const page = await browser.newPage(PAGE_OPTS);
        await applyCpuThrottle(page);
        await page.goto(`http://127.0.0.1:${port}/?case=${cell.caseId}&n=${n}&manual=1`, { waitUntil: "load" });
        await page.evaluate(async () => {
          await new Promise<void>((resolve) => requestAnimationFrame(() => requestAnimationFrame(() => resolve())));
          window.__hydrate!();
        });
        await page.waitForFunction(() => window.__hydrateMs !== undefined, null, { timeout: 30_000 });
        const ms = await page.evaluate(() => window.__hydrateMs as number);
        await page.close();
        if (r >= 0) acc[`${cell.caseId}/${tech}`].push(Math.round(ms * 100) / 100);
      }
    }
    return acc;
  });
}

// inp: hydrate once, warm both input states, then time the same i → i + 1 update.
// Each reset settles outside the timer. __inp ends at the first rAF callback.
async function inpTech(tech: string, ssrMod: SsrModule, cells: Cell[], caseMeta: Record<string, CaseMeta>): Promise<Record<string, InteractionSamples>> {
  return withHydrateServer(tech, ssrMod, async (browser, port) => {
    for (const cell of cells) await validateBrowserFixtureWithRetry(browser, { port, ssrMod, caseId: cell.caseId });
    const out: Record<string, InteractionSamples> = {};
    for (const cell of cells) {
      const n = caseMeta[cell.caseId].n;
      const page = await browser.newPage(PAGE_OPTS);
      await applyCpuThrottle(page);
      await page.goto(`http://127.0.0.1:${port}/?case=${cell.caseId}&n=${n}`, { waitUntil: "load" });
      await page.waitForFunction(() => window.__prepareInp !== undefined && window.__inp !== undefined && window.__hydrateMs !== undefined, null, { timeout: 30_000 });
      const sample = () => page.evaluate(async () => {
        await window.__prepareInp!();
        return window.__inp!();
      });
      for (let w = 0; w < 3; w++) await sample();
      const samples: number[] = [];
      for (let s = 0; s < samplesFor("inp"); s++) samples.push(await sample());
      await page.close();
      out[`${cell.caseId}/${tech}`] = { protocol: INTERACTION_PROTOCOL, samples: samples.map((x) => Math.round(x * 100) / 100) };
    }
    return out;
  });
}

// Mount into an empty root on a ready page and stop at DOM commit, before paint.
// Each sample uses a fresh page; load and two animation frames stay outside the timer.
async function mountTech(tech: string, ssrMod: SsrModule, cells: Cell[], caseMeta: Record<string, CaseMeta>): Promise<Record<string, number[]>> {
  return withHydrateServer(tech, ssrMod, async (browser, port) => {
    for (const cell of cells) await validateBrowserFixtureWithRetry(browser, { port, ssrMod, caseId: cell.caseId });
    const S = samplesFor("mount");
    const acc: Record<string, number[]> = Object.fromEntries(cells.map((c) => [`${c.caseId}/${tech}`, [] as number[]]));
    for (let r = -1; r < S; r++) {
      for (const cell of cells) {
        const n = caseMeta[cell.caseId].n;
        const page = await browser.newPage(PAGE_OPTS);
        await applyCpuThrottle(page);
        await page.goto(`http://127.0.0.1:${port}/?case=${cell.caseId}&n=${n}&mount=1`, { waitUntil: "load" });
        await page.waitForFunction(() => typeof window.__mount === "function", null, { timeout: 30_000 });
        await page.evaluate(async () => {
          await new Promise<void>((resolve) => requestAnimationFrame(() => requestAnimationFrame(() => resolve())));
          window.__mount!();
        });
        await page.waitForFunction(() => window.__mountMs !== undefined, null, { timeout: 30_000 });
        const ms = await page.evaluate(() => window.__mountMs as number);
        await page.close();
        if (r >= 0) acc[`${cell.caseId}/${tech}`].push(Math.round(ms * 100) / 100);
      }
    }
    return acc;
  });
}

// Screenshot filenames are content-addressed, so a removed lane or a changed render leaves
// its old image behind with nothing pointing at it. Sweep result/assets/ against the MERGED
// path map — which carries every cell, not just the ones this run touched — so a filtered
// `--tech`/`--case` run prunes as correctly as a full one.
function pruneAssets(map: Record<string, string[]>): void {
  const assetsDir = join(RESULT_DIR, "assets");
  if (!existsSync(assetsDir)) return;
  const live = new Set(Object.values(map).flat().map((p) => p.replace(/^assets\//, "")));
  for (const f of readdirSync(assetsDir)) if (!live.has(f)) rmSync(join(assetsDir, f), { force: true });
}

// PNG is already near-optimal for flat UI screenshots, so lossless re-encoding buys
// nothing; q90 AVIF is a fifth of the bytes and stays well inside verify.ts's pixel
// tolerance. avifenc is a `pnpm gen` prerequisite — CI only builds the report, never
// measures, so it never needs the encoder.
function encodeAvif(png: Buffer, dest: string): void {
  const tmp = join(os.tmpdir(), `bench-shot-${process.pid}-${Date.now()}.png`);
  writeFileSync(tmp, png);
  try {
    execFileSync("avifenc", ["-q", "90", "-s", "4", "--jobs", String(os.cpus().length), tmp, dest], { stdio: "pipe" });
  } catch (e) {
    const err = e as NodeJS.ErrnoException;
    if (err.code === "ENOENT") throw new Error("avifenc not found on PATH — install libavif (`brew install libavif`)");
    throw e;
  } finally {
    unlinkSync(tmp);
  }
}

// ---- screenshots: a rendered preview of each cell (visual parity across lanes) ---
// Serves the same assets as timing, with client JavaScript disabled and the fixture's preview
// shell (?preview=1) laying the bare instances out in a bounded grid, in a headless browser, and
// snapshots the rendered root → result/assets/<case>__<hash>.avif. Writes a
// path map (measurement-screenshots.json) the report uses to reference the images from a
// sibling assets/ folder (§10.6). n is capped so the preview stays readable.
//
// Every lane of a case renders the SAME pixels — that is the parity invariant verify.ts
// asserts — so the file is named by a hash of its own bytes and lanes that agree share one
// image (238 cells collapse to ~20 files). The hash is taken from the PNG the browser
// produced, not the encoded AVIF: identity belongs to the render, so a change of avifenc
// version or thread count must not rename every committed file.
async function screenshotTech(tech: string, ssrMod: SsrModule, cells: Cell[], caseMeta: Record<string, CaseMeta>): Promise<Record<string, string[]>> {
  const assetsDir = join(RESULT_DIR, "assets");
  mkdirSync(assetsDir, { recursive: true });
  const { port, close } = await serveHydrate(tech, ssrMod);
  const browser = await chromium.launch();
  try {
    const out: Record<string, string[]> = {};
    const page = await browser.newPage({ ...PAGE_OPTS, deviceScaleFactor: 2, javaScriptEnabled: false }); // crisp SSR images
    for (const cell of cells) {
      const n = Math.min(caseMeta[cell.caseId].n, 6); // a handful of instances reads better than 1,000
      await page.goto(`http://127.0.0.1:${port}/?case=${cell.caseId}&n=${n}&preview=1`, { waitUntil: "load" });
      await settleStatic(page); // a case's colour transitions can still be running at load
      const el = await page.$("#root");
      const png = await (el ?? page).screenshot();
      const hash = createHash("sha1").update(png).digest("hex").slice(0, 8);
      const file = `${cell.caseId}__${hash}.avif`;
      if (!existsSync(join(assetsDir, file))) encodeAvif(png, join(assetsDir, file));
      out[`${cell.caseId}/${tech}`] = [`assets/${file}`];
    }
    await page.close();
    return out;
  } finally {
    await browser.close();
    await close();
  }
}

// Every authored file of a cell, verbatim (the invariant: benchmarked source === displayed
// source). index.tsx leads because it is the entry, the rest follow alphabetically, and the
// report gives each one its own tab — so a five-file case reads as five files rather than
// one blob. Dotfiles are not authored source and drop out; any other extension outside
// SOURCE_EXT is an error, not a skipped file.
function caseSource(entry: string): SourceFile[] {
  const dir = dirname(entry);
  const files = readdirSync(dir, { withFileTypes: true })
    .filter((d) => d.isFile() && !d.name.startsWith("."))
    .map((d) => d.name);
  for (const f of files) {
    const ext = f.slice(f.lastIndexOf("."));
    if (!(ext in SOURCE_EXT)) {
      console.error(`${join(dir, f)}: unknown source extension "${ext}" — add it to SOURCE_EXT in report/types.ts (known: ${Object.keys(SOURCE_EXT).join(", ")})`);
      process.exit(1);
    }
  }
  return files
    .sort((a, b) => Number(b === "index.tsx") - Number(a === "index.tsx") || a.localeCompare(b))
    .map((name) => ({ name, code: readFileSync(join(dir, name), "utf8") }));
}

// ---- main ----------------------------------------------------------------------
async function main() {
  const args = parseArgs(process.argv.slice(2));
  // Validate rather than filter: a silently dropped typo measures nothing, still rewrites
  // the snapshots, and prints "measurements:" with an empty list, which reads as success.
  // `none` is the documented way to ask for exactly that — snapshots only, no measurement.
  const requested = args.measure ? args.measure.split(",").map((s) => s.trim()).filter(Boolean) : DEFAULT_MEASUREMENTS;
  const unknown = requested.filter((m) => m !== "none" && !ALL_MEASUREMENTS.includes(m as Measurement));
  if (unknown.length) {
    console.error(`unknown --measure: ${unknown.join(", ")}\nvalid: ${ALL_MEASUREMENTS.join(", ")}, none (snapshots only)`);
    process.exit(1);
  }
  const measurements = requested.filter((m): m is Measurement => ALL_MEASUREMENTS.includes(m as Measurement));
  if (args.resumeHttp && (measurements.length !== 1 || measurements[0] !== "autocannon" || args.tech || args.case))
    throw new Error("--resume-http requires --measure=autocannon without --tech or --case");
  if (measurements.includes("autocannon") && (args.tech || args.case))
    throw new Error("HTTP publication requires all lanes and cases; run --measure=autocannon without filters");
  const { techs, cases, cells } = discover(args);
  if (!cells.length) {
    console.error("no cells matched (techs/<t>/case/<c>/index.tsx). Check --tech/--case globs.");
    process.exit(1);
  }
  // Result files MERGE per cell, so a filtered (--tech/--case) or partial-measure run
  // never drops the cells it isn't regenerating — and a default run can't nuke heavy
  // autocannon data produced by a separate `--measure=…` run. An unfiltered
  // run of a given measurement still refreshes that measurement's whole file (every cell
  // it covers is rewritten), so removed cells fall out of the measurements being run.
  mkdirSync(RESULT_DIR, { recursive: true });
  if (measurements.includes("autocannon") && !args.resumeHttp)
    writeJsonAtomic(join(RESULT_DIR, "_http-checkpoint.json"), { status: "preparing", cells: {} });
  const unfiltered = !args.tech && !args.case;
  if (unfiltered) for (const m of measurements.filter((m) => m !== "autocannon")) rmSync(join(RESULT_DIR, `measurement-${m}.json`), { force: true });
  console.log(`discovered ${cells.length} cell(s) · ${techs.length} tech(s) × ${cases.length} case(s)`);
  if (CPU_THROTTLE > 1) console.log(`⚙ CPU throttle: ${CPU_THROTTLE}× on hydrate/inp/mount (browser wall-clock passes)`);

  // case metadata (for n) — imported once.
  const caseMeta: Record<string, CaseMeta> = {};
  for (const c of cases) caseMeta[c] = (await import(pathToFileURL(join(CASES_DIR, `${c}.ts`)).href)).default;

  const snapshots: Record<string, Snapshot> = {};
  const httpJobs: { key: string; modulePath: string; caseId: string; n: number; preflightError?: string }[] = [];
  const snapshotErrors = new Map<string, string>();

  // One isolated build per tech per measurement; reuse it for that tech's cells +
  // (on the first build of a tech) the snapshot triplet.
  for (const tech of techs) {
    const techCells = cells.filter((c) => c.tech === tech);
    if (!techCells.length) continue;

    // One isolated build per tech; a broken/in-progress tech is skipped, not fatal.
    let ssrMod: SsrModule;
    try {
      if (args.resumeHttp) {
        const bundle = join(TECHS_DIR, tech, "dist", "microbench", "entry.mjs");
        if (!existsSync(bundle)) throw new Error(`Missing SSR bundle for HTTP resume: ${bundle}`);
        ssrMod = await import(pathToFileURL(bundle).href);
      } else ssrMod = await buildTech(tech, "microbench");
    } catch (e) {
      if (measurements.includes("autocannon")) throw e;
      console.error(`  ✗ ${tech}: build failed — skipped (${(e as Error).message.split("\n")[0]})`);
      continue;
    }
    // Snapshots always run, off the microbench build (the SSR { html, css } path).
    for (const cell of techCells) {
      try {
        const { html, css } = ssrMod.renderCase(cell.caseId, benchConfig.snapshotN);
        snapshots[`${cell.caseId}/${tech}`] = { files: caseSource(cell.entry), html, css };
      } catch (error) {
        if (!measurements.includes("autocannon")) throw error;
        const message = `Snapshot failed: ${error instanceof Error ? error.message : String(error)}`;
        snapshotErrors.set(`${cell.caseId}/${tech}`, message);
        console.error(`  ${cell.caseId}/${tech}: ${message}`);
      }
    }

    for (const measurement of measurements) {
      const file = join(RESULT_DIR, `measurement-${measurement}.json`);
      const data: Record<string, unknown> = existsSync(file) ? JSON.parse(readFileSync(file, "utf8")) : {};
      if (measurement === "autocannon") {
        for (const cell of techCells) httpJobs.push({
          key: `${cell.caseId}/${tech}`,
          modulePath: join(TECHS_DIR, tech, "dist", "microbench", "entry.mjs"),
          caseId: cell.caseId, n: caseMeta[cell.caseId].n,
          preflightError: snapshotErrors.get(`${cell.caseId}/${tech}`),
        });
        continue;
      }
      // buildtime is a per-LANE pass (one build compiles every workload), so it writes one
      // record keyed by the tech name rather than per cell.
      if (measurement === "buildtime") {
        try {
          const bt = await buildtimeSample(tech);
          data[tech] = bt;
          writeFileSync(file, JSON.stringify(data, null, 0) + "\n");
          console.log(`  ${tech} · buildtime: cold ${median(bt.cold)}ms / warm ${median(bt.warm)}ms (${bt.cold.length} samples)`);
        } catch (e) {
          console.error(`  ✗ ${tech} · buildtime: ${(e as Error).message.split("\n")[0]} — skipped`);
        }
        continue;
      }
      // hydrate + inp + mount + screenshots are browser passes over the SSR markup.
      const browserFns = { hydrate: hydrateTech, inp: inpTech, mount: mountTech, screenshots: screenshotTech } as const;
      if (measurement in browserFns) {
        const fn = browserFns[measurement as keyof typeof browserFns];
        try {
          Object.assign(data, await fn(tech, ssrMod, techCells, caseMeta));
          writeFileSync(file, JSON.stringify(data, null, 0) + "\n");
          if (measurement === "screenshots") pruneAssets(data as Record<string, string[]>);
          console.log(`  ${tech} · ${measurement}: ${techCells.length} cell(s)`);
        } catch (e) {
          console.error(`  ✗ ${tech} · ${measurement}: ${(e as Error).message.split("\n")[0]} — skipped`);
        }
        continue;
      }
      // SSR measurements reuse the one microbench build; others get their own.
      const mod = SSR_MEASUREMENTS.has(measurement) ? ssrMod : await buildTech(tech, measurement);
      for (const cell of techCells) {
        const n = caseMeta[cell.caseId].n;
        const key = `${cell.caseId}/${tech}`;
        if (measurement === "microbench") data[key] = microbench(htmlOf(mod), cell.caseId, n);
        else if (measurement === "payload") data[key] = payload(mod, cell.caseId, n, await payloadJsBytes(tech));
        else if (measurement === "nsweep") data[key] = nsweepSample(mod, cell.caseId);
      }
      writeFileSync(file, JSON.stringify(data, null, 0) + "\n");
      console.log(`  ${tech} · ${measurement}: ${techCells.length} cell(s)`);
    }
  }

  // Merge snapshots so a filtered run keeps the cells it didn't regenerate.
  const snapFile = join(RESULT_DIR, "snapshot.json");
  const allSnaps: Record<string, Snapshot> = { ...(existsSync(snapFile) ? JSON.parse(readFileSync(snapFile, "utf8")) : {}), ...snapshots };
  writeFileSync(snapFile, JSON.stringify(allSnaps, null, 0) + "\n");

  let gitSha = "";
  try {
    gitSha = execSync("git rev-parse --short HEAD", { cwd: ROOT }).toString().trim();
  } catch {}
  const allTechs = [...new Set(Object.keys(allSnaps).map((k) => k.split("/")[1]))].sort();
  const allCases = [...new Set(Object.keys(allSnaps).map((k) => k.split("/")[0]))].sort();
  // A filtered run keeps the versions of the lanes it did not measure.
  const metaFile = join(RESULT_DIR, "meta.json");
  const versions: Record<string, LaneVersions> = { ...(existsSync(metaFile) ? (JSON.parse(readFileSync(metaFile, "utf8")) as RunMeta).versions : {}) };
  for (const tech of techs.filter((t) => Object.keys(snapshots).some((key) => key.endsWith(`/${t}`)))) versions[tech] = laneVersions(join(TECHS_DIR, tech), JSON.parse(readFileSync(join(TECHS_DIR, tech, "package.json"), "utf8")).bench);
  for (const tech of Object.keys(versions)) if (!allTechs.includes(tech)) delete versions[tech];
  // host describes the hardware, not the machine's network name (the report publishes it).
  const meta: RunMeta = { host: `${os.cpus()[0]?.model ?? "unknown"} (${os.arch()})`, node: process.version, timestamp: new Date().toISOString(), gitSha, techs: allTechs, cases: allCases, snapshotN: benchConfig.snapshotN, versions };
  writeFileSync(metaFile, JSON.stringify(meta, null, 2) + "\n");
  if (httpJobs.length) {
    console.log(`HTTP: ${httpJobs.length} cells × ${benchConfig.autocannon.rounds} shuffled blocks; separate server and load processes`);
    await runHttpPass(httpJobs, benchConfig.autocannon, {
      resultDir: RESULT_DIR, resume: Boolean(args.resumeHttp),
      onCell: (key: string, cell: { rounds: { block: number; result?: { requests: { average: number } }; error?: string }[] }) => {
        const round = cell.rounds.at(-1);
        if (round) console.log(`  ${key} · HTTP block ${round.block}: ${round.error ?? `${Math.round(round.result!.requests.average)} req/s`}`);
      },
    });
  }
  console.log(`✓ wrote result/ — ${Object.keys(snapshots).length} snapshot(s), measurements: ${measurements.join(", ")}`);

  // Parity gate: prove every lane STILL renders identically (same DOM, clean attributes,
  // matching pixels, SSR↔hydrate consistent) before the numbers are trusted. Static checks
  // always run; the pixel/hydrate checks reuse exactly what this run just built. A failure
  // marks the process non-zero but never discards the data already on disk.
  if (process.env.SKIP_VERIFY) {
    console.log("verify: skipped (SKIP_VERIFY set) — run `pnpm verify` to gate parity.");
  } else {
    try {
      const { ok } = await verify();
      if (!ok) process.exitCode = 1;
    } catch (e) {
      console.error(`verify: crashed — ${(e as Error).message.split("\n")[0]}`);
    }
  }
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
