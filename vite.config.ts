import { defineConfig } from "vite";
export default defineConfig(({ mode }) => ({
  server: {
    proxy: {
      "/v1": {
        // `npm run dev:local` usa la API local. `npm run dev` llega a producción.
        target:
          mode === "invitado"
            ? "http://127.0.0.1:8787"
            : "https://kiba-api.josephantonydev.workers.dev",
        changeOrigin: true,
      },
    },
  },
}));
