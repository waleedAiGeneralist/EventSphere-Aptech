# EventSphere-Aptech

Expo and trade show management for organizers, exhibitors, and attendees.

Tagline: Every booth. Every visitor. One sphere.

## Run locally

Backend (Express, port 5000):

```bash
cd backend
cp .env.example .env
# fill MONGO_URI, JWT_SECRET, and optional EMAIL_USER / EMAIL_PASS
npm install
npm start
```

Frontend (Vite, port 5173). Dev requests to `/api` are proxied to `http://localhost:5000`:

```bash
cd frontend
npm install
npm run dev
```

Production frontend build:

```bash
cd frontend
npm run build
```

The public pages read `/api/expos`, `/api/exhibitors`, `/api/sessions`, and `/api/booths` when those routes respond with JSON. Otherwise they use the fixtures in `frontend/src/data/`. Contact and exhibitor messages POST to `/api/feedback`.

## What's in this repo

- `frontend/` — public site (Home, About, Contact, Expos, Schedule, Exhibitors) plus Login, Register, password reset, and role dashboards (`/admin`, `/attendee`, `/exhibutor`).
- `backend/` — MERN API for auth, expos, exhibitor profiles, booths, messages, and feedback.
- `db-export/` — sample MongoDB collections.
- `README-Exhibitor.md` — exhibitor module notes and API routes.

Do not commit `node_modules`, `dist`, or `backend/.env`. Use `backend/.env.example` as the template.
