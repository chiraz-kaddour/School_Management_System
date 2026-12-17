// Creates the Supabase Auth logins for the TEST accounts inserted by supabase/seed.sql.
// Usage:  npm run seed:auth      (after running seed.sql, and after creating .env.seed)
import { adminClient, findAuthUserByEmail } from "./_lib.mjs";

const PASSWORDS = { ADM: "Admin@12345", TCH: "Teacher@123", PAR: "Parent@123", STU: "Student@123" };
const supabase = adminClient();

const { data: users, error } = await supabase.from("users").select("user_id, email, login_code").is("auth_id", null).order("user_id");
if (error) { console.error("Could not read the users table. Did you run the schema and seed SQL?\n", error.message); process.exit(1); }
if (!users.length) { console.log("Nothing to do: every account already has a login."); process.exit(0); }

let ok = 0;
for (const u of users) {
  const password = PASSWORDS[(u.login_code || "").slice(0, 3)];
  if (!password) { console.log(`skip ${u.email} (no known test password for code ${u.login_code})`); continue; }
  let authId;
  const created = await supabase.auth.admin.createUser({ email: u.email, password, email_confirm: true, user_metadata: { login_code: u.login_code } });
  if (created.error) {
    const existing = await findAuthUserByEmail(supabase, u.email);
    if (!existing) { console.error(`FAILED ${u.email}: ${created.error.message}`); continue; }
    authId = existing.id;
    await supabase.auth.admin.updateUserById(authId, { password, email_confirm: true });
  } else {
    authId = created.data.user.id;
  }
  const { error: linkError } = await supabase.from("users").update({ auth_id: authId }).eq("user_id", u.user_id);
  if (linkError) { console.error(`FAILED to link ${u.email}: ${linkError.message}`); continue; }
  ok++;
  process.stdout.write(`\r${ok}/${users.length} logins created`);
}
console.log("\nDone. You can now sign in with e.g. ADM-2026-0001 / Admin@12345");
