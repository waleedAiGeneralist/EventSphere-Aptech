# EventSphere-Aptech

Expo and trade show management for organizers, exhibitors, and attendees.

Tagline: Every booth. Every visitor. One sphere.

## Public site

```bash
cd frontend
npm install
npm run dev
```

Production build:

```bash
cd frontend
npm run build
```

The public pages read `/api/expos`, `/api/exhibitors`, `/api/sessions`, and `/api/booths` when those routes respond with JSON. Otherwise they use the fixtures in `frontend/src/data/`. Contact and exhibitor messages POST to `/api/feedback`.
