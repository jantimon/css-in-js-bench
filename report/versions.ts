// The installed package versions a lane was measured with, read from its node_modules:
// package.json may hold a range or a catalog reference.
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import type { TechBench } from "./types.ts";

export interface LaneVersions {
  library?: { name: string; version: string };
  framework?: { name: string; version: string };
}

const installed = (laneDir: string, name: string): string | undefined => {
  const file = join(laneDir, "node_modules", name, "package.json");
  return existsSync(file) ? JSON.parse(readFileSync(file, "utf8")).version : undefined;
};

export function laneVersions(laneDir: string, bench: Pick<TechBench, "framework" | "versionOf">): LaneVersions {
  const out: LaneVersions = {};
  const solid = bench.framework === "solid";
  const framework = installed(laneDir, solid ? "solid-js" : "react");
  if (framework) out.framework = { name: solid ? "Solid" : "React", version: framework };
  const library = bench.versionOf && installed(laneDir, bench.versionOf);
  if (bench.versionOf && library) out.library = { name: bench.versionOf, version: library };
  return out;
}

/** "@plumeria/core 22.3.3 · React 19.3.1" */
export const versionText = (v: LaneVersions | undefined): string =>
  [v?.library, v?.framework].flatMap((p) => (p ? [`${p.name} ${p.version}`] : [])).join(" · ");
