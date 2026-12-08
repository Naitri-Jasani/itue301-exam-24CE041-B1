# MediSlot Clinic Appointment Booking System

**Course:** ITUE301: Advanced Web Development Frameworks — Open-Book Practical Examination (Set B)  
**Student:** Naitri Jasani (`24CE041`, Batch `B1`)  
**Tech Stack:** React (Vite) + Express.js + MongoDB (Mongoose) + JWT + bcrypt + node-cache + Node.js `EventEmitter`

---

## 1. Project Structure

```text
├── .env.example
├── .gitignore
├── README.md
├── backend/
│   ├── app.js
│   ├── server.js
│   ├── seed.js
│   ├── config/db.js
│   ├── controllers/
│   ├── events/appointmentEvents.js
│   ├── listeners/reminderListener.js
│   ├── middleware/
│   │   ├── authGuard.js
│   │   ├── authorize.js
│   │   ├── errorHandler.js
│   │   ├── notFound.js
│   │   ├── requestLogger.js
│   │   └── validateAppointment.js
│   ├── models/
│   │   ├── Appointment.js
│   │   ├── Doctor.js
│   │   └── User.js
│   ├── routes/
│   └── utils/cache.js
└── frontend/
    ├── index.html
    ├── vite.config.js
    └── src/
        ├── App.jsx
        ├── main.jsx
        ├── context/AuthContext.jsx
        ├── components/
        │   ├── AppointmentCard.jsx
        │   ├── NavBar.jsx
        │   └── ProtectedRoute.jsx
        └── pages/
            ├── BookAppointmentPage.jsx
            ├── DoctorPanel.jsx
            ├── LoginPage.jsx
            └── MyAppointmentsPage.jsx
```

---

## 2. MongoDB Setup & Run Instructions

### Prerequisites
- Node.js (v18+) and npm
- MongoDB running locally (`mongodb://127.0.0.1:27017`) or MongoDB Atlas URI

### Environment Configuration
1. Copy `.env.example` values into `backend/.env`:
   ```env
   PORT=5000
   MONGO_URI=mongodb://127.0.0.1:27017/medislot
   JWT_SECRET=your_super_secret_jwt_key_here
   ```
2. Create `frontend/.env`:
   ```env
   VITE_API_URL=http://localhost:5000/api/v1
   ```
*(Never commit `.env` files to Git.)*

### Seed MongoDB (Doctors + Sample Accounts)
```bash
cd backend
npm install
npm run seed
```
This seeds 4 doctors (including `Dr. Rajesh Nair` with `isAvailable: false`) and two test users:
- **Patient:** `patient@medislot.com` / `password123`
- **Doctor:** `doctor@medislot.com` / `password123`

### Start Backend (`node server.js` or `npm start`)
```bash
cd backend
npm start
# or: node server.js
```
Backend listens on `http://localhost:5000` exposing `/api/v1/...`.

### Start Frontend
```bash
cd frontend
npm install
npm run dev
```
Frontend runs on `http://localhost:5173`.

---

## 3. REST API & Richardson Maturity Model (Task 3)

### Endpoints (`/api/v1`)
| Method | Endpoint | Access | Purpose |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/v1/auth/register` | Public | Register a patient (`bcrypt` hash, role forced to `patient`) |
| `POST` | `/api/v1/auth/login` | Public | Verify password, issue JWT (`id`, `role`, expiry `1h`) |
| `GET` | `/api/v1/doctors` | Public | List doctors with fees (cached via `node-cache`) |
| `POST` | `/api/v1/doctors/register` | Public | Onboard a new doctor (`User` role `doctor` + `Doctor` profile) and invalidate cache |
| `PATCH` | `/api/v1/doctors/:id` | Doctor | Toggle `isAvailable` and invalidate doctor cache |
| `POST` | `/api/v1/appointments` | Patient | Validate input, check clash, compute fee, book & emit event |
| `GET` | `/api/v1/appointments/my` | Patient | List logged-in patient's appointments sorted newest first |
| `PATCH` | `/api/v1/appointments/:id/cancel` | Owner only | Cancel own `booked` appointment (`403` if not owner) |
| `PATCH` | `/api/v1/appointments/:id/status` | Doctor | Advance status (`booked → checked-in → in-consultation → completed`) |

### Richardson Maturity Model Level
**Level 2 (HTTP Verbs & Status Codes over Resource URIs)**  
The API models domain entities as clean resource URIs (`/api/v1/doctors`, `/api/v1/appointments`) rather than a single RPC endpoint (Level 0/1), and uses standard HTTP methods (`GET`, `POST`, `PATCH`) with semantic status codes (`200`, `201`, `400`, `401`, `403`, `404`, `409`, `500`). It does not embed hypermedia/HATEOAS control links in responses, so it stops at Level 2 rather than Level 3.

---

## 4. Lazy Loading & Bundle-Size Evidence (Task 2)

`DoctorPanel` is loaded via `React.lazy(() => import('./pages/DoctorPanel'))` wrapped in `<Suspense fallback={...}>`.

| Build State | Main JS Bundle (`dist/assets/index-*.js`) | Gzip Size | Separate `DoctorPanel` Chunk |
| :--- | :--- | :--- | :--- |
| **Before lazy loading** (static import) | `272.81 kB` (`index-Co2VXyDK.js`) | `85.86 kB` | None (bundled into main chunk) |
| **After lazy loading** (`React.lazy` + `Suspense`) | `279.03 kB` (`index-CPJcl2bg.js`) | `87.65 kB` | `3.41 kB` (`DoctorPanel-CwPjEy10.js`, gzip `1.35 kB`) |

*Note: `DoctorPanel` is split out into its own on-demand chunk (`3.41 kB`), downloaded only when `/doctor` is visited.*

---

## 5. Cache Performance Evidence (Task 5b)

Measured `GET /api/v1/doctors` across 3 `MISS` requests (after `PATCH /api/v1/doctors/:id` invalidation) and 3 `HIT` requests (`X-Cache` header verified):

| Request # | Cache `MISS` (ms) | Cache `HIT` (ms) |
| :--- | :--- | :--- |
| Run 1 | `14.71 ms` | `3.27 ms` |
| Run 2 | `8.26 ms` | `3.25 ms` |
| Run 3 | `6.50 ms` | `2.38 ms` |
| **Average** | **`9.83 ms`** | **`2.97 ms`** |

*(Server-side `requestLogger` durations averaged `6.30 ms` on MISS vs `1.17 ms` on HIT.)*  
**Interpretation:** Serving `GET /api/v1/doctors` from `node-cache` in RAM eliminates MongoDB query execution and Mongoose serialization overhead, reducing average response latency by ~70% (`9.83 ms` down to `2.97 ms`).

---

## 6. Scaling Analysis: 3 Instances Behind a Load Balancer (Task 5d)

Running MediSlot as 3 Express instances behind a load balancer breaks stateful in-process components because requests from users are routed independently across instances:
1. **`node-cache` (in-memory cache):** Each instance keeps its own isolated RAM cache, so invalidating `'doctors:all'` via `PATCH /doctors/:id` on Instance 1 leaves stale doctor availability on Instances 2 and 3; replace it with a centralized **Redis** cache shared by all stateless instances.
2. **In-process `EventEmitter`:** Emitted `'appointment-booked'` events exist only inside one Node process and are lost if that instance restarts or crashes during the 2-second SMS delay; replace it with a durable external message broker/queue (such as **BullMQ/Redis** or **RabbitMQ**) consumed by decoupled background workers.
3. **Slot-clash check (`findOne` + `create`):** Two concurrent `POST /appointments` requests for the same doctor/date/slot hitting different instances can both read "no clash" before either writes, causing a double booking; enforce atomicity at the database layer using a **MongoDB partial unique index** on `{ doctorId: 1, date: 1, timeSlot: 1 }` (`partialFilterExpression: { status: { $ne: 'cancelled' } }`) or a distributed Redis lock so the API tier remains completely stateless.
