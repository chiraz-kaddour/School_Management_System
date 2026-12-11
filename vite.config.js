import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// The backend is Supabase (database + auth + the "api" Edge Function), so no dev proxy is needed.
// Set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in .env (see .env.example).
export default defineConfig({
  base: "./", // lets the built site work from any folder or static host
  plugins: [react()],
});
