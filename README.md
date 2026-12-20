# RythuMitra (రైతుమిత్ర · रैतुमित्र) — Fair Agricultural Marketplace

Agricultural supply-chain platform connecting farmers, buyers, and market administrators with **English, Telugu (`తెలుగు`), and Hindi (`हिन्दी`)** support, interactive Google Maps location & routing views, Agmarknet price guidance with 7-day forecasts, crop quality grading, voice listing/TTS, buyer KYC verification, order chat/tracking, and sandbox payment receipts.

---

## Run Steps

### Option A: One-Command Local Script
```bash
chmod +x start.sh && ./start.sh
```
This copies `.env.example` to `.env` if missing, installs dependencies if needed, runs `npm run build`, and starts the server.

### Option B: Docker Compose
```bash
docker compose up --build
```

### Option C: Manual Development
```bash
cp .env.example .env   # then fill in any needed keys
npm install
npm run dev
```
Open `http://localhost:3000` in your browser.

### Option D: Production Build & Start
```bash
npm run build
NODE_ENV=production npm start
```

---

## Environment Variables (`.env` / `.env.example`)

| Variable | Required | Default | Purpose |
| :--- | :--- | :--- | :--- |
| `PORT` | Optional | `3000` | HTTP port for the Express + Vite server |
| `NODE_ENV` | Optional | `development` | Set to `production` to serve static `dist/` assets |
| `DISABLE_HMR` | Optional | `true` (in dev server) | Disables Vite HMR WebSocket in middleware mode |
| `APP_URL` | Optional | — | Public URL of the deployed app |
| `VITE_GOOGLE_MAPS_API_KEY` | Optional | — | Client-side Google Maps Platform key (Maps JS, Places API New, Routes API) for **View on Map** and driving directions |
| `GEMINI_API_KEY` | Optional | — | Server-side key for Gemini TTS (`server/tts.ts`) and trade licence document verification (`server/licenceVerifier.ts`) |
| `DATA_GOV_API_KEY` | Optional | — | API key from `data.gov.in` for live Agmarknet mandi prices (falls back to bundled AP/Telangana reference series when unset) |
| `SESSION_SECRET` | Optional (set in prod) | Ephemeral random | Secret (min 16 chars) for signing HMAC-SHA256 auth tokens; restarts invalidate sessions if unset |
| `ALLOW_SANDBOX_OTP` | Optional | `false` | Set to `true` to enable sandbox OTP verification endpoints for testing buyer KYC |
| `RATE_LIMIT_MAX` | Optional | `120` | General `/api` rate limit (requests per minute) |
| `AUTH_RATE_LIMIT_MAX` | Optional | `30` | Auth/burst route rate limit (requests per minute) |
| `SQL_HOST` | Optional | — | PostgreSQL (Cloud SQL) host |
| `SQL_USER` | Optional | — | PostgreSQL username |
| `SQL_PASSWORD` | Optional | — | PostgreSQL password |
| `SQL_DB_NAME` | Optional | — | PostgreSQL database name |
| `SQL_ADMIN_USER` | Optional | — | Admin DB user injected in Cloud SQL environments |
| `SQL_ADMIN_PASSWORD` | Optional | — | Admin DB password injected in Cloud SQL environments |

> When `SQL_HOST`, `SQL_USER`, `SQL_PASSWORD`, and `SQL_DB_NAME` are all set, the server persists data in PostgreSQL via Drizzle ORM. Otherwise it falls back to the seeded in-memory store (`MemoryRepository`).

---

## Test & Verification Commands

Run the full test suite with V8 coverage:
```bash
npm test
```

Run individual test files:
```bash
npx vitest run tests/e2e-flow.test.ts        # End-to-end API, RBAC, order lifecycle, payments, disputes
npx vitest run tests/logic.test.ts           # Fair price, forecast, distance, voice parser logic
npx vitest run tests/cropGrader.test.ts      # Photo quality grading benchmark
npx vitest run tests/licenceVerifier.test.ts # Trade licence document verifier tests
```

Type-check without emitting build files:
```bash
npm run lint
```

Check search & price guidance latency against a running server (`< 2000 ms` target):
```bash
npm run perf
```

---

## Architecture

```text
+-----------------------------------------------------------------------------------+
|                  CLIENT (React 19 + Vite + Tailwind CSS + Motion)                 |
|  - EN / TE / HI UI, Web Speech API voice input, and TTS playback (SpeakButton)    |
|  - Role-based views: Farmer, Buyer, Market Admin (Dashboard, TradeHub, Trust)     |
|  - Interactive Google Maps (@vis.gl/react-google-maps: Places New + Routes API)   |
|  - In-memory Bearer token + optional Firebase client Auth (src/lib/firebase.ts)   |
+-----------------------------------------+-----------------------------------------+
                                          | HTTP / JSON (Bearer token, Zod schemas)
                                          v
+-----------------------------------------------------------------------------------+
|              EXPRESS API SERVER (server.ts + server/app.ts :3000)                 |
|  - Auth: scrypt password hashes, HS256 HMAC tokens, Firebase ID token verification|
|  - Security: RBAC (requireRole), party-scoped orders/disputes, express-rate-limit |
|  - Input validation with Zod, sanitized user DTOs, and admin audit log            |
|  - Order lifecycle rules: only farmers can mark orders "Picked Up" or "Delivered" |
|  - Routes: /api/auth, /api/bootstrap, /api/crops, /api/requirements, /api/offers, |
|            /api/orders, /api/disputes, /api/markets, /api/guidance, /api/tts      |
+------------------+----------------------------------+-----------------------------+
                   |                                  |
                   v                                  v
+----------------------------------+   +--------------------------------------------+
|   DOMAIN LOGIC (src/logic/*)     |   |   STORAGE & EXTERNAL INTEGRATIONS          |
|  - fairPrice.ts (price ranges)   |   |  - PostgreSQL via Drizzle (src/db/*)       |
|  - forecasting.ts (7-day trend)  |   |    with in-memory fallback (server/store.ts)|
|  - cropGrader.ts (Grade A / B)   |   |  - Firebase Admin token verifier           |
|  - voiceParser.ts (EN/TE/HI)     |   |  - Gemini API (TTS + licence verification) |
|  - data/ (AP yards & varieties)  |   |  - data.gov.in Agmarknet API + fallback    |
+----------------------------------+   +--------------------------------------------+
```

### Key Directories

- `server.ts` — HTTP server entrypoint; mounts Express API and Vite middleware in development or serves `dist/` in production.
- `server/` — Express routes & middleware (`app.ts`), auth/hashing/JWT (`security.ts`), storage factory (`store.ts`), Gemini TTS (`tts.ts`), and licence verifier (`licenceVerifier.ts`).
- `src/components/` — Feature views (`TradeHubView`, `LocationMapExplorer`, `ProfitCalculatorView`, `PriceGuidanceView`, `TrustAndQualityView`, `MarketAdminView`, `MainAdminView`, `AuthGate`, etc.).
- `src/logic/` — Pure business logic for fair price evaluation, forecasting, photo grading, and multilingual voice parsing.
- `src/db/` — Drizzle ORM schema (`schema.ts`), pool setup (`index.ts`), and PostgreSQL repository (`repository.ts`).
- `src/data/` — AP/Telangana APMC yard datasets, crop varieties, and seed data.
- `tests/` — Vitest unit, benchmark, and Supertest end-to-end integration tests.
- `scripts/perf-check.mjs` — Latency check script run by `npm run perf`.

---

## Pre-Configured Demo Accounts (Password: `password123`)

| Role | Username | Location / Notes |
| :--- | :--- | :--- |
| **Farmer** | `ramarao` | Madanapalle, Annamayya Dist., AP |
| **Farmer** | `venkat_farmer` | Prathipadu, Guntur Dist., AP |
| **Buyer** | `harish_buyer` | Tiruchanur, Tirupati Dist., AP (Verified) |
| **Buyer** | `padma_buyer` | Balanagar, Hyderabad, Telangana (Unverified — KYC flow) |
| **Market Admin** | `srinivas_admin` | Madanapalle APMC Yard (Approved) |
| **Market Admin** | `narasimha_admin` | Kurnool APMC Yard (Approved) |
