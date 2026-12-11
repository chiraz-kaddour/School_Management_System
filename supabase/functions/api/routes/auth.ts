import { fail, gateway, loadUser, out, q, route, row, sleep, val } from "../lib/core.ts";

// Sign in with the login code (e.g. STU-2026-0001) OR the e-mail address.
// The password itself is checked by Supabase Auth; the server returns a session that the browser keeps.
route("POST", "auth/login", async (c) => {
  const b = await c.body();
  const identifier = String(b.identifier ?? b.email ?? "").trim();
  const password = String(b.password ?? "");
  if (identifier === "" || password === "") fail("Enter your login code (or e-mail) and your password.", 422);

  const r = await row(
    "SELECT user_id, email, status, auth_id FROM users WHERE login_code = ? OR lower(email) = lower(?) LIMIT 1",
    [identifier.toUpperCase(), identifier]);
  const session = r?.auth_id ? await gateway().signIn(r.email, password) : null;
  if (!r || !session) {
    await sleep(400); // slows down password guessing
    fail("Incorrect login code / e-mail or password.", 401);
  }
  if (r.status !== "Active") fail("This account is inactive. Please contact the school administration.", 403);

  const user = await loadUser("u.user_id = ?", [r.user_id]);
  return out({ user, session });
});

route("GET", "auth/me", async (c) => {
  return out({ user: await c.auth([], true) });
});

route("POST", "auth/change-password", async (c) => {
  const u = await c.auth([], true);
  const b = await c.body();
  const current = String(b.current_password ?? "");
  const next = String(b.new_password ?? "");

  const authId = await val("SELECT auth_id FROM users WHERE user_id = ?", [u.user_id]);
  if (!authId) fail("This account has no login yet. Please contact the school administration.", 409);
  if (!current || !await gateway().signIn(u.email, current)) fail("Your current password is incorrect.", 422);
  if (next.length < 8 || !/[A-Za-z]/.test(next) || !/\d/.test(next)) {
    fail("The new password must have at least 8 characters, including a letter and a number.", 422);
  }
  if (next === current) fail("Choose a password different from the current one.", 422);

  await gateway().updateUser(String(authId), { password: next });
  await q("UPDATE users SET must_change_password = false WHERE user_id = ?", [u.user_id]);
  return out({ user: await loadUser("u.user_id = ?", [u.user_id]), message: "Password updated." });
});
