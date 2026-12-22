# BlessNoms

A surplus food redistribution platform for the Klang Valley. Grocers, bakeries
and kitchens list end-of-day surplus; community fridges, kitchens and student
unions reserve what they can collect. Built around Bandar Sunway, with partners
including Jaya Grocer, Tous les Jours, Cold Storage and Village Grocer.

## Stack

| Layer    | Technology                                              |
| -------- | ------------------------------------------------------- |
| Frontend | React 18, TypeScript, Vite, Tailwind CSS 4, React Router |
| Backend  | Node.js, Express 5, Mongoose 9                          |
| Database | MongoDB (local, Atlas, or in-memory for development)    |
| Auth     | JWT bearer tokens, bcrypt password hashing, role guards |

## Structure

```
.
├── src/                  React app
│   ├── components/       Nav, footer, cards, estimator, listing form
│   ├── pages/            Home, browse, listing detail, auth, dashboards
│   ├── lib/              API client, API-backed store, formatting
│   └── data/seed.ts      Reference stores, areas, categories
├── server/               Express API
│   ├── server.js         Entry point
│   └── src/
│       ├── models/       User, Store, Listing, Reservation
│       ├── routes/       auth, users, stores, listings, reservations, cost, dev
│       ├── middleware/   JWT auth, role guards, error handling
│       ├── lib/          Ingredient cost engine and price index
│       └── data/         Seed catalogue (stores, accounts, listings)
└── public/images/        Local food photography
```

## Running locally

Requirements: Node.js 20+ and npm. A MongoDB server is optional for development.

```bash
# 1. Frontend dependencies
npm install

# 2. API dependencies
cd server && npm install && cd ..

# 3. Configure the API
cp server/.env.example server/.env
#    Leave MONGODB_URI empty to use a throwaway in-memory MongoDB,
#    or set it to mongodb://127.0.0.1:27017/blessnoms / an Atlas URI.
#    Set JWT_SECRET to a long random string.

# 4. Start the API (terminal 1)
npm run server

# 5. Start the frontend (terminal 2)
npm run dev
```

Open <http://127.0.0.1:5173>. Vite proxies `/api` to
`http://127.0.0.1:4000`, so the frontend needs no API base URL.

The API seeds itself on first start. To wipe and reseed at any time:

```bash
npm run seed
```

### Demo accounts

All seeded accounts use the password `blessnoms`.

| Role      | Email                    | Organisation                          |
| --------- | ------------------------ | ------------------------------------- |
| Donor     | donor@blessnoms.my       | Jaya Grocer — Sunway Pyramid          |
| Donor     | weijian@touslesjours.my  | Tous les Jours — Sunway Pyramid       |
| Recipient | recipient@blessnoms.my   | Sunway Community Fridge               |
| Recipient | harish@monash.edu.my     | Monash University Malaysia Student Union |
| Admin     | admin@blessnoms.my       | Bandar Sunway Food Rescue Network     |

New registrations can be donors or recipients. Coordinator accounts are
provisioned by the network.

## API

All endpoints are under `/api`. Authenticated routes expect
`Authorization: Bearer <token>`.

| Method | Path                          | Access            | Purpose                              |
| ------ | ----------------------------- | ----------------- | ------------------------------------ |
| GET    | `/health`                     | Public            | Liveness check                       |
| POST   | `/auth/register`              | Public            | Create a donor or recipient account  |
| POST   | `/auth/login`                 | Public            | Email and password sign-in           |
| GET    | `/auth/me`                    | Authenticated     | Current profile                      |
| GET    | `/users`                      | Authenticated     | Organisation directory (contact details for admins only) |
| GET    | `/stores`                     | Public            | Pickup locations                     |
| GET    | `/listings`                   | Public            | Listings, filterable by `category`, `area`, `q`, `status`, `sort` |
| GET    | `/listings/:id`               | Public            | Single listing                       |
| POST   | `/listings`                   | Donor             | Publish surplus                      |
| PUT    | `/listings/:id`               | Owner donor/admin | Edit a listing                       |
| DELETE | `/listings/:id`               | Owner donor/admin | Remove a listing and its reservations |
| GET    | `/reservations`               | Authenticated     | Own claims (all claims for admins)   |
| POST   | `/reservations`               | Recipient         | Reserve portions (atomic decrement)  |
| PATCH  | `/reservations/:id/status`    | Participant/admin | Confirm, collect or cancel a claim   |
| GET    | `/cost/config`                | Public            | Price index and meal presets         |
| POST   | `/cost/estimate`              | Public            | Ingredient-to-cost estimate          |
| POST   | `/dev/reset`                  | Admin, dev only   | Reseed demo data (needs `ALLOW_DEMO_RESET=true`; always off in production) |

Reservation quantities are decremented with a single conditional MongoDB update,
so two recipients cannot claim the same portions. Cancelling returns the
portions to the listing.

## Tests

```bash
cd server && npm test
```

22 tests using Node's built-in runner, no database needed: the cost engine
(unit conversion, waste allowance, ranges, presets), the reservation status
rules and who may change them, and HTTP checks for validation, authentication
guards and security headers. Reservation concurrency (the atomic decrement) needs
a live MongoDB and is not covered by these tests.

## Security notes

- `server/.env` is not part of the repository. Copy `.env.example` and set your
  own `JWT_SECRET`.
- Sign-in and registration are rate limited (30 requests per 15 minutes per IP by
  default, `AUTH_RATE_LIMIT`), and responses carry `helmet` security headers.
- `/api/dev/reset` requires an admin token and is disabled unless
  `ALLOW_DEMO_RESET=true`; it can never run when `NODE_ENV=production`.

## Notes

- In-memory mode (`USE_IN_MEMORY_DB=true`) is for local development and resets on
  every restart. Set `MONGODB_URI` for persistence.
- The cost estimator uses a deterministic Klang Valley price index with an 8%
  preparation-loss allowance. It is the integration point for a production LLM
  or nutrition API.
- The home page figures (live listings, portions, kg, pickup locations) are
  calculated from the data in the database, not hard-coded. Partner brands and
  partner/community accounts in the seed data are demo content for the prototype.
- Pickup store addresses and coordinates are public. Hiding the exact address until
  a reservation is confirmed would need a server-side change.
- JWTs expire after 7 days. Keep `JWT_SECRET` out of version control.
