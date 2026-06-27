import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// Local dev: Vite serves the SPA on 5173 and proxies /api to the Express
// server on 8080 (server/index.ts). In production, the same Express server
// serves both, so no proxy is needed there.
export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      "/api": {
        target: "http://localhost:8080",
        changeOrigin: true,
      },
    },
  },
});
