import { createClient } from "@supabase/supabase-js";

export const SUPABASE_URL = (import.meta.env.VITE_SUPABASE_URL || "").replace(/\/$/, "");
export const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY || "";
export const supabaseConfigured = Boolean(SUPABASE_URL && SUPABASE_ANON_KEY);

// Only used to keep the login session (and refresh it automatically).
// All school data goes through the "api" Edge Function, see src/utils/api.js.
export const supabase = createClient(SUPABASE_URL || "http://missing-config.invalid", SUPABASE_ANON_KEY || "missing", {
  // The session is saved in the browser's localStorage, so people stay signed in after closing the
  // tab or the browser, until they press Logout (the token renews itself automatically).
  auth: {
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: false,
    storage: typeof window !== "undefined" ? window.localStorage : undefined,
    storageKey: "wahiba-auth",
  },
});
