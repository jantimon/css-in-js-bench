// Standalone hydrate build for Coulis on Solid (§4.2). A BROWSER build of
// client-entry.tsx → dist/hydrate/entry.js (solid-js and @solidjs/web bundled IN,
// minified), compiled hydratable (solid({ ssr: true })) so it claims the server's DOM.
// No build plugin: Coulis adopts the server-rendered style tags at runtime.
import { browserStyles } from "../../scripts/browser-styles.ts";
import { defineConfig } from "vite";
import solid from "@solidjs/vite-plugin";
import { fileURLToPath } from "node:url";
import { dirname } from "node:path";

const here = dirname(fileURLToPath(import.meta.url));

export default defineConfig({
  root: here,
  plugins: [browserStyles(here, "native"), solid({ ssr: true })],
  define: { "process.env.NODE_ENV": '"production"' },
  build: {
    outDir: "dist/hydrate",
    manifest: true,
    emptyOutDir: true,
    sourcemap: false,
    minify: "esbuild",
    target: "chrome120",
    rollupOptions: {
      input: "./client-entry.tsx",
      external: [],
      output: { format: "es", entryFileNames: "entry.js" },
    },
  },
});
