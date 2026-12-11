// Supabase Edge Function "api": the whole Wahiba Help Academy backend (replaces the old PHP api/ folder).
import { handle } from "./app.ts";

Deno.serve(handle);
