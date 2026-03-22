import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

const API_TARGET = process.env.API_PROXY_TARGET || "http://localhost:8085";

export default defineConfig({
  plugins: [react()],
  server: {
    host: "0.0.0.0",
    port: 5173,
    proxy: {
      "/spl": API_TARGET,
      "/epl": API_TARGET,
      "/laliga": API_TARGET,
      "/seriea": API_TARGET,
      "/ligue1": API_TARGET,
      "/bundesliga": API_TARGET,
      "/ucl": API_TARGET,
      "/health": API_TARGET,
      "/leagues": API_TARGET,
    },
  },
});
