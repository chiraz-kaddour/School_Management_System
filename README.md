# Wahiba Help Academy — school management website

React front end + **Supabase** back end (Postgres database, Supabase Auth and one Edge Function).
Roles (Admin, Teacher, Parent, Student) come from the database at login. No XAMPP, PHP or MySQL needed any more.

```
React app (Vite)  ──►  Edge Function "api"  ──►  Postgres (Supabase)
      │                  (supabase/functions/api)        ▲
      └── login session ──► Supabase Auth ───────────────┘
```

- `supabase/migrations/…_init_schema.sql` – the database (same tables/ids as before, converted to Postgres).
- `supabase/migrations/…_finance.sql` – the finance tables (fee types, invoices, payments, expenses, teacher salaries).
- `supabase/seed.sql` and `supabase/seed_finance.sql` – optional test data (school data, then finance data).
- `supabase/functions/api/` – the whole old PHP API, ported 1:1 (same routes, same JSON, same permission rules).
- `scripts/` – two helper commands: `npm run seed:auth` (test logins) and `npm run create-admin` (first real admin).

## 1. What you need
- A free Supabase account – https://supabase.com
- **Node.js 18+** – https://nodejs.org

## 2. Setup (first time)

### a) Create the project
Supabase Dashboard → **New project** (pick a region close to Algeria, e.g. Frankfurt/Paris; save the database password).
Then copy these from **Project Settings → API Keys** (and **Data API** for the URL):
- Project URL → `https://xxxx.supabase.co`
- `anon` key (or the *publishable* key) → goes in the website `.env`
- `service_role` key (or the *secret* key) → goes in `.env.seed` **only** (never in the website, never in Git)

### b) Create the database
Dashboard → **SQL Editor → New query**:
1. Paste all of `supabase/migrations/20261210000000_init_schema.sql` → **Run**.
2. New query → paste all of `supabase/migrations/20261211000000_finance.sql` → **Run** (finance module).
3. *(Optional, for testing)* new query → paste all of `supabase/seed.sql` → **Run**, then new query → `supabase/seed_finance.sql` → **Run**.

> Already running an earlier version? Only step 2 (and the optional `seed_finance.sql`) is new. Then re-deploy the function (step c).
> Run the files **in this order**; `seed_finance.sql` needs `seed.sql` first.

### c) Deploy the API (Edge Function)
In a terminal inside the project folder:
```
npm install
npx supabase login
npx supabase link --project-ref YOUR-PROJECT-REF      # the xxxx part of https://xxxx.supabase.co
npx supabase functions deploy api --no-verify-jwt
```
No secrets to set: Supabase gives the function its database and keys automatically.
Re-run the last command whenever the code in `supabase/functions/api` changes.

### d) Create the logins
Create a file **`.env.seed`** in the project folder:
```
SUPABASE_URL=https://xxxx.supabase.co
SUPABASE_SERVICE_ROLE_KEY=your-service-role-or-secret-key
```
- **With test data:** `npm run seed:auth` → creates the test logins in section 4.
- **Without test data (real school):** `npm run create-admin` → asks for name, e-mail, password and creates your first Admin.
  (Then register everyone else from inside the website.)

### e) Run the website
Copy `.env.example` to `.env` and fill in the URL and the anon key, then:
```
npm run dev
```
Open **http://localhost:5173** and sign in.

### Publishing the website
`npm run build` creates the `dist` folder – upload it to any static host (Netlify, Vercel, Cloudflare Pages, GitHub Pages…).
Set `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` in the host's environment settings before building.

## 3. How registration and login work
- **Only the Admin registers people**: *Students*, *Parents*, *Teachers* pages → “+ Register …”. (Extra admins: *Users & Access*.)
- On saving, the system generates a **login code** (`STU-2026-0013`, `TCH-…`, `PAR-…`, `ADM-…`), an **e-mail**
  (yours if you typed one, otherwise `<code>@wahiba-academy.dz`) and a **temporary password**, and shows them once on a card
  with **Copy** and **Print slip** buttons. Give these to the person.
- They sign in with the **login code or the e-mail** + the temporary password, and must choose their own password immediately.
- Passwords are handled by **Supabase Auth** (they are never stored in the school tables).
- The **role is read from the database**, so each person only sees their own menu: Admin (everything), Teacher (own classes),
  Parent (only linked children), Student (own records).
- Lost password: Admin → *Users & Access* (or the person’s row) → **Reset password** → new temporary password card.
- Students are linked to parents when registering, or later on the *Parents* page (a parent can have several children).
- If an Admin changes someone's e-mail, the Auth login e-mail is updated too.

### Staying signed in
People stay signed in after closing the tab or the browser, until they press **Logout** (the session is kept in the browser and
renews itself automatically). When they come back they land on the page they were on. Logging out in one tab logs out the other tabs.
- On a shared computer, always press **Logout**.
- To force people to sign in again after some time, use Dashboard → **Authentication → Sessions** (time-box / inactivity timeout, paid plans).
  Leave them empty to keep the default "stay signed in".

## 4. Test accounts (after `seed.sql` + `npm run seed:auth`)
| Role | Login code | Password |
|---|---|---|
| Admin | `ADM-2026-0001` (or director@wahiba-academy.dz) | `Admin@12345` |
| Teacher | `TCH-2026-0001` … `0007` | `Teacher@123` |
| Parent | `PAR-2026-0001` … `0010` | `Parent@123` |
| Student | `STU-2026-0001` … `0012` | `Student@123` |

`PAR-2026-0001` has **two children** (child selector). `STU-2026-0012` has no class/parent yet.
`4AM-A`, `3AM-A`, `1AM-A` have full Sunday–Thursday timetables. Today’s attendance is empty so you can test roll call.
With `seed_finance.sql` every student also has invoices (registration, tuition terms 1-2, books): some fully paid, some part-paid (e.g. `STU-2026-0001`), some overdue (e.g. `STU-2026-0004`, `0008`, `0012`), plus 6 months of expenses and teacher salaries (3 paid months + this month pending). Log in as `PAR-2026-0001` to see the two-children fees view and as `TCH-2026-0001` for the salary page.

**Delete these accounts / change their passwords before real use.**

## 5. Finance module
Menu **Finance** (Admin), **Fees & Payments** (Parent, Student), **My Salary** (Teacher). Amounts are in Algerian dinars (DA).

**Admin → Finance** has seven tabs:
| Tab | What it does |
|---|---|
| Overview | Statistics: billed / collected / outstanding / overdue, collection rate, this month vs total, monthly chart (billed, collected, outgoings), monthly result table, invoices by status, money by payment method, collection by fee type and by class, overdue amounts by age, biggest debtors, expenses by category, latest payments. |
| Invoices | Search/filter; **+ New invoice** for one student, a whole class or every active student (students who already have the same invoice are skipped); discounts; edit; cancel (only if nothing was paid); **Pay** to record a payment; print; export CSV. Students and parents are notified. |
| Payments | All receipts with filters, **Receipt** printing, **Void** (with a reason; the invoice balance goes back up and the family is notified), export CSV. |
| Outstanding | Who owes money (overdue only or everything), parents' phone numbers, **Send reminders** (one family or all overdue; nobody is reminded more than once every 3 days). |
| Expenses | Rent, utilities, supplies… with category totals and CSV export. |
| Teacher salaries | Set each teacher's monthly salary, **Generate salary slips** for a month, add bonus/deductions, **Mark paid** (method + date, the teacher is notified), reopen to correct, print slip. |
| Fee types | The catalogue (Tuition - Term 1, Registration…) with default amounts. |

- **Part payments** are allowed; a payment can never be more than the invoice balance (so an invoice can never be overpaid).
- Invoice status is calculated: **Paid**, **Partial**, **Unpaid**, **Overdue** (past due date and not fully paid) or **Cancelled**.
- **Parents** see every linked child (balance per child, total family balance) and, for the selected child, invoices, payments, receipts, a progress bar and the next due date. **Students** see their own account. Both can print invoices, receipts and a statement.
- **Teachers** see only their own salary slips, status (Paid/Pending), year-to-date total and a monthly chart.
- Payments are **recorded by the administration** (cash, bank transfer, CCP, BaridiMob, cheque, card). There is no online payment gateway: parents see and track payments here, and pay at the school.
- A student who has invoices can never be deleted by accident (the database refuses); deactivate the account instead.

## 6. Security notes
- Every table has **Row Level Security enabled with no policies** and the public roles are revoked, so nobody can read or write
  data through Supabase's public API with the anon key. All access goes through the Edge Function, which checks the
  signed-in user's role on every request (exactly like the PHP version did).
- The `service_role`/secret key must stay private: only in `.env.seed` on your computer. It is already in `.gitignore`.
- Before going live: remove the test accounts, and in Dashboard → **Authentication** review password strength and e-mail settings.
  (Don't enable "require symbols" in password rules: generated temporary passwords contain letters and digits only.)
- Back up the database (Dashboard → Database → Backups).

## 7. Timetables
Every timetable is a real table (time periods × days) read from `timetables`:
Admin → *Timetable* (pick a class, add/remove lessons, export CSV, print) · Admin → *Students* → **Timetable** button ·
Teacher → own weekly schedule · Student/Parent → *Timetable*.
Adding a lesson is refused if it double-books the class, the teacher or the room.
Order of work for a new class: *Academics* (class, subjects) → *Teachers → Teaching assignments* → *Timetable*.

## 8. Troubleshooting
| Problem | Fix |
|---|---|
| “Supabase is not configured” | `.env` is missing or has empty values. Restart `npm run dev` after editing it. |
| “Cannot reach the server” | Wrong `VITE_SUPABASE_URL`, no internet, or the Supabase project is paused (free plans pause after inactivity – click *Restore*). |
| “Server error (404)” / “Endpoint not found” | The function is not deployed: run `npx supabase functions deploy api --no-verify-jwt`. |
| “Unexpected server error” on every page | Open Dashboard → Edge Functions → `api` → **Logs**. Usually the schema SQL wasn't run. |
| Login says incorrect | Run `npm run seed:auth` (test logins), then use the code exactly (e.g. `STU-2026-0001`) and the role's password (section 4). |
| `npm run seed:auth` says “Missing settings” | Create `.env.seed` (step d). |
| Finance pages show an error / the dashboard has no finance card | The finance migration was not run (step b-2), or the function was not re-deployed (step c). |
| “The login could not be created: …” when registering | Supabase Auth rejected it (e-mail already exists in Auth, or a password rule). The message says why. |

## 9. What changed from the XAMPP version
- **Removed:** the `api/` PHP folder, MySQL SQL files, `config.php`, Apache/XAMPP, the Vite proxy.
- **Added:** `supabase/` (schema, seed, Edge Function), `scripts/`, `src/utils/supabase.js`.
- **Changed:** `src/utils/api.js` (calls the Edge Function with the Supabase session), `package.json` (`@supabase/supabase-js`),
  `vite.config.js`, `.env.example`, `.gitignore`.
- The existing React pages are unchanged: the API keeps the same routes and JSON format. The finance module (section 5) is new.
- Database differences: `users.password_hash` is replaced by `users.auth_id` (link to Supabase Auth); ENUMs became TEXT + CHECK.
