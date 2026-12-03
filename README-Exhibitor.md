# EventSphere Management — Exhibitor Module (eProject)

This submission completes the **Exhibitor Portal** module of the **MERN EventSphere Management** eProject, built on top of the existing authentication, routing, and MongoDB setup while preserving all existing routes and team components.

## Features Implemented (Per Spec)

1. **Exhibitor Registration & Company Profile Management**
   - Create and update company profile (`companyName`, `industry`, `tagline`, `description`, `website`, `address`, social links).
   - Upload a company logo (image file or URL) with live preview.
   - Manage primary contact details (`contactPerson`, `contactEmail`, `contactPhone`).
   - Build a Products & Services catalog and attach/upload required registration documents (Business License, Tax Certificate, Product Brochure, Authorized ID).

2. **Expo Discovery, Registration & Application Status**
   - Browse, search, and filter upcoming/ongoing expos with dates, venue, required documents, event schedule preview, and live booth availability counts.
   - Submit expo registration applications with company details, products/services, supporting documents, preferred booth type, and optional preferred booth selection.
   - Track application status (`pending`, `approved`, `rejected`), view organizer remarks, and withdraw pending applications.

3. **Interactive Floor Plan, Booth Selection & Booth Management**
   - Visual 2D exhibition hall floor plan grid color-coded by status (`available`, `yours`, `neighbor occupied`, `maintenance`) with zone, type, and status filters.
   - Inspect booth specs (size, type, zone, rate, amenities) and reserve or swap booths on approved expos.
   - Manage your reserved/occupied booth details: toggle status (`reserved` / `occupied`), manage showcased products/services, assign booth staff (name, role, email, shift), save setup notes, or release a booth.

4. **Communication & Neighboring Exhibitor Collaboration**
   - Direct messaging with **Event Organizers / Admins** for inquiries and support.
   - View **Neighboring Exhibitors** on the floor plan (with adjacent-booth indicators and contact info exchange) and message them directly for collaboration.
   - Inbox/Sent filtering, unread badge counter, mark-as-read, 1-click reply, and 15-second live polling refresh.

5. **Feedback & Support**
   - Submit categorized feedback, bug reports, or support tickets with ratings and track ticket status.

---

## Files Added / Changed

### Backend (`/backend`)
- **Fixed / Updated:**
  - `models/User.js` — Fixed stray `-` syntax error; kept `'exhibutor'` role compatibility.
  - `Config/connectDB.js` — Added `MONGO_URI` env fallback (`mongodb://localhost:27017/eventsphere`).
  - `middleware/authMiddleware.js` — Added `isExhibitor` role middleware.
  - `server.js` — Increased JSON payload limit (`10mb`), wired `/api/expos`, `/api/exhibutor` (and `/api/exhibitor` alias), `/api/messages`, `/api/feedback`, and automatic idempotent demo seeding (`seedDatabase`).
- **New Models:**
  - `models/ExhibitorProfile.js`
  - `models/Expo.js`
  - `models/Booth.js`
  - `models/ExhibitorApplication.js`
  - `models/Message.js`
  - `models/Feedback.js`
- **New Controllers:**
  - `controllers/expoController.js`
  - `controllers/exhibitorController.js`
  - `controllers/messageController.js`
  - `controllers/feedbackController.js`
- **New Routes:**
  - `routes/expoRoute.js`
  - `routes/exhibitorRoute.js`
  - `routes/messageRoute.js`
  - `routes/feedbackRoute.js`
- **New Utilities:**
  - `utils/seedDatabase.js` — Auto-seeds 3 sample Expos (36 booths), neighboring exhibitors, Waleed's sample profile/applications/booth, and initial messages if `expos` collection is empty.

### Frontend (`/frontend`)
- **New / Updated:**
  - `src/pages/exhibutor/ExhibutorDashboard.jsx` — Full 6-tab Exhibitor Portal (`Overview`, `Company Profile`, `Expos & Applications`, `Floor Plan & Booths`, `Messages & Neighbors`, `Feedback & Support`).
  - `src/pages/exhibutor/ExhibutorDashboard.css` — Scoped responsive portal styling.
  - `src/pages/exhibutor/api.js` — Authenticated Axios client.
  - `src/pages/exhibutor/components/OverviewTab.jsx`
  - `src/pages/exhibutor/components/ProfileTab.jsx`
  - `src/pages/exhibutor/components/ExposTab.jsx`
  - `src/pages/exhibutor/components/FloorPlanTab.jsx`
  - `src/pages/exhibutor/components/MessagesTab.jsx`
  - `src/pages/exhibutor/components/FeedbackTab.jsx`

### Database Exports (`/db-export`)
- `eventsphere.users.json`
- `eventsphere.expos.json`
- `eventsphere.booths.json`
- `eventsphere.exhibitorprofiles.json`
- `eventsphere.exhibitorapplications.json`
- `eventsphere.messages.json`

---

## API Endpoints Summary

- **Auth (`/api/auth`):** `POST /register`, `POST /login`, `POST /forgot-password`, `POST /reset-password/:token`, Admin `/users` CRUD
- **Expos (`/api/expos`):**
  - `GET /` — List expos with booth availability stats (authenticated)
  - `GET /:id` — Expo details + floor plan + booths (authenticated)
  - `POST /`, `PUT /:id`, `DELETE /:id`, `POST /:id/booths` — Admin expo & booth management
- **Exhibitor (`/api/exhibutor`):**
  - `GET /profile`, `PUT /profile` — Get/save exhibitor company profile
  - `POST /applications`, `GET /applications`, `DELETE /applications/:id` — Apply, list, withdraw
  - `GET /booths`, `POST /booths/:boothId/reserve`, `POST /booths/:boothId/release`, `PUT /booths/:boothId/details` — Booth reservation & showcase/staff management
  - `GET /neighbors` — Neighboring exhibitors in same expo(s)
  - `GET /admin/applications`, `PUT /admin/applications/:id/status` — Admin application review
- **Messages (`/api/messages`):** `GET /contacts`, `GET /`, `POST /`, `PUT /:id/read`
- **Feedback (`/api/feedback`):** `GET /`, `POST /`

---

## How to Run

1. **Prerequisites:** Node.js (v18+) and MongoDB running locally on `mongodb://localhost:27017/eventsphere` (or set `MONGO_URI` in `backend/.env`).
2. **Backend:**
   ```bash
   cd backend
   npm install
   npm start
   ```
   *(Runs on `http://localhost:5000`. If the `expos` collection is empty, sample expos, booths, profiles, and messages are automatically seeded on startup.)*
3. **Frontend:**
   ```bash
   cd frontend
   npm install
   npm run dev
   ```
   *(Runs on `http://localhost:5173`.)*
4. **Demo Credentials:**
   - **Fresh Database (auto-seeded on first start):**
     - Exhibitor: `waleed@gmail.com` / `password123` (or `techvision@eventsphere.com` / `Exhibitor@123`)
     - Admin/Organizer: `anzal@gmail.com` / `password123`
   - **If importing `db-export/*.json`:** Use your original `waleed@gmail.com` password, or log in as a seeded neighbor exhibitor (`techvision@eventsphere.com` / `Exhibitor@123`).
