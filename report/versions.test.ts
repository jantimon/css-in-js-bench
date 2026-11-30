import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";
import { laneVersions, versionText } from "./versions.ts";

test("reads the installed versions and leaves out what is not installed", () => {
  const dir = mkdtempSync(join(tmpdir(), "versions-"));
  for (const [name, version] of [["react", "19.3.1"], ["solid-js", "2.0.4"], ["@a/b", "1.2.3"]]) {
    mkdirSync(join(dir, "node_modules", name), { recursive: true });
    writeFileSync(join(dir, "node_modules", name, "package.json"), JSON.stringify({ version }));
  }
  assert.equal(versionText(laneVersions(dir, { versionOf: "@a/b" })), "@a/b 1.2.3 · React 19.3.1");
  assert.equal(versionText(laneVersions(dir, { framework: "solid" })), "Solid 2.0.4");
  assert.equal(versionText(laneVersions(dir, { versionOf: "missing" })), "React 19.3.1");
  assert.equal(versionText(undefined), "");
  rmSync(dir, { recursive: true });
});
