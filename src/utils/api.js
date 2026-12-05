// Thin fetch wrapper for the PHP API (cookies keep the login session).
const BASE = (import.meta.env.VITE_API_BASE_URL || "./api").replace(/\/$/, "");

export class ApiError extends Error {
  constructor(message, status = 0, code = "") {
    super(message);
    this.status = status;
    this.code = code;
  }
}

async function request(method, path, body) {
  let res;
  try {
    res = await fetch(`${BASE}/${path}`, {
      method,
      credentials: "include",
      headers: body !== undefined ? { "Content-Type": "application/json" } : {},
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new ApiError("Cannot reach the server. Make sure Apache and MySQL are running in XAMPP.");
  }
  const text = await res.text();
  let data = {};
  try {
    data = text ? JSON.parse(text) : {};
  } catch {
    throw new ApiError(
      res.ok
        ? "The server sent an unexpected reply."
        : `Server error (${res.status}). Check that api/config.php exists and the database was imported.`,
      res.status
    );
  }
  if (!res.ok) {
    if (res.status === 401 && !path.startsWith("auth/login")) window.dispatchEvent(new Event("auth-expired"));
    throw new ApiError(data.error || `Request failed (${res.status})`, res.status, data.code || "");
  }
  return data;
}

export const qs = (params = {}) => {
  const p = Object.entries(params).filter(([, v]) => v !== undefined && v !== null && v !== "");
  return p.length ? "?" + p.map(([k, v]) => `${encodeURIComponent(k)}=${encodeURIComponent(v)}`).join("&") : "";
};

export const api = {
  login: (identifier, password) => request("POST", "auth/login", { identifier, password }),
  me: () => request("GET", "auth/me"),
  logout: () => request("POST", "auth/logout", {}),
  get: (path, params) => request("GET", path + qs(params)),
  post: (path, body = {}) => request("POST", path, body),
  put: (path, body = {}) => request("PUT", path, body),
  del: (path) => request("DELETE", path),
};
