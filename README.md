# PulseBoard — Analytics Dashboard

A full-stack analytics dashboard with real backend data, MongoDB aggregation, and interactive filters. Built for the Week 4 Full Stack Web Development task.

## Features

- Responsive analytics dashboard (sidebar + header + main content)
- 4 backend-powered stat cards with sparklines and period-over-period growth
- Line/area chart — revenue over time
- Bar chart — performance by category
- Donut chart — data distribution by category
- Bonus chart — daily order volume
- Interactive date range filter (Today / 7d / 30d / 90d / Custom) + category filter
- Filters trigger real API requests and update every chart + stat card
- MongoDB aggregation pipelines for all stats (no client-side math on raw data)
- Loading skeletons, empty states, and error states with retry
- Fully responsive down to 375px

## Tech Stack

**Frontend:** React 18, Vite, Tailwind CSS, Recharts, Axios, Lucide React
**Backend:** Node.js, Express, Mongoose
**Database:** MongoDB

## Project Structure

```
pulseboard/
├── server/          Express API
│   ├── config/db.js
│   ├── models/Order.js
│   ├── controllers/dashboardController.js
│   ├── routes/dashboard.js
│   ├── seed/seedData.js
│   └── server.js
└── client/          React (Vite) frontend
    └── src/
        ├── components/
        ├── components/charts/
        ├── pages/Dashboard.jsx
        ├── services/dashboardApi.js
        └── utils/dateRanges.js
```

## Installation & Running

### 1. Backend

```bash
cd server
npm install
cp .env.example .env
# edit .env and set MONGODB_URI to your local or Atlas connection string
npm run seed   # populates ~180 realistic demo orders across the last 90 days
npm run dev    # starts the API on http://localhost:5000
```

### 2. Frontend

```bash
cd client
npm install
cp .env.example .env   # VITE_API_URL defaults to http://localhost:5000/api
npm run dev             # starts the app on http://localhost:5173
```

Open http://localhost:5173 — the dashboard loads live data from your MongoDB instance.

## Environment Variables

**server/.env**
| Variable | Description |
|---|---|
| `PORT` | Port the Express API listens on (default 5000) |
| `MONGODB_URI` | Your MongoDB connection string |
| `CLIENT_ORIGIN` | Frontend origin allowed by CORS |

**client/.env**
| Variable | Description |
|---|---|
| `VITE_API_URL` | Base URL of the backend API |

## API Endpoints

| Method | Endpoint | Query params | Description |
|---|---|---|---|
| GET | `/api/dashboard/stats` | `startDate, endDate, category` | Aggregated totals, revenue, average order value, growth % vs previous period |
| GET | `/api/dashboard/analytics` | `startDate, endDate, category` | Daily trend, per-category totals, and distribution percentages |
| GET | `/api/dashboard/categories` | — | List of available categories for the filter dropdown |
| GET | `/api/health` | — | Health check |

All date/category filters are validated server-side (invalid dates and `startDate > endDate` return a 400 with a clear message).

## How to Test the Dashboard

1. Start MongoDB, run `npm run seed` in `server/`, then start both `server` and `client`.
2. Load the dashboard — stat cards, line chart, bar chart, and donut chart should populate with real numbers.
3. Switch the date filter (e.g. "Today" → "Last 90 Days") and confirm every chart and stat card updates.
4. Switch the category filter and confirm the same.
5. Try a custom range with start date after end date — the filter shows an inline validation error instead of breaking.
6. Stop the backend server and hit Refresh — the dashboard shows the error state with a "Try Again" button instead of crashing.
7. Resize the browser to ~768px and ~375px to confirm the responsive/mobile layout.

## Screenshots

_Add screenshots here before submitting._

## Demo

_Add your deployed URL here once hosted._

---

# Testing

PulseBoard has a full automated test suite covering the frontend, the backend API, and a real end-to-end browser flow — added as a Week 5 testing task on top of the existing Week 4 application. No application code, routes, or components were rewritten; the only backend change was splitting `server.js` into `app.js` (the Express app) + `server.js` (DB connect + listen) so the app can be exercised with Supertest without starting a real server.

## Testing Stack

| Layer | Tools |
|---|---|
| Frontend | Vitest, React Testing Library, `@testing-library/jest-dom`, `@testing-library/user-event`, jsdom |
| Backend | Vitest, Supertest (against a local test MongoDB database) |
| E2E | Playwright (real Chromium browser) |

## Install Testing Dependencies

Each package manages its own test dependencies via its own `package.json`.

```bash
# Backend
cd server && npm install

# Frontend
cd client && npm install

# E2E
cd e2e && npm install
npx playwright install chromium   # one-time browser download
```

## Run Frontend Tests

```bash
cd client
npm test          # single run
npm run test:watch  # watch mode
```

## Run Backend Tests

```bash
cd server
npm test
```

Requires a local MongoDB instance running at `mongodb://127.0.0.1:27017` (the same one the app already uses). Tests connect to a **separate database**, `pulseboard_backend_test`, which is cleared between tests and dropped after the run — the real `dashboard` database is never touched. Override the target with `TEST_MONGODB_URI` if needed (see `server/.env.example`).

## Run E2E Tests

```bash
cd e2e
npm test              # headless run
npm run test:ui       # interactive Playwright UI
npm run report        # view the last HTML report
```

Playwright automatically starts the real backend (on port 5050) and the real frontend (on port 5174) pointed at an isolated `pulseboard_e2e_test` MongoDB database, seeds deterministic fixture data, runs the browser tests, then drops the test database. Requires a local MongoDB instance reachable at `mongodb://127.0.0.1:27017` (or set `TEST_MONGODB_URI` — see `e2e/.env.test.example`).

## Run All Tests

From the project root:

```bash
npm run test:all
```

This runs the complete suite in sequence — **backend → frontend → E2E** — and stops immediately if any layer fails. Equivalent to running:

```bash
npm run test:backend    # Vitest + Supertest (server/)
npm run test:frontend   # Vitest + React Testing Library (client/)
npm run test:e2e        # Playwright, real browser (e2e/)
```

Each of the three commands above can also be run on its own from the project root, or via `npm test` inside the corresponding `server/`, `client/`, or `e2e/` folder directly.

## What Is Tested

### Frontend (18 tests)

- **Rendering** — `StatCard` renders label/value/change correctly, including positive vs. negative styling and conditional sparkline rendering; `EmptyState` renders default and custom copy.
- **User interaction** — `CategoryFilter` dropdown opens, lists all categories, and calls `onChange` with the selected value; `DateFilter` preset selection calls `onPresetChange`; `ErrorState`'s "Try Again" button fires `onRetry`.
- **Form validation** — `DateFilter`'s custom date range rejects `startDate > endDate` with an inline error and does **not** call `onCustomRangeChange`; a valid range does call it with the correct payload.
- **Successful data flow** — `Dashboard` shows loading skeletons first, then renders real stat values once the (mocked) API resolves; changing the category filter triggers a second API call with the new filter.
- **Error/failure state** — `Dashboard` shows a clear error message and "Try Again" button when the API call fails (network error), without crashing; retrying re-calls the API and can recover to the success state.

### Backend (11 tests)

- **Successful GET** — `/api/health`, `/api/dashboard/categories`, `/api/dashboard/stats` (including a correct zero-state and correct aggregation math against seeded orders), `/api/dashboard/analytics` (trend, per-category totals, distribution).
- **Filtering** — `/api/dashboard/stats?category=Electronics` only aggregates matching orders; `/api/dashboard/analytics` returns empty (not an error) arrays when nothing matches.
- **Invalid requests** — malformed `startDate`, `startDate` after `endDate`, and an unknown `category` all return `400` with a descriptive message instead of a raw Mongo error.
- **Not found** — an unregistered route returns `404`.
- **Authentication note** — this app has no login/auth layer (it's a read-only dashboard), so per the assignment's own fallback guidance, the "unauthorized request" requirement is covered instead by the validation/400 and 404 tests above, which are the app's actual failure surface.

Tests run against an isolated **`pulseboard_backend_test`** database on your local MongoDB — never the real `dashboard` database in `server/.env`.

### E2E (2 Playwright tests, real browser)

Since this app has no login/create-item flow, the E2E suite exercises the actual real user flow the dashboard supports:

1. **Filter flow** — load the dashboard → verify seeded data loads (3 orders / $350 in the default 30-day window) → switch to "Last 90 Days" → verify all 4 seeded orders now appear ($650) → apply the "Electronics" category filter → verify only the 2 Electronics orders are counted ($150) → confirm the chart area reflects the same filtered data.
2. **Validation flow** — open the custom date range, enter a start date after the end date, submit, and verify the inline validation error appears and the dashboard does not update or crash.

Both tests drive a real Chromium browser against the real Express API and a real (isolated, seeded) MongoDB instance — proving frontend, backend, and database all work together correctly.

## Test Database Strategy

| Suite | Strategy |
|---|---|
| Backend (Vitest) | A dedicated local database (`pulseboard_backend_test`), cleared between tests and dropped after the run |
| E2E (Playwright) | A separate, real MongoDB database (`pulseboard_e2e_test`), seeded with deterministic fixture data in `globalSetup.js` and dropped in `globalTeardown.js` |

Neither suite ever reads from or writes to the production `dashboard` database configured in `server/.env`.
