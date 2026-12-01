// Hydrate (browser) build for the vanilla-extract Sprinkles lane. It uses the same plugin as the
// microbench build, so the client class names match the SSR markup. The plugin emits the
// extracted stylesheet itself, the manifest links it to the browser page, and
// browser-styles.json tells the page that there are no per-case sheets ("native").
import { browserStyles } from "../../scripts/browser-styles.ts";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { vanillaExtractPlugin } from "@vanilla-extract/vite-plugin";
import { fileURLToPath } from "node:url";
import { dirname } from "node:path";

const here = dirname(fileURLToPath(import.meta.url));

export default defineConfig({
  root: here,
  plugins: [browserStyles(here, "native"), react(), vanillaExtractPlugin()],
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
