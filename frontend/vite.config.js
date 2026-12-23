import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  base: process.env.GITHUB_ACTIONS === "true" ? "/OS-CCA-Project/" : "/",
  plugins: [react()],
  server: { host: "127.0.0.1" },
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (!id.includes("node_modules")) return undefined;
          if (/[\\/]recharts[\\/]/.test(id)) return "charts";
          if (/[\\/]victory-vendor[\\/]/.test(id)) return "charts-vendor";
          if (/[\\/]react-dom[\\/]|[\\/]react[\\/]|[\\/]scheduler[\\/]/.test(id)) return "react-vendor";
          return "vendor";
        },
      },
    },
  },
});
