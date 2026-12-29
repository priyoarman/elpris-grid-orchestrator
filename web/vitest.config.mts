import react from "@vitejs/plugin-react";
import { configDefaults, defineConfig } from "vitest/config";

export default defineConfig({
  plugins: [react()],
  resolve: {
    // Lets tests use the same "@/..." imports as the app (from tsconfig.json).
    tsconfigPaths: true,
  },
  test: {
    // A fake browser (document, window) so React components can render.
    environment: "jsdom",
    setupFiles: ["./vitest.setup.ts"],
    // e2e/ holds Playwright tests; they run with `npm run test:e2e`.
    exclude: [...configDefaults.exclude, "e2e/**"],
  },
});
