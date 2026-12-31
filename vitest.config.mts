import path from "node:path";
import { defineConfig } from "vitest/config";

export default defineConfig({
  resolve: {
    alias: {
      // "server-only" stops server code from reaching the browser build.
      // Unit tests run outside Next.js, so they use an empty file instead.
      "server-only": path.resolve(import.meta.dirname, "tests/empty.ts"),
      "@": import.meta.dirname,
    },
  },
});
