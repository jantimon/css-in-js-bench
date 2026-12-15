// Standalone microbench build for Bamboo (§4.2). All build knowledge lives here: the
// @bamboocss/vite plugin writes ./styled-system in its own buildStart and replaces every
// css() call with its class-string literal — there is no runtime styling path, which is
// exactly the cost profile the bench measures. The plugin also emits the stylesheet for
// ssr-entry.tsx's virtual:bamboo.css import, which this build keeps next to the bundle;
// ssr-entry.tsx slices that sheet per render. It is minified for the client build's
// target, so it holds the same rules as the sheet the client build ships.
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import bamboocss from "@bamboocss/vite";
import { fileURLToPath } from "node:url";
import { dirname, resolve } from "node:path";

const here = dirname(fileURLToPath(import.meta.url));

export default defineConfig({
  root: here,
  plugins: [bamboocss({ cwd: here }), react()],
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
