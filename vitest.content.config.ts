import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

/** `content:verify` / `content:tests`: native g++ checks of every package (scripts/content/verify.ts). */
export default defineConfig({
  resolve: {
    alias: { "@": fileURLToPath(new URL("./", import.meta.url)) },
  },
  test: {
    include: ["scripts/content/packages.verify.ts"],
    environment: "node",
    testTimeout: 300_000,
  },
});
