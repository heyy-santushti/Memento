import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "VITE_");
  const api = `http://localhost:${process.env.API_PORT || 4000}`;
  const proxy = { "/api": api, "/uploads": api };
  return {
    plugins: [react()],
    define: {
      __API_URL__: JSON.stringify(env.VITE_API_URL || ""),
      __GA_ID__: JSON.stringify(env.VITE_GA_ID || ""),
    },
    server: { proxy },
    preview: { proxy },
    build: {
      rollupOptions: { output: { codeSplitting: { groups: [{ name: "react", test: /node_modules[\\/](react|react-dom|react-router|react-router-dom|scheduler)[\\/]/ }] } } },
    },
  };
});
