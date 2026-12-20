import { defineConfig } from "vite";
export default defineConfig({
  server: {
    proxy: {
      "/v1": {
        target: "https://kiba-api.josephantonydev.workers.dev",
        changeOrigin: true,
      },
    },
  },
});
