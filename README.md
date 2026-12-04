<div align="center">

<img src="public/logo.png" alt="Wahiba Help Academy logo" width="130" />

# EduSight SMS

### Student Management System for Algerian schools

A modern, multilingual school management web application covering **CEM (1AM–4AM)** and **Lycée (1AS–3AS)** — students, teachers, attendance, timetable, grades structure, finance in **DZD**, and parent/student portals.

![Status](https://img.shields.io/badge/status-frontend%20prototype-blue)
![React](https://img.shields.io/badge/React-18-61DAFB?logo=react&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-6-646CFF?logo=vite&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-3-06B6D4?logo=tailwindcss&logoColor=white)
![Languages](https://img.shields.io/badge/UI-EN%20%7C%20FR%20%7C%20AR-green)
![Backend](https://img.shields.io/badge/backend-none%20(yet)-lightgrey)

</div>

---

## Table of Contents

- [Overview](#overview)
- [Key Features](#key-features)
- [User Roles](#user-roles)
- [Tech Stack](#tech-stack)
- [Architecture](#architecture)
- [Project Structure](#project-structure)
- [Data Models](#data-models)
- [API & Environment Variables](#api--environment-variables)
- [Getting Started](#getting-started)
- [Available Scripts](#available-scripts)
- [Known Limitations](#known-limitations)
- [Roadmap](#roadmap)
- [Contributing](#contributing)

---

## Overview

**EduSight SMS** (*Wahiba Help Academy*) is a web-based **Student Management System** designed for Algerian educational institutions. It centralizes the daily work of a school in one clean interface: enrolling students, taking attendance, managing teachers and timetables, tracking tuition and expenses, and keeping parents informed.

> **Current status:** the application runs as a **standalone frontend prototype**. All logic and data live on the client side, managed with `React.useState`. There is **no backend server and no persistent database** yet — refreshing the page resets the data to its initial state.

---

## Key Features

| Module | What it does |
|---|---|
| **Authentication** (`AuthScreen`) | Sign in, password reset and password change screens. |
| **Dashboard** | Absence tracking (sample rate 4.6 %, weekly Sun–Thu chart), key indicators (students, teachers & staff, active classes), payments and expenses in DZD, recent audit log and announcements. |
| **Students** | Registration with a unique ID (`STU-26-XXXX`), search and filters (class, academic year, status), edit, class/group transfer, archiving, CSV/Excel import, and **restricted-access health information** (Director, Admin, School Secretary only). |
| **Teachers & Staff** | Teacher and administrative staff management, subject/class assignment, timetable view, contracts and qualifications, daily attendance tracking, teaching-hours calculation. |
| **Academic Structure** | Terms and exam periods, classes and groups (Group 1, Group 2), subjects with coefficients, academic rules. |
| **Attendance** | Roll call per class and per session/subject (Present / Absent), absence justifications, history, rate calculation, attendance policy configuration. |
| **Timetable** | Weekly view (Sunday–Thursday), add/edit slots with **automatic conflict detection** (teacher, room, class), CSV export, notification of affected users. |
| **Finance** | Tuition fees in DZD, per-student invoicing, payments and installments, unpaid/overdue tracking, refunds, school expenses, payment receipts, revenue report. |
| **Parent & Student Portal** | Multi-child selector for parents, read-only academic results, attendance history, timetable, DZD invoices, announcements, update of authorized contact details. |
| **Communication** | General announcements, absence alerts, payment reminders, event notices, sent history, notification-type configuration. |
| **Reports & Statistics** | Enrollment by class, teacher workload, attendance/absence statistics, financial analysis. |
| **Users & Access** | Account creation, activation/deactivation, per-role permission matrix, active sessions, audit log. |
| **System Settings** | School identity, language (**English, Français, العربية**), subject coefficients, full **JSON backup & restore**, review of changes. |

---

## User Roles

The app supports eight roles with **configurable per-module access control**, and a **live role switcher** in the header to preview each role's view:

`Director` · `Admin` · `Teacher` · `Accountant` · `School Secretary` · `IT Admin` · `Parent` · `Student`

---

## Tech Stack

### Frontend

| Technology | Usage |
|---|---|
| **React 18** | UI library, bundled by Vite |
| **Vite 6** | Dev server with hot reload, production bundling, JSX compilation |
| **Tailwind CSS 3** | Utility-first styling, compiled through PostCSS (`tailwind.config.js`) |
| **React Context** | Shared application state (`src/context/AppContext.jsx`) |
| **Plus Jakarta Sans** | Typography (Google Fonts) |

### Declared in `package.json`

| Package | Version |
|---|---|
| `react` / `react-dom` | ^18.3.1 |
| `lucide-react` | ^0.460.0 *(installed, not used yet)* |

### Build tooling (devDependencies)

| Package | Version |
|---|---|
| `vite` | ^6.0.0 |
| `@vitejs/plugin-react` | ^4.3.4 |
| `tailwindcss` | ^3.4.15 |
| `postcss` | ^8.4.49 |
| `autoprefixer` | ^10.4.20 |

**Backend / database / server-side auth:** none (in-memory state only).

---

## Architecture

```mermaid
flowchart LR
    U([User's browser]) --> H[index.html]
    H --> MJ[src/main.jsx]
    MJ --> P[AppProvider<br/>src/context/AppContext.jsx]
    P --> A[App.jsx<br/>auth gate + layout]
    A --> L[Sidebar · Header · Toast<br/>src/components]
    A --> PG[Active page<br/>src/pages/*.jsx]
    D[(src/data/constants.js<br/>seed data)] --> P
    PG -- useApp() --> P
```

- **`AppProvider`** owns all application state (`useState`) and the shared actions
  (`logAction`, `notifyToast`, `switchRole`, CSV import/export, backup/restore, derived totals).
- **Pages** are plain components; each one reads only what it needs with `const { ... } = useApp()`.
- **`App.jsx`** shows the sign-in screen when signed out, otherwise renders the layout and the page
  selected in the sidebar (`PAGES[activePage]`).
- **Adding a module:** create `src/pages/MyModule.jsx`, register it in `PAGES` in `App.jsx`, and add its
  entry to `NAV_ITEMS` / `DEFAULT_MODULE_PERMISSIONS` in `src/data/constants.js`.

---

## Project Structure

```text
edusight-sms/
├── index.html              # Vite entry (mounts #root, loads src/main.jsx)
├── package.json            # npm manifest, Vite scripts (dev, build, preview)
├── vite.config.js          # Vite + React plugin
├── tailwind.config.js      # Theme: brand colours, ink colours, card/pill shadows, font
├── postcss.config.js       # Tailwind + Autoprefixer
├── public/
│   └── logo.png            # Wahiba Help Academy logo
└── src/
    ├── main.jsx            # React root: <AppProvider><App /></AppProvider>
    ├── App.jsx             # Auth gate, layout, page routing by activePage
    ├── index.css           # Tailwind directives + global gradients
    ├── context/
    │   └── AppContext.jsx  # All state + shared actions, exposed through useApp()
    ├── data/
    │   └── constants.js    # Roles, nav items, permissions, seed data
    ├── utils/
    │   └── format.js       # formatDZD
    ├── components/         # BrandMark, Badge, Sidebar, Header, Toast
    └── pages/              # AuthScreen, Dashboard, Users, Students, Teachers, Academics,
                            # Attendance, Timetable, Finance, Portal, Communication,
                            # Reports, Settings
```

> `node_modules/` exists locally and **must be excluded from the repository** via `.gitignore`.

---

## Data Models

There is no SQL/NoSQL database. Data is stored as arrays of JavaScript objects in `useState`:

| Collection | Fields |
|---|---|
| `users` | `id, name, email, role, phone, active, lastActive` |
| `sessions` | `id, user, device, ip, started, current` |
| `auditLog` | `id, actor, action, module, time` |
| `students` | `id, name, class, group, academicYear, track, phone, address, attendance, status, health` |
| `teachers` | `id, name, email, subject, classes[], hoursPerWeek, contract, qualification, status, attendance` |
| `staff` | `id, name, role, contract, qualification, attendance` |
| `subjects` | `id, name, coeff, level` |
| `classesList` | `id, name, level, groups[], studentsCount` |
| `timetable` | `id, day, time, class, subject, teacher, room` |
| `invoices` | `id, studentId, student, class, amount, paidAmount, installments, date, status` |
| `expenses` | `id, title, category, amount, date` |
| `notifications` | `id, type, audience, title, body, time` |

---

## API & Environment Variables

- **API routes / endpoints:** none. All CRUD operations are simulated in memory in the browser.
- **Environment variables:** none are used or required. No `.env` file is needed to run the project.

---

## Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) (a recent LTS version, compatible with Vite 6)
- npm (bundled with Node.js)

### Installation

```bash
# 1. Clone the repository
git clone <your-repository-url>
cd edusight-sms

# 2. Install dependencies
npm install

# 3. Start the development server
npm run dev
```

Then open the local URL printed in the terminal (Vite default: `http://localhost:5173`).

> Opening `index.html` directly (double-click) no longer works — the app must be served by Vite
> (`npm run dev`) or built (`npm run build`, output in `dist/`).

---

## Available Scripts

| Command | Description |
|---|---|
| `npm run dev` | Starts the Vite development server with hot reload |
| `npm run build` | Builds the app for production |
| `npm run preview` | Serves the production build locally for a final check |

---

## Known Limitations

- **No persistence:** data is held in memory; a page refresh resets it.
- **No real authentication:** the sign-in screens and role switcher are front-end simulations.
- **Unused dependency:** `lucide-react` is installed but not imported yet.

---

## Roadmap

Suggested next steps to move from prototype to production:

- [x] Split `index.html` into a proper Vite + React component structure (`src/components`, `src/pages`)
- [x] Replace CDN runtime with bundled dependencies (React, Tailwind via PostCSS)
- [ ] Split `AppContext` into per-module contexts/hooks as modules grow
- [ ] Add a REST API backend (Node.js + Express) with real authentication and role-based authorization
- [ ] Add a relational database (e.g. MySQL) based on the data models above
- [ ] Persist data and audit logs server-side
- [ ] Add automated tests and a CI pipeline
- [ ] Complete Arabic RTL layout support

---

## Contributing

1. Fork the repository and create a feature branch: `git checkout -b feature/my-feature`
2. Commit your changes with clear messages: `git commit -m "feat: add my feature"`
3. Push the branch: `git push origin feature/my-feature`
4. Open a Pull Request describing what changed and why.

Make sure `node_modules/` is never committed.

---

<div align="center">

Made for Algerian schools · **EduSight SMS** — Wahiba Help Academy

</div>
