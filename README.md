<div align="center">

<img src="public/logo.png" alt="Wahiba Help Academy logo" width="130" />

# Wahiba Help Academy

### School management system prototype for Algerian schools

A React web application for managing CEM (1AM–4AM) and Lycée (1AS–3AS) school workflows, including students, staff, attendance, course timetables, tuition and school expenses, announcements, and parent/student access.

![Status](https://img.shields.io/badge/status-frontend%20prototype-blue)
![React](https://img.shields.io/badge/React-18-61DAFB?logo=react&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-6-646CFF?logo=vite)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-3-06B6D4?logo=tailwindcss)
![Languages](https://img.shields.io/badge/UI-English%20%7C%20French%20%7C%20Arabic-green)
![Backend](https://img.shields.io/badge/backend-none%20(yet)-lightgrey)

</div>

---

## Overview

**Wahiba Help Academy** is a frontend prototype of a school management system for Algerian CEM and Lycée schools. It brings common administrative workflows into one interface: student records, staff and class management, attendance, course timetables, school fees, expenses, announcements, and summary reports.

> **Prototype status:** The application runs entirely in the browser. Its sample data and changes are held in React state and reset when the page is refreshed. There is no backend, database, persistent storage, or real authentication yet. Actions such as sending notifications and switching roles are demonstrations only.

## Features

| Module | Current capabilities |
|---|---|
| **Sign in** | Sign-in, password reset, and password change screens for the frontend prototype. These screens do not authenticate against a server. |
| **Dashboard** | School summary cards, attendance and finance visualizations, notifications, and recent activity based on the app's current sample data. |
| **Students** | Student directory, search and filters, registration, profile editing, class/group assignment, archive status, and CSV or text-file import. Restricted health notes are shown to Director, Admin, and School Secretary roles. |
| **Teachers & Staff** | Teacher and staff records, subjects and class assignments, weekly teaching hours, attendance status, and teacher timetable views. |
| **Academic Structure** | Classes and groups, subjects and coefficients, and configurable attendance rules. |
| **Attendance** | Mark students present or absent for a roll call, add an absence justification, review attendance rates in student records, and configure attendance policies. Current roll-call data is a prototype sample, not a persistent attendance history. |
| **Timetable** | Weekly course schedules from Sunday to Thursday, lesson-slot assignment, teacher/room/class conflict checks, CSV export, and a simulated update notification. This module manages lessons and their schedules. |
| **Finance** | Tuition rates, student invoices, installments and payments, unpaid balances, school expenses, receipts, and a revenue view. Amounts are displayed in DZD. |
| **Parent & Student Portal** | A sample child view with attendance, timetable, tuition invoices, announcements, and demonstration academic marks; a parent can switch between sample children and update permitted contact information. |
| **Communication** | Create and display announcements and notifications for selected audiences. No email or SMS service is connected. |
| **Reports & Statistics** | Director-focused enrollment by level, attendance summaries, invoice collection and outstanding balances, teacher workload, and follow-up items calculated from the current app data. The page identifies when a metric uses only the available sample records. |
| **Users & Access** | Sample user accounts, role switching, module-permission settings, active-session examples, and an audit log. Role controls are simulated in the frontend. |
| **Settings** | School profile, application language, appearance preferences, system preferences, JSON backup download, and backup restore. |

The interface offers English, French, and Arabic language choices. Translation coverage is partial; some module content remains in English.

## User Roles

The prototype includes eight roles and a configurable module access matrix:

`Director` · `Admin` · `Teacher` · `Accountant` · `School Secretary` · `IT Admin` · `Parent` · `Student`

The role switcher is for previewing views. It is not a security boundary without server-side authentication and authorization.

## Tech Stack

| Technology | Usage |
|---|---|
| **React 18** | User interface |
| **Vite 6** | Development server and production build |
| **Tailwind CSS 3** | Styling |
| **React Context** | Shared state grouped into core, student, academic, finance, and portal providers |
| **GSAP** | Interface animations |
| **Lucide React** | Icons |
| **Plus Jakarta Sans** | Main typeface |

There is no backend, database, API, or server-side authentication configured in this repository.

## Architecture

```mermaid
flowchart LR
    U[Browser] --> I[index.html]
    I --> M[src/main.jsx]
    M --> P[AppProvider]
    P --> C[Core, Students, Academics, Finance, Portal contexts]
    C --> API[src/utils/api.js & supabase.js]
    API --> SB[Supabase Auth & Edge Function api]
    SB --> DB[(PostgreSQL)]
    C --> A[src/App.jsx]
    A --> S[Sidebar and Header]
    A --> V[Active page in src/pages]
```

- `src/main.jsx` mounts the application inside `AppProvider`.
- `src/context/` contains domain-specific providers (`Core`, `Students`, `Academics`, `Finance`, `Portal`). `AppContext.jsx` combines their hooks into `useApp()` for page components.
- `src/utils/supabase.js` and `src/utils/api.js` connect the frontend to Supabase Auth and the `api` Edge Function (`supabase/functions/api/`).
- `src/App.jsx` handles sign-in state and selects the active page.
- `supabase/migrations/` and `supabase/seed*.sql` define the PostgreSQL schema and initial data.

## Project Structure

```text
School_Management_System/
├── .env.example
├── index.html
├── package.json
├── package-lock.json
├── vite.config.js
├── tailwind.config.js
├── postcss.config.js
├── scripts/
├── supabase/
│   ├── config.toml
│   ├── functions/api/
│   ├── migrations/
│   └── seed*.sql
├── public/
│   ├── logo.png
│   └── showcase-bg.jpg
└── src/
    ├── main.jsx
    ├── App.jsx
    ├── components/
    ├── context/
    ├── data/
    ├── pages/
    └── utils/
```

## Getting Started

### Prerequisites

- Node.js compatible with Vite 6
- npm

### Install and run

```bash
git clone https://github.com/chiraz-kaddour/School_Management_System.git
cd School_Management_System
npm install
npm run dev
```

Open the local URL printed by Vite, usually `http://localhost:5173`.

### Available scripts

| Command | Description |
|---|---|
| `npm run dev` | Start the Vite development server with hot reload. |
| `npm run build` | Create a production build in `dist/`. |
| `npm run preview` | Serve the production build locally. |

## Known Limitations

- Data is held in browser memory and is lost on refresh unless exported as a backup.
- Sign-in, role selection, permissions, and account actions are frontend demonstrations, not security controls.
- Notifications are stored in app state; no email or SMS provider is connected.
- Some dashboard and portal content is illustrative sample data. Reports use available class, student, attendance, teacher, invoice, and expense data, and their coverage depends on the records entered.
- Language support is incomplete across module screens.

## Roadmap

Potential steps toward production use:

- [x] Add a backend API and server-side authentication and authorization.
- [x] Add a database and persistent audit history.
- [ ] Connect notification delivery to approved email or SMS services.
- [ ] Add automated tests and continuous integration.
- [x] Complete Arabic right-to-left layout and translation coverage.

## Contributing

1. Create a feature branch: `git checkout -b feature/my-feature`.
2. Make and commit focused changes: `git commit -m "feat: describe the change"`.
3. Push the branch and open a pull request with a summary.

Keep `node_modules/` and local environment files out of the repository.

---

<div align="center">

Made for Algerian schools · **Wahiba Help Academy**

</div>
