import { defineConfig } from "vite";
export default defineConfig(({ command }) => ({
  define: {
    "import.meta.env.VITE_KIBA_BUILD": JSON.stringify(
      command === "build" ? "kiba." + Date.now() : "kiba.dev",
    ),
  },
}));
