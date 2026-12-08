# CodeArena — Competitive Programming Contest Platform

A full-stack coding contest platform for colleges. Replaces Google Forms, WhatsApp, and spreadsheets with one organized web application.

🌐 **Live Demo:** https://code-arena-eight-lime.vercel.app/

---

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 18, TypeScript, Vite 6, Tailwind CSS v3 |
| Backend | Node.js, Express.js, TypeScript, tsx |
| Database | PostgreSQL via Prisma ORM (Neon serverless) |
| Auth | JWT + bcryptjs |
| File Storage | Cloudinary |
| Email | Nodemailer (SMTP) |
| AI Hints | Google Gemini 1.5 Flash (free tier) |
| Deploy | Vercel (frontend) + Render (backend) + Neon (DB) |

---

## Quick Start

### Step 1 — Get a free PostgreSQL database

1. Go to **[neon.tech](https://neon.tech)** → Sign up → Create project
2. Copy the connection string (looks like `postgresql://user:pass@host/db?sslmode=require`)

### Step 2 — Configure environment

Open `server/.env` and set:

```env
DATABASE_URL="postgresql://YOUR_CONNECTION_STRING"
PORT=5000
NODE_ENV=development
FRONTEND_URL=http://localhost:5173
JWT_SECRET=any_long_random_string_here
JWT_EXPIRES_IN=7d
JWT_REFRESH_SECRET=another_long_random_string
# Optional — for AI hints (free at aistudio.google.com)
GEMINI_API_KEY=AIzaSy...
# Optional — for file uploads (free at cloudinary.com)
CLOUDINARY_CLOUD_NAME=
CLOUDINARY_API_KEY=
CLOUDINARY_API_SECRET=
# Optional — for password reset emails
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=
SMTP_PASS=
```

### Step 3 — Set up database (one time only)

```powershell
cd server
npm install
npm run db:push    # Create all tables
npm run db:seed    # Add demo accounts + sample data
```

### Step 4 — Run the application

**Window 1 — Backend:**
```powershell
cd server
npm run dev
# → API running on http://localhost:5000
```

**Window 2 — Frontend:**
```powershell
cd client
npx vite
# → App running on http://localhost:5173
```

Open **http://localhost:5173** in your browser.

---

## Demo Accounts

| Role | Email | Password |
|---|---|---|
| Student | student@codearena.dev | Student@1234 |
| Organizer | organizer@codearena.dev | Organizer@1234 |
| Admin | admin@codearena.dev | Admin@1234 |

Click the demo buttons on the login page — no typing needed.

---

## Features

### For Students
- Register and participate in contests
- Solve problems with 4-level AI hint system (Gemini)
- Real-time leaderboard with live rank tracking
- Download PDF certificates
- Activity heatmap, badge system, contest history
- Settings: profile, appearance, notifications, security

### For Organizers
- Create public or private (password-protected) contests
- Build problem bank with examples and test cases
- Manage participants, post announcements
- Declare results and generate certificates
- Registration analytics and submission insights

### For Admins
- Approve or reject contests
- Manage users (block/unblock/delete/change role)
- Handle reports
- Platform analytics with charts

---

## Project Structure

```
CodeArena/
├── client/                    # Vite + React + TypeScript
│   ├── src/
│   │   ├── pages/             # 34 pages across all roles
│   │   ├── components/        # 34 reusable components
│   │   ├── layouts/           # 4 layout wrappers
│   │   ├── context/           # AuthContext, ThemeContext
│   │   ├── hooks/             # 8 custom hooks
│   │   ├── services/          # 11 API service files
│   │   ├── types/             # TypeScript interfaces
│   │   └── utils/             # helpers, pdfExport
│   ├── vite.config.js
│   └── tailwind.config.js
│
├── server/                    # Express + Prisma + TypeScript
│   ├── src/
│   │   ├── controllers/       # 11 controllers
│   │   ├── routes/            # 11 route modules (60+ endpoints)
│   │   ├── middleware/        # auth, errorHandler
│   │   ├── config/            # env, prisma, cloudinary, mailer
│   │   └── utils/             # apiResponse, jwt, upload, params
│   └── prisma/
│       ├── schema.prisma      # 10 models
│       └── seed.ts            # Demo data
│
├── render.yaml                # Render deployment config
└── README.md
```

---

## API Endpoints

| Module | Base Path |
|---|---|
| Auth | `POST /api/auth/...` |
| Profile | `GET/PUT /api/profile/...` |
| Contests | `/api/contests/...` |
| Problems | `/api/problems/...` |
| Submissions | `/api/submissions/...` |
| Leaderboard | `/api/leaderboard/:contestId` |
| Announcements | `/api/announcements/...` |
| Notifications | `/api/notifications/...` |
| Certificates | `/api/certificates/...` |
| Admin | `/api/admin/...` |
| AI Hints | `POST /api/ai/hint` |

---

## Deployment

### Frontend → Vercel
1. Push to GitHub
2. Import on [vercel.com](https://vercel.com) → set root to `client`
3. Add env var: `VITE_API_URL=https://your-render-app.onrender.com/api`

### Backend → Render
1. Connect GitHub repo on [render.com](https://render.com)
2. `render.yaml` configures it automatically
3. Add all env vars from `server/.env`

### Database → Neon
Free tier at [neon.tech](https://neon.tech). Connection string goes in `DATABASE_URL`.

---

## Notes

- **Code judging is simulated** — submissions get random scores. A real judge (Judge0, Docker isolate) would be the production next step.
- **AI hints require** `GEMINI_API_KEY` — free at [aistudio.google.com](https://aistudio.google.com). Gracefully disabled without it.
- **File uploads require** Cloudinary credentials. The app works without them (no avatar/banner uploads).
- **Email requires** SMTP credentials. Password reset still works in the UI but won't send emails.
