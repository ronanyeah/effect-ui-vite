import { DevToolsVite } from "@effect/ui-devtools/node";
import { defineConfig } from "vite";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
  plugins: [tailwindcss(), DevToolsVite.plugin({ dispatch: true })],
  server: {
    port: 8000,
  },
});
