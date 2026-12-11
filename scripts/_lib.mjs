// Shared helpers for the maintenance scripts. These run on YOUR computer, never in the browser.
import { createClient } from "@supabase/supabase-js";
import { existsSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

// Reads .env.seed (KEY=value lines) if it exists, then falls back to real environment variables.
function loadEnvFile(path) {
  if (!existsSync(path)) return;
  for (const line of readFileSync(path, "utf8").split(/\r?\n/)) {
    const m = /^\s*([A-Z0-9_]+)\s*=\s*(.*?)\s*$/.exec(line);
    if (m && !line.trim().startsWith("#") && process.env[m[1]] === undefined) process.env[m[1]] = m[2].replace(/^["']|["']$/g, "");
  }
}
loadEnvFile(fileURLToPath(new URL("../.env.seed", import.meta.url)));

export function adminClient() {
  const url = process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) {
    console.error(
      "\nMissing settings. Create a file named .env.seed in the project folder containing:\n\n" +
      "  SUPABASE_URL=https://YOUR-PROJECT-REF.supabase.co\n" +
      "  SUPABASE_SERVICE_ROLE_KEY=your service_role (secret) key\n\n" +
      "(Supabase Dashboard > Project Settings > API Keys). Keep this file private: it is git-ignored.\n"
    );
    process.exit(1);
  }
  return createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
}

/** Finds an existing Auth user by e-mail (the Admin API has no direct lookup, so we page through). */
export async function findAuthUserByEmail(supabase, email) {
  for (let page = 1; page < 200; page++) {
    const { data, error } = await supabase.auth.admin.listUsers({ page, perPage: 200 });
    if (error) throw error;
    const hit = data.users.find((u) => (u.email || "").toLowerCase() === email.toLowerCase());
    if (hit) return hit;
    if (data.users.length < 200) return null;
  }
  return null;
}
