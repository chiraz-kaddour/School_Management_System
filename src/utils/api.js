// Thin fetch wrapper for the Supabase Edge Function "api" (supabase/functions/api).
// The login session is kept by supabase-js; every request sends its access token.
import { supabase, SUPABASE_URL, SUPABASE_ANON_KEY, supabaseConfigured } from "./supabase";

const BASE = `${SUPABASE_URL}/functions/v1/api`;

export class ApiError extends Error {
  constructor(message, status = 0, code = "") {
    super(message);
    this.status = status;
    this.code = code;
  }
}

async function request(method, path, body) {
  if (!supabaseConfigured) {
    throw new ApiError("Supabase is not configured. Copy .env.example to .env and fill in VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY.");
  }
  const { data: { session } } = await supabase.auth.getSession();
  const isLogin = path.startsWith("auth/login");
  if (!session && !isLogin) {
    // Not signed in: behave like the server would, without a network call.
    throw new ApiError("Please sign in.", 401);
  }

  const headers = { apikey: SUPABASE_ANON_KEY };
  if (session) headers.Authorization = `Bearer ${session.access_token}`;
  if (body !== undefined) headers["Content-Type"] = "application/json";

  let res;
  try {
    res = await fetch(`${BASE}/${path}`, { method, headers, body: body !== undefined ? JSON.stringify(body) : undefined });
  } catch {
    throw new ApiError("Cannot reach the server. Check your internet connection and the Supabase project URL.");
  }
  const text = await res.text();
  let data = {};
  try {
    data = text ? JSON.parse(text) : {};
  } catch {
    throw new ApiError(
      res.ok
        ? "The server sent an unexpected reply."
        : `Server error (${res.status}). Check that the "api" Edge Function is deployed.`,
      res.status
    );
  }
  if (!res.ok) {
    if (res.status === 401 && !isLogin) {
      await api.logout();
      window.dispatchEvent(new Event("auth-expired"));
    }
    throw new ApiError(data.error || data.message || `Request failed (${res.status})`, res.status, data.code || "");
  }
  return data;
}

export const qs = (params = {}) => {
  const p = Object.entries(params).filter(([, v]) => v !== undefined && v !== null && v !== "");
  return p.length ? "?" + p.map(([k, v]) => `${encodeURIComponent(k)}=${encodeURIComponent(v)}`).join("&") : "";
};

export const api = {
  // The server checks the code/e-mail + password and returns the user plus a session for the browser to keep.
  login: async (identifier, password) => {
    const { user, session } = await request("POST", "auth/login", { identifier, password });
    const { error } = await supabase.auth.setSession({ access_token: session.access_token, refresh_token: session.refresh_token });
    if (error) throw new ApiError(error.message);
    return { user };
  },
  me: () => request("GET", "auth/me"),
  // Always clears the saved session on this device, even if the server cannot be reached.
  logout: async () => {
    try { await supabase.auth.signOut(); } catch { /* ignore */ }
    try { window.localStorage.removeItem("wahiba-auth"); } catch { /* ignore */ }
  },
  get: (path, params) => request("GET", path + qs(params)),
  post: (path, body = {}) => request("POST", path, body),
  put: (path, body = {}) => request("PUT", path, body),
  del: (path) => request("DELETE", path),
};
