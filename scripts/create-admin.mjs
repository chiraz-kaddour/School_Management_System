// Creates a real Admin account (use this on a fresh project instead of the test data).
// Usage:  npm run create-admin
import { createInterface } from "node:readline/promises";
import { adminClient } from "./_lib.mjs";

const supabase = adminClient();
const rl = createInterface({ input: process.stdin, output: process.stdout });
const name = (await rl.question("Admin full name: ")).trim();
const email = (await rl.question("Admin e-mail: ")).trim().toLowerCase();
const password = (await rl.question("Password (10+ characters): ")).trim();
rl.close();

if (!name || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email) || password.length < 10) {
  console.error("A name, a valid e-mail and a password of 10+ characters are required.");
  process.exit(1);
}

const { data: role } = await supabase.from("roles").select("role_id").eq("role_name", "Admin").maybeSingle();
if (!role) { console.error("The Admin role is missing: run the schema SQL first."); process.exit(1); }

const year = new Date().getFullYear();
const { data: existing } = await supabase.from("users").select("login_code").like("login_code", `ADM-${year}-%`);
const max = Math.max(0, ...(existing || []).map((r) => parseInt(r.login_code.split("-")[2], 10) || 0));
const code = `ADM-${year}-${String(max + 1).padStart(4, "0")}`;

const created = await supabase.auth.admin.createUser({ email, password, email_confirm: true, user_metadata: { login_code: code, role: "Admin" } });
if (created.error) { console.error("Could not create the login:", created.error.message); process.exit(1); }

const { error } = await supabase.from("users").insert({
  role_id: role.role_id, auth_id: created.data.user.id, full_name: name, email, login_code: code, must_change_password: false, status: "Active",
});
if (error) {
  await supabase.auth.admin.deleteUser(created.data.user.id);
  console.error("Could not save the account:", error.message);
  process.exit(1);
}
console.log(`\nAdmin created. Sign in with the code ${code} (or the e-mail ${email}).`);
