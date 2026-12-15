// Standalone microbench build for vanilla-extract (§4.2). The vite plugin evaluates every
// *.css.ts file at build time: style(), recipe() and globalStyle() become plain CSS, and
// the module keeps only the class-name strings (plus the small recipe and
// assignInlineVars helpers). The emitted stylesheet is consolidated (cssCodeSplit:false)
// so ssr-entry.tsx can read it back as the `css` half of the { html, css } contract.
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { vanillaExtractPlugin } from "@vanilla-extract/vite-plugin";
import { fileURLToPath } from "node:url";
import { dirname } from "node:path";

const here = dirname(fileURLToPath(import.meta.url));

export default defineConfig({
  root: here,
  plugins: [react(), vanillaExtractPlugin()],
  define: { "process.env.NODE_ENV": '"production"' },
  build: {
    outDir: "dist/microbench",
    emptyOutDir: true,
    sourcemap: true,
    minify: false,
    cssCodeSplit: false,
    ssr: true,
    ssrEmitAssets: true, // SSR builds skip CSS assets by default — keep the extracted sheet
    target: "node20",
    rollupOptions: {
      input: "./ssr-entry.tsx",
      external: [],
      preserveEntrySignatures: "strict",
      output: { format: "es", entryFileNames: "entry.mjs", assetFileNames: "styles[extname]" },
    },
  },
  ssr: { noExternal: true },
});
