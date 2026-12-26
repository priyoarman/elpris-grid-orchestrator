import react from "@vitejs/plugin-react";
import { defineConfig } from "vitest/config";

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
  },
});
