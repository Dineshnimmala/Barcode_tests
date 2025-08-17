import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  test: {
    globals: true,                  // enable jest-like globals (test, expect, etc.)
    environment: "jsdom",           // simulate browser DOM
    setupFiles: "./setupTests.ts",  // global setup file
    css: true,                      // allow importing CSS in tests
    coverage: {                     // 👈 add coverage for SonarQube
      provider: "istanbul",         // use Istanbul for coverage
      reporter: ["text", "lcov"],   // text = console output, lcov = SonarQube
      reportsDirectory: "./coverage",
      all: true,                    // include all files, not just tested ones
      include: ["src/**/*.{ts,tsx}"],
      exclude: [
        "src/main.tsx",
        "src/vite-env.d.ts",
        "src/setupTests.ts",
        "node_modules/**",
      ],
    },
  },
});
