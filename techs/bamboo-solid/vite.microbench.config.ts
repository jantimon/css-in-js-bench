// Standalone microbench build for the Bamboo Solid lane (§4.2). The @bamboocss/vite
// plugin writes ./styled-system in its own buildStart and replaces every css() call with
// its class-string literal before solid({ ssr: true }) compiles the JSX, so a class written
// at its use site lands in Solid's static template. There is no runtime styling path. The
// plugin also emits the stylesheet for ssr-entry.tsx's virtual:bamboo.css import, which
// this build keeps next to the bundle; ssr-entry.tsx slices that sheet per render. It is
// minified for the client build's target, so it holds the same rules as the sheet the
// client build ships.
import { defineConfig } from "vite";
import solid from "@solidjs/vite-plugin";
import bamboocss from "@bamboocss/vite";
import { fileURLToPath } from "node:url";
import { dirname, resolve } from "node:path";

const here = dirname(fileURLToPath(import.meta.url));

export default defineConfig({
  root: here,
  // bamboocss before solid: both are `enforce: "pre"`, so the order here is the order they
  // transform in, and Solid's compiler sees the class literals instead of css() calls.
  plugins: [bamboocss({ cwd: here }), solid({ ssr: true })],
  define: { "process.env.NODE_ENV": '"production"' },
  resolve: { alias: { "styled-system": resolve(here, "styled-system") } },
  build: {
    outDir: "dist/microbench",
    emptyOutDir: true,
    sourcemap: true,
    minify: false,
    ssr: true,
    // An SSR build drops its CSS unless told to keep it; minify it as vite.hydrate.config.ts does.
    ssrEmitAssets: true,
    cssTarget: "chrome120",
    target: "node20",
    rollupOptions: {
      input: "./ssr-entry.tsx",
      external: [],
      preserveEntrySignatures: "strict",
      output: { format: "es", entryFileNames: "entry.mjs" },
    },
  },
  ssr: { noExternal: true },
});
