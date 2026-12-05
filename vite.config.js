import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "");
  return {
    base: "./", // lets the built site work from any folder (e.g. htdocs/wahiba-help-academy)
    plugins: [react()],
    server: {
      // During `npm run dev`, /api/... is forwarded to the PHP API running in XAMPP/Apache.
      proxy: {
        "/api": {
          target: env.VITE_PROXY_TARGET || "http://localhost/wahiba-help-academy",
          changeOrigin: true,
        },
      },
    },
  };
});
