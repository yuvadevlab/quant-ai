import { resolve } from "node:path";
import react from "@vitejs/plugin-react";
import MagicString from "magic-string";
import { defineConfig } from "vite";
import dts from "vite-plugin-dts";

// Rollup strips "use client" banners by default; re-add for Next.js RSC compatibility.
function preserveUseClient() {
  return {
    name: "preserve-use-client",
    renderChunk(code: string) {
      if (/["']use client["']/.test(code)) return null;
      const ms = new MagicString(code);
      ms.prepend(`"use client";\n`);
      return { code: ms.toString(), map: ms.generateMap({ hires: true }) };
    },
  };
}

export default defineConfig({
  plugins: [
    react(),
    dts({
      tsconfigPath: "./tsconfig.json",
      insertTypesEntry: true,
      exclude: ["**/*.stories.*", "**/__tests__/**", "**/*.test.*"],
    }),
  ],
  build: {
    outDir: "dist",
    sourcemap: true,
    emptyOutDir: true,
    cssMinify: "esbuild",
    cssCodeSplit: false,
    lib: {
      entry: resolve(__dirname, "src/index.ts"),
      name: "QuantAiUI",
      formats: ["es", "cjs"],
      fileName: (format) => (format === "es" ? "index.js" : "index.cjs"),
    },
    rollupOptions: {
      external: (id) => {
        if (id.includes("node_modules")) return true;
        if (id.startsWith(".") || id.startsWith("/") || id.startsWith("\0")) {
          return false;
        }
        return true;
      },
      plugins: [preserveUseClient()],
      output: {
        preserveModules: false,
        exports: "named",
        globals: { react: "React", "react-dom": "ReactDOM" },
      },
    },
  },
});
