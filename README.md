# Wahiba Help Academy — school management website

React front end + PHP/MySQL API, connected to **your database** (`wahiba_help_academy`).
Roles (Admin, Teacher, Parent, Student) come from the database at login. No demo data remains in the code.

## 1. What you need
- **XAMPP** (Apache + MySQL/MariaDB, PHP 8.1 or newer) — https://www.apachefriends.org
- **Node.js 18+** (only to build/run the React site) — https://nodejs.org

## 2. Setup (first time)

**a) Put the project in XAMPP**
Copy this whole folder to `C:\xampp\htdocs\wahiba-help-academy` (the folder must contain `api`, `src`, `database`…).

**b) Start XAMPP** → click **Start** on *Apache* and *MySQL*.

**c) Create the database** — open http://localhost/phpmyadmin
1. Click the **SQL** tab, paste the content of `database/01_schema.sql`, click **Go**.
   (This is your schema, plus two extra columns on `users`: `login_code` and `must_change_password`.)
2. Select the database `wahiba_help_academy` on the left, open the **SQL** tab again, paste `database/02_test_data.sql`, click **Go**.
   (Test classes, teachers, parents, students, timetables, grades, attendance… see section 4.)

> Already imported your original schema with real data? Don't re-import. Run only `database/migration_add_login_code.sql`.

**d) Configure the API**
Copy `api/config.example.php` to `api/config.php`. For default XAMPP it already works (user `root`, empty password).
If your MySQL has a password, edit `api/config.php`.

**e) Check the API** — open http://localhost/wahiba-help-academy/api/auth/me
You must see `{"error":"Please sign in."}`. That means PHP + database config are reachable.

**f) Run the website**
```
cd C:\xampp\htdocs\wahiba-help-academy
npm install
npm run dev
```
Open **http://localhost:5173** and sign in (section 4).
If your folder is not named `wahiba-help-academy`, copy `.env.example` to `.env` and set `VITE_PROXY_TARGET`.

### Running it without `npm run dev` (like a real site)
```
npm run build
```
Copy everything inside the new `dist` folder into `C:\xampp\htdocs\wahiba-help-academy\` (next to `api`), then open
**http://localhost/wahiba-help-academy/** — no Node needed afterwards.

## 3. How registration and login work
- **Only the Admin registers people**: *Students*, *Parents*, *Teachers* pages → “+ Register …”. (Extra admins: *Users & Access*.)
- On saving, the system generates a **login code** (`STU-2026-0013`, `TCH-…`, `PAR-…`, `ADM-…`), an **e-mail**
  (yours if you typed one, otherwise `<code>@wahiba-academy.dz`) and a **temporary password**, and shows them once on a card
  with **Copy** and **Print slip** buttons. Give these to the person.
- They sign in with the **login code or the e-mail** + the temporary password, and must choose their own password immediately.
- The **role is read from the database**, so each person only sees their own menu: Admin (everything), Teacher (own classes),
  Parent (only linked children), Student (own records).
- Lost password: Admin → *Users & Access* (or the person’s row) → **Reset password** → new temporary password card.
- Students are linked to parents when registering, or later on the *Parents* page (a parent can have several children).

## 4. Test accounts (from `02_test_data.sql`)
| Role | Login code | Password |
|---|---|---|
| Admin | `ADM-2026-0001` (or director@wahiba-academy.dz) | `Admin@12345` |
| Teacher | `TCH-2026-0001` … `0007` | `Teacher@123` |
| Parent | `PAR-2026-0001` … `0010` | `Parent@123` |
| Student | `STU-2026-0001` … `0012` | `Student@123` |

Useful cases: `PAR-2026-0001` has **two children** (child selector). `STU-2026-0012` has no class/parent yet.
`4AM-A`, `3AM-A`, `1AM-A` have full Sunday–Thursday timetables. Today’s attendance is empty so you can test roll call.
**Delete these accounts / change their passwords before real use.**

## 5. Timetables
Every timetable is a real table (time periods × days) read from `timetables`:
Admin → *Timetable* (pick a class, add/remove lessons, export CSV, print) · Admin → *Students* → **Timetable** button (any student) ·
Teacher → own weekly schedule · Student/Parent → *Timetable*.
Adding a lesson is refused if it double-books the class, the teacher or the room.
Order of work for a new class: *Academics* (class, subjects) → *Teachers → Teaching assignments* → *Timetable*.

## 6. What changed from the previous project
- The API (`api/`) was rewritten for **your** schema; the old zip backend and its SQL are not used.
- All in-memory demo data (`constants.js`, contexts) was removed; every page now reads/writes through the API.
- **Removed because your database has no tables for them:** Finance/fees/expenses, Admin-staff list, subject coefficients,
  attendance policy settings, audit log/active-sessions, “Settings” page, fake dashboard numbers.
  (They can come back if you add tables for them.)
- **Added:** registration with generated codes, forced first-login password change, reset password, parent↔child linking,
  teaching assignments, conflict-checked timetable, roll call with parent absence notifications, exams + grades,
  homework + student submissions + grading, announcements to groups/classes with notification bell, events, reports.
- Page content is in English; the menu and login texts have French/Arabic translations.

## 7. Troubleshooting
| Problem | Fix |
|---|---|
| “Cannot reach the server” | Apache/MySQL not started in XAMPP, or folder name differs (see `.env.example`). |
| API shows “API not configured” | You didn’t copy `config.example.php` to `config.php`. |
| “Database error…” | Wrong DB password in `config.php`, or the two SQL files were not imported (in that order). |
| API URLs give 404 | Enable `mod_rewrite` (default in XAMPP) and `AllowOverride All` for htdocs. |
| Login says incorrect | Use the code exactly (e.g. `STU-2026-0001`) and the password for the role (section 4). |

## 8. Before going live
Use HTTPS, create a dedicated MySQL user limited to this database (don’t use `root`), keep `api/config.php` private,
remove test accounts, and back up the database regularly.
