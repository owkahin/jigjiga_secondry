# EduManage

Mobile-first education management platform matching the EduManage UI design — built with **Next.js**, **TypeScript**, **Tailwind CSS**, and **Prisma** (SQLite). Fully responsive on **phone**, **tablet**, and **laptop**.

## Features

### Student portal
- **Home** — Greeting, attendance %, GPA, next class, announcements, assignments
- **Attendance** — Circular progress, monthly calendar, weekly check-in log
- **Grades** — Semester GPA, subject progress bars, letter grades
- **Schedule** — Week picker, daily timeline with rooms & teachers
- **Fees** — Outstanding balance, payment summary, transaction history
- **Inbox** — Messages from faculty (tap to mark read)
- **Profile** — Personal info, emergency contact, enrolled subjects
- **More** — Announcements, assignments, classes, settings, help

### Teacher / Admin
- **Mark attendance** — Per-class present/absent/late/excused (saved to DB)
- **Grade entry** — Scores per assessment, updates enrollments
- **Student directory** & **performance reports**
- **Compose messages** to students · **Post announcements** (admin)
- **Faculty directory** (admin) · **Calendar export** (.ics) on reports
- **Admin panel** — add teachers, grades, attendance, and schedule

## Quick start

```bash
cd school-ms-app
npm install
npm run db:push
npm run db:seed
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

## Demo accounts

| Role    | Email               | Password    |
|---------|---------------------|-------------|
| Student | emma@student.edu    | student123  |
| Teacher | teacher@school.edu  | teacher123  |
| Admin   | admin@school.edu    | admin123    |

The student account is **Alex Johnson** with full demo data (attendance history, fees, messages, etc.).

## Responsive layout

| Device | Breakpoint | Navigation | Layout |
|--------|------------|------------|--------|
| **Mobile** | &lt; 768px | Bottom tab bar | Single column, full-bleed headers |
| **Tablet** | 768px – 1023px | Side icon rail | Wider content, 2-column grids |
| **Laptop** | 1024px+ | Full sidebar with labels | Max-width content, multi-column lists |

## Tech

- Next.js 16 App Router · React 19 · Tailwind 4
- Prisma 5 + SQLite
- Server Actions for attendance & grades
- JWT session auth · Role-based navigation
