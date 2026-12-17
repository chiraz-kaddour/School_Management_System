// Wahiba Help Academy - shared helpers for the API Edge Function.
// This is the TypeScript port of the old api/lib/core.php (database, validation, auth, accounts).
import postgres from "npm:postgres@3.4.5";
import { createClient } from "npm:@supabase/supabase-js@2";

/* ------------------------------------------------------------------ */
/* Errors and replies                                                  */
/* ------------------------------------------------------------------ */
export class HttpError extends Error {
  status: number;
  extra: Record<string, unknown>;
  constructor(status: number, message: string, extra: Record<string, unknown> = {}) {
    super(message);
    this.status = status;
    this.extra = extra;
  }
}

/** Stops the request with a JSON error (same as fail() in the PHP version). */
export function fail(message: string, status = 400, extra: Record<string, unknown> = {}): never {
  throw new HttpError(status, message, extra);
}

export interface Reply { status: number; data: unknown }
/** A successful JSON reply (same as out() in the PHP version). Handlers `return out(...)`. */
export function out(data: unknown, status = 200): Reply {
  return { status, data };
}

// deno-lint-ignore no-explicit-any
export type Row = Record<string, any>;

/* ------------------------------------------------------------------ */
/* Time zone (school time, Algeria = UTC+1)                            */
/* ------------------------------------------------------------------ */
export const TZ = Deno.env.get("APP_TIMEZONE") || "Africa/Algiers";

export function today(): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: TZ, year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date());
}
export function currentYear(): string { return today().slice(0, 4); }
export function weekdayName(): string {
  return new Intl.DateTimeFormat("en-US", { timeZone: TZ, weekday: "long" }).format(new Date());
}
export const round1 = (n: number) => Math.round(n * 10) / 10;
export const round2 = (n: number) => Math.round(n * 100) / 100;

/* ------------------------------------------------------------------ */
/* Database (Postgres, direct connection from the Edge Function)       */
/* ------------------------------------------------------------------ */
const passthrough = (x: string) => x;
// Return dates/times as plain strings ("2026-12-10", "08:00:00", "2026-12-10 08:00:00"),
// exactly like the old MySQL API did, so the React pages need no change.
const stripFraction = (x: string) => x.replace(/\.\d+$/, "");
const pgTypes = {
  date: { to: 1082, from: [1082], serialize: passthrough, parse: passthrough },
  time: { to: 1083, from: [1083], serialize: passthrough, parse: passthrough },
  timestamp: { to: 1114, from: [1114], serialize: passthrough, parse: stripFraction },
  timestamptz: { to: 1184, from: [1184], serialize: passthrough, parse: passthrough },
  bigint: { to: 20, from: [20], serialize: (x: unknown) => String(x), parse: (x: string) => Number(x) },
  numeric: { to: 1700, from: [1700], serialize: (x: unknown) => String(x), parse: (x: string) => Number(x) },
};

let _sql: postgres.Sql | null = null;
function sql(): postgres.Sql {
  if (_sql) return _sql;
  const url = Deno.env.get("SUPABASE_DB_URL");
  if (!url) throw new Error("SUPABASE_DB_URL is not set.");
  _sql = postgres(url, {
    max: 4,
    prepare: false, // required when going through a connection pooler
    idle_timeout: 20,
    connect_timeout: 15,
    connection: { TimeZone: TZ },
    types: pgTypes as never,
    onnotice: () => {},
  });
  return _sql;
}

export interface Db {
  rows<T = Row>(text: string, params?: unknown[]): Promise<T[]>;
  row<T = Row>(text: string, params?: unknown[]): Promise<T | null>;
  // deno-lint-ignore no-explicit-any
  val(text: string, params?: unknown[]): Promise<any>;
  run(text: string, params?: unknown[]): Promise<{ count: number }>;
  /** Supabase Auth users created inside this transaction (removed again if it fails). */
  authIds: string[];
}

// SQL in this project is written with ? placeholders (as in the PHP version); Postgres wants $1, $2...
const toPg = (text: string) => { let i = 0; return text.replace(/\?/g, () => `$${++i}`); };

function makeDb(client: postgres.Sql | postgres.TransactionSql): Db {
  // deno-lint-ignore no-explicit-any
  const exec = (text: string, params: unknown[] = []) => (client as any).unsafe(toPg(text), params);
  return {
    authIds: [],
    async rows(text, params) { return [...(await exec(text, params))]; },
    async row(text, params) { const r = await exec(text, params); return r.length ? r[0] : null; },
    async val(text, params) {
      const r = await exec(text, params);
      if (!r.length) return null;
      const v = Object.values(r[0])[0];
      return v === undefined ? null : v;
    },
    async run(text, params) { const r = await exec(text, params); return { count: r.count ?? 0 }; },
  };
}

let _db: Db | null = null;
export function db(): Db { return _db ??= makeDb(sql()); }

export const rows = <T = Row>(text: string, params: unknown[] = []) => db().rows<T>(text, params);
export const row = <T = Row>(text: string, params: unknown[] = []) => db().row<T>(text, params);
export const val = (text: string, params: unknown[] = []) => db().val(text, params);
export const q = (text: string, params: unknown[] = []) => db().run(text, params);
export const marks = (items: unknown[]) => items.map(() => "?").join(",");

/** Runs fn in a database transaction. If it fails, Auth users created inside are removed again. */
export async function transaction<T>(fn: (t: Db) => Promise<T>): Promise<T> {
  let created: string[] = [];
  try {
    return await sql().begin(async (tx) => {
      const t = makeDb(tx);
      created = t.authIds;
      return await fn(t);
    }) as T;
  } catch (e) {
    for (const id of created) {
      try { await gateway().deleteUser(id); } catch (err) { console.error("Could not remove Auth user after a failed request:", err); }
    }
    throw e;
  }
}

/* ------------------------------------------------------------------ */
/* Supabase Auth gateway (login, create/update users)                  */
/* ------------------------------------------------------------------ */
export interface AuthSession { access_token: string; refresh_token: string; expires_in: number; expires_at?: number }
export interface AuthGateway {
  /** Returns the Auth user id for a valid access token, or null. */
  verify(token: string): Promise<string | null>;
  /** Checks an e-mail + password. Returns a session, or null if the password is wrong. */
  signIn(email: string, password: string): Promise<AuthSession | null>;
  createUser(email: string, password: string, meta: Row): Promise<string>;
  updateUser(authId: string, attrs: { email?: string; password?: string }): Promise<void>;
  deleteUser(authId: string): Promise<void>;
}

function envJson(name: string): Row | null {
  try { const v = Deno.env.get(name); return v ? JSON.parse(v) : null; } catch { return null; }
}

function supabaseGateway(): AuthGateway {
  const url = Deno.env.get("SUPABASE_URL")!;
  // New-style keys (JSON map) are used when present, otherwise the classic anon / service_role keys.
  const publicKey = envJson("SUPABASE_PUBLISHABLE_KEYS")?.default ?? Deno.env.get("SUPABASE_ANON_KEY")!;
  const secretKey = envJson("SUPABASE_SECRET_KEYS")?.default ?? Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
  const opts = { auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false } };
  const admin = () => createClient(url, secretKey, opts);
  const anon = () => createClient(url, publicKey, opts);
  return {
    async verify(token) {
      const { data, error } = await admin().auth.getUser(token);
      return error || !data?.user ? null : data.user.id;
    },
    async signIn(email, password) {
      const { data, error } = await anon().auth.signInWithPassword({ email, password });
      if (error || !data.session) return null;
      const s = data.session;
      return { access_token: s.access_token, refresh_token: s.refresh_token, expires_in: s.expires_in, expires_at: s.expires_at };
    },
    async createUser(email, password, meta) {
      const { data, error } = await admin().auth.admin.createUser({ email, password, email_confirm: true, user_metadata: meta });
      if (error || !data?.user) {
        const msg = error?.message ?? "unknown error";
        if (/already|registered|exists/i.test(msg)) fail("This e-mail address is already used by another account.", 409);
        fail(`The login could not be created: ${msg}`, 422);
      }
      return data.user.id;
    },
    async updateUser(authId, attrs) {
      const { error } = await admin().auth.admin.updateUserById(authId, { ...attrs, ...(attrs.email ? { email_confirm: true } : {}) });
      if (error) {
        if (/already|registered|exists/i.test(error.message)) fail("This e-mail address is already used by another account.", 409);
        fail(`The login could not be updated: ${error.message}`, 422);
      }
    },
    async deleteUser(authId) {
      const { error } = await admin().auth.admin.deleteUser(authId);
      if (error) throw error;
    },
  };
}

let _gateway: AuthGateway | null = null;
export function gateway(): AuthGateway { return _gateway ??= supabaseGateway(); }
/** Used by the automated tests to replace Supabase Auth with a fake. */
export function setGateway(g: AuthGateway | null) { _gateway = g; }

/* ------------------------------------------------------------------ */
/* Request context                                                     */
/* ------------------------------------------------------------------ */
export class Ctx {
  req: Request;
  query: Record<string, string>;
  private _body: Row | null = null;
  private _user: Row | null | undefined;
  constructor(req: Request, url: URL) {
    this.req = req;
    this.query = Object.fromEntries(url.searchParams.entries());
  }

  /** JSON body of the request ({} when empty). */
  async body(): Promise<Row> {
    if (this._body) return this._body;
    const raw = await this.req.text();
    if (!raw.trim()) return (this._body = {});
    let data: unknown;
    try { data = JSON.parse(raw); } catch { fail("Invalid JSON body.", 400); }
    if (typeof data !== "object" || data === null || Array.isArray(data)) fail("Invalid JSON body.", 400);
    return (this._body = data as Row);
  }

  /** The signed-in school account (or null). */
  async currentUser(): Promise<Row | null> {
    if (this._user !== undefined) return this._user;
    const header = this.req.headers.get("authorization") ?? "";
    const token = header.toLowerCase().startsWith("bearer ") ? header.slice(7).trim() : "";
    if (!token) return (this._user = null);
    const authId = await gateway().verify(token);
    return (this._user = authId ? await loadUser("u.auth_id = ?", [authId]) : null);
  }

  /** Requires a signed-in user, optionally with one of the given roles. */
  async auth(roles: string[] = [], allowPasswordChange = false): Promise<Row> {
    const u = await this.currentUser();
    if (!u) fail("Please sign in.", 401);
    if (u.must_change_password && !allowPasswordChange) {
      fail("You must choose a new password before continuing.", 403, { code: "PASSWORD_CHANGE_REQUIRED" });
    }
    if (roles.length && !roles.includes(u.role) && !(u.role === "Director" && roles.includes("Admin"))) fail("You do not have permission to do this.", 403);
    return u;
  }
}

/** Loads the school account used by the rest of the API (role, teacher_id / student_id / parent_id). */
export async function loadUser(where: string, params: unknown[]): Promise<Row | null> {
  const r = await row(
    `SELECT u.user_id, u.full_name, u.email, u.login_code, u.phone, u.status, u.must_change_password, r.role_name
     FROM users u JOIN roles r ON r.role_id = u.role_id WHERE ${where}`, params);
  if (!r || r.status !== "Active") return null;
  const u: Row = {
    user_id: Number(r.user_id),
    name: r.full_name,
    email: r.email,
    login_code: r.login_code,
    phone: r.phone,
    role: r.role_name,
    must_change_password: !!r.must_change_password,
  };
  if (u.role === "Student") u.student_id = Number(await val("SELECT student_id FROM students WHERE user_id = ?", [u.user_id]) ?? 0);
  if (u.role === "Teacher") u.teacher_id = Number(await val("SELECT teacher_id FROM teachers WHERE user_id = ?", [u.user_id]) ?? 0);
  if (u.role === "Parent") u.parent_id = Number(await val("SELECT parent_id FROM parents WHERE user_id = ?", [u.user_id]) ?? 0);
  return u;
}

/* ------------------------------------------------------------------ */
/* Input helpers (all values are validated before they reach the DB)   */
/* ------------------------------------------------------------------ */
export function inStr(b: Row, key: string, required: false, max?: number): string | null;
export function inStr(b: Row, key: string, required: true, max?: number): string;
export function inStr(b: Row, key: string, required = false, max = 255): string | null {
  const raw = b[key];
  const v = raw !== undefined && raw !== null && typeof raw !== "object" ? String(raw).trim() : "";
  if (v === "") {
    if (required) fail(`The field '${key}' is required.`, 422);
    return null;
  }
  if ([...v].length > max) fail(`The field '${key}' is too long (max ${max} characters).`, 422);
  return v;
}

export function inInt(b: Row, key: string, required: false): number | null;
export function inInt(b: Row, key: string, required: true): number;
export function inInt(b: Row, key: string, required = false): number | null {
  const raw = b[key];
  if (raw === undefined || raw === null || raw === "") {
    if (required) fail(`The field '${key}' is required.`, 422);
    return null;
  }
  const n = Number(raw);
  if (typeof raw === "object" || !Number.isFinite(n) || Math.floor(n) !== n) fail(`The field '${key}' must be a whole number.`, 422);
  return n;
}

export function inDecimal(b: Row, key: string, required: false): number | null;
export function inDecimal(b: Row, key: string, required: true): number;
export function inDecimal(b: Row, key: string, required = false): number | null {
  const raw = b[key];
  if (raw === undefined || raw === null || raw === "") {
    if (required) fail(`The field '${key}' is required.`, 422);
    return null;
  }
  const n = Number(raw);
  if (typeof raw === "object" || !Number.isFinite(n)) fail(`The field '${key}' must be a number.`, 422);
  return n;
}

function validDate(s: string): boolean {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s);
  if (!m) return false;
  const d = new Date(Date.UTC(+m[1], +m[2] - 1, +m[3]));
  return d.getUTCFullYear() === +m[1] && d.getUTCMonth() === +m[2] - 1 && d.getUTCDate() === +m[3];
}
export const isValidDate = validDate;

export function inDate(b: Row, key: string, required: false): string | null;
export function inDate(b: Row, key: string, required: true): string;
export function inDate(b: Row, key: string, required = false): string | null {
  const v = inStr(b, key, required as false, 10);
  if (v === null) return null;
  if (!validDate(v)) fail(`The field '${key}' must be a date (YYYY-MM-DD).`, 422);
  return v;
}

export function inTime(b: Row, key: string, required: false): string | null;
export function inTime(b: Row, key: string, required: true): string;
export function inTime(b: Row, key: string, required = false): string | null {
  const v = inStr(b, key, required as false, 8);
  if (v === null) return null;
  if (!/^([01]\d|2[0-3]):([0-5]\d)(:[0-5]\d)?$/.test(v)) fail(`The field '${key}' must be a time (HH:MM).`, 422);
  return v.slice(0, 5);
}

export function inDateTime(b: Row, key: string, required: false): string | null;
export function inDateTime(b: Row, key: string, required: true): string;
export function inDateTime(b: Row, key: string, required = false): string | null {
  let v = inStr(b, key, required as false, 25);
  if (v === null) return null;
  v = v.replace("T", " ");
  const m = /^(\d{4}-\d{2}-\d{2}) ([01]\d|2[0-3]):([0-5]\d)(:[0-5]\d)?$/.exec(v);
  if (!m) fail(`The field '${key}' must be a date and time.`, 422);
  if (!validDate(m[1])) fail(`The field '${key}' is not a valid date.`, 422);
  return `${m[1]} ${m[2]}:${m[3]}:00`;
}

export function inEnum(b: Row, key: string, allowed: string[], def: string | null = null): string | null {
  const v = inStr(b, key, false, 40);
  if (v === null) return def;
  if (!allowed.includes(v)) fail(`The field '${key}' must be one of: ${allowed.join(", ")}.`, 422);
  return v;
}

export function inEmail(b: Row, key: string, required: false): string | null;
export function inEmail(b: Row, key: string, required: true): string;
export function inEmail(b: Row, key: string, required = false): string | null {
  const v = inStr(b, key, required as false, 150);
  if (v === null) return null;
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)) fail("Please enter a valid e-mail address.", 422);
  return v.toLowerCase();
}

export function inPhone(b: Row, key = "phone"): string | null {
  const v = inStr(b, key, false, 20);
  if (v !== null && !/^[0-9+() .\-]{6,20}$/.test(v)) fail("Please enter a valid phone number.", 422);
  return v;
}

/* ------------------------------------------------------------------ */
/* Account creation (codes + temporary passwords)                      */
/* ------------------------------------------------------------------ */
export const ROLE_PREFIX: Record<string, string> = { Admin: "ADM", Teacher: "TCH", Student: "STU", Parent: "PAR" };

export async function nextCode(d: Db, role: string): Promise<string> {
  const prefix = ROLE_PREFIX[role];
  const year = currentYear();
  const max = await d.val(
    "SELECT MAX(CAST(split_part(login_code, '-', 3) AS integer)) FROM users WHERE login_code LIKE ? AND split_part(login_code, '-', 3) ~ '^[0-9]+$'",
    [`${prefix}-${year}-%`]);
  return `${prefix}-${year}-${String((Number(max) || 0) + 1).padStart(4, "0")}`;
}

const randInt = (n: number) => { const a = new Uint32Array(1); crypto.getRandomValues(a); return a[0] % n; };
const pick = (chars: string) => chars[randInt(chars.length)];

/** 10 characters: upper-case, lower-case and digits, without look-alike characters. */
export function tempPassword(): string {
  const upper = "ABCDEFGHJKLMNPQRSTUVWXYZ";
  const lower = "abcdefghjkmnpqrstuvwxyz";
  const digits = "23456789";
  const chars = [pick(upper), pick(upper), pick(lower), pick(lower), pick(lower), pick(lower), pick(lower), pick(digits), pick(digits), pick(digits)];
  for (let i = chars.length - 1; i > 0; i--) { const j = randInt(i + 1); [chars[i], chars[j]] = [chars[j], chars[i]]; }
  return chars.join("");
}

export async function assertUniqueContact(d: Db, email: string | null, phone: string | null, ignoreUserId = 0): Promise<void> {
  if (email !== null && await d.val("SELECT 1 FROM users WHERE lower(email) = lower(?) AND user_id <> ?", [email, ignoreUserId])) {
    fail("This e-mail address is already used by another account.", 409);
  }
  if (phone !== null && await d.val("SELECT 1 FROM users WHERE phone = ? AND user_id <> ?", [phone, ignoreUserId])) {
    fail("This phone number is already used by another account.", 409);
  }
}

export interface Credentials {
  user_id: number; login_code: string; email: string; temporary_password: string; role: string; full_name: string;
}

/** Creates the Supabase Auth login AND the users row. Call inside transaction(). Returns the one-time credentials. */
export async function createAccount(d: Db, role: string, fullName: string, email: string | null, phone: string | null): Promise<Credentials> {
  const roleId = await d.val("SELECT role_id FROM roles WHERE role_name = ?", [role]);
  if (!roleId) fail(`The role '${role}' does not exist in the database.`, 500);
  await assertUniqueContact(d, email, phone);
  await d.run("SELECT pg_advisory_xact_lock(7001)"); // one registration at a time, so two codes can never clash
  const code = await nextCode(d, role);
  if (email === null) email = `${code.toLowerCase()}@${Deno.env.get("EMAIL_DOMAIN") || "wahiba-academy.dz"}`;
  const password = tempPassword();
  const authId = await gateway().createUser(email, password, { login_code: code, role });
  d.authIds.push(authId);
  const userId = await d.val(
    `INSERT INTO users (role_id, auth_id, full_name, email, login_code, must_change_password, phone, status)
     VALUES (?, ?, ?, ?, ?, true, ?, 'Active') RETURNING user_id`,
    [roleId, authId, fullName, email, code, phone]);
  return { user_id: Number(userId), login_code: code, email, temporary_password: password, role, full_name: fullName };
}

/** Sets a new temporary password for an existing account (and creates its Auth login if it has none yet). */
export async function newCredentials(d: Db, userId: number): Promise<Credentials> {
  const r = await d.row(
    "SELECT u.user_id, u.auth_id, u.full_name, u.email, u.login_code, r.role_name FROM users u JOIN roles r ON r.role_id = u.role_id WHERE u.user_id = ?", [userId]);
  if (!r) fail("Account not found.", 404);
  let code = r.login_code as string | null;
  if (!code) {
    code = await nextCode(d, r.role_name);
    await d.run("UPDATE users SET login_code = ? WHERE user_id = ?", [code, userId]);
  }
  const password = tempPassword();
  if (r.auth_id) {
    await gateway().updateUser(r.auth_id, { password });
  } else {
    const authId = await gateway().createUser(r.email, password, { login_code: code, role: r.role_name });
    d.authIds.push(authId);
    await d.run("UPDATE users SET auth_id = ? WHERE user_id = ?", [authId, userId]);
  }
  await d.run("UPDATE users SET must_change_password = true WHERE user_id = ?", [userId]);
  return { user_id: userId, login_code: code, email: r.email, temporary_password: password, role: r.role_name, full_name: r.full_name };
}

/** Keeps the Supabase Auth e-mail equal to users.email (they must match for e-mail login). */
export async function syncAuthEmail(d: Db, userId: number, email: string): Promise<void> {
  const r = await d.row("SELECT auth_id FROM users WHERE user_id = ?", [userId]);
  if (r?.auth_id) await gateway().updateUser(r.auth_id, { email });
}

/* ------------------------------------------------------------------ */
/* Shared helpers                                                      */
/* ------------------------------------------------------------------ */
export async function notifyUser(d: Db, userId: number, title: string, message: string, type: string): Promise<void> {
  await d.run("INSERT INTO notifications (user_id, title, message, type, is_read) VALUES (?, ?, ?, ?, false)",
    [userId, [...title].slice(0, 150).join(""), message, [...type].slice(0, 50).join("")]);
}

export async function activeYearId(d: Db = db()): Promise<number | null> {
  const id = await d.val("SELECT academic_year_id FROM academic_years WHERE status = 'Active' ORDER BY start_date DESC LIMIT 1");
  return id === null ? null : Number(id);
}

export async function teacherOwnsClassSubject(u: Row, classSubjectId: number): Promise<boolean> {
  return !!(await val("SELECT 1 FROM class_subjects WHERE class_subject_id = ? AND teacher_id = ?", [classSubjectId, u.teacher_id ?? 0]));
}
export async function teacherTeachesClass(u: Row, classId: number): Promise<boolean> {
  return !!(await val("SELECT 1 FROM class_subjects WHERE class_id = ? AND teacher_id = ? LIMIT 1", [classId, u.teacher_id ?? 0]));
}

/** Returns the student_id the current user is allowed to read (from ?student_id=). */
export async function resolveStudentId(c: Ctx, u: Row): Promise<number> {
  const id = parseInt(c.query.student_id ?? "0", 10) || 0;
  if (u.role === "Student") {
    const own = Number(u.student_id ?? 0);
    if (!own) fail("No student profile is linked to this account.", 404);
    if (id && id !== own) fail("You can only view your own records.", 403);
    return own;
  }
  if (!id) fail("A valid student_id is required.", 422);
  if (u.role === "Parent") {
    if (!await val("SELECT 1 FROM student_parents WHERE parent_id = ? AND student_id = ?", [u.parent_id ?? 0, id])) {
      fail("This student is not linked to your parent account.", 403);
    }
  } else if (u.role === "Teacher") {
    const classId = Number(await val("SELECT class_id FROM students WHERE student_id = ?", [id]) ?? 0);
    if (!classId || !await teacherTeachesClass(u, classId)) fail("This student is not in one of your classes.", 403);
  }
  if (!await val("SELECT 1 FROM students WHERE student_id = ?", [id])) fail("Student not found.", 404);
  return id;
}

/* ------------------------------------------------------------------ */
/* Tiny router                                                         */
/* ------------------------------------------------------------------ */
export type Handler = (c: Ctx, m: string[]) => Promise<Reply>;
export const ROUTES: Array<[string, RegExp, Handler]> = [];
export function route(method: string, pattern: string, handler: Handler): void {
  ROUTES.push([method, new RegExp(`^${pattern}$`), handler]);
}

export const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
