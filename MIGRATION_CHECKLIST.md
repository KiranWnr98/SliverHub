# SilverHub Backend Migration Checklist

## Inspection baseline

This checklist is based on the source currently present in this workspace:

- The standalone Express API is in `backend/`.
- The React/Vite application is in `frontend/`.
- The NestJS starter is in `silverhub-api/`.
- `backend/backend/` is a Next.js application. Its `app/` directory contains pages and a layout, but no API route handlers or server actions.
- Express route discovery found only the two endpoints listed below. No other Express controllers or route files were found.
- `silverhub.dbml` contains a PostgreSQL design reference. No SQL migration or live database connection was available, so the deployed schema and data could not be verified.
- At inspection time, the frontend API helper read `VITE_API_URL` (default `/api`) but had no call sites. Its silver-rate hook and widget called Netlify functions; those two call sites have since been moved to the NestJS API.

## Existing Express endpoints

| Existing endpoint | Method | Existing functionality | NestJS module and controller | Migration status | Testing status |
|---|---|---|---|---|---|
| `/api/health` | `GET` | Runs `SELECT 1` against PostgreSQL and returns API/database connectivity. Database failures return `503` with a database-disconnected response. | `HealthModule` / `HealthController` | Migrated to `silverhub-api/src/health/` | Unit and e2e tests passed with a mocked database; live PostgreSQL connectivity not verified |
| `/api/silver-rate` | `GET` | Requests XAG in INR per kg from MetalCharts using `METALCHARTS_API_KEY`; caches successful results for four hours, uses a 15-second upstream timeout, returns cached data as stale after an upstream failure, and returns `503` if no cached rate is available. | `SilverRatesModule` / `SilverRatesController` | Migrated to `silverhub-api/src/silver-rates/` | Unit and e2e tests passed with a mocked provider; live provider integration not verified |

## Frontend-facing endpoints outside Express

These are real application requests but are not Express routes. They are listed to make the eventual React-to-NestJS transition explicit.

| Existing endpoint | Method | Existing functionality | Intended NestJS mapping | Status | Testing status |
|---|---|---|---|---|---|
| `/.netlify/functions/silver-rate` | `GET` | Fetches and caches MetalCharts silver pricing, applies the frontend's retail adjustment, and returns stale cached data when possible. Used by the React silver-rate hook. | `SilverRatesModule` / `SilverRatesController` at `/api/silver-rate/retail` | Migrated; React hook now calls the NestJS API through `VITE_API_URL`. Netlify function remains unchanged. | Unit and e2e tests passed with mocked provider/service; frontend typecheck and production build passed |
| `/.netlify/functions/silver-history` | `GET` | Fetches and caches historical MetalCharts prices and returns up to five daily values. Used by the React silver-rate widget. | `SilverRatesModule` / `SilverHistoryController` at `/api/silver-history` | Migrated; React widget now calls the NestJS API through `VITE_API_URL`. Netlify function remains unchanged. | Unit and e2e tests passed with mocked provider/service; frontend typecheck and production build passed |

The address page also calls OpenStreetMap Nominatim directly for reverse geocoding. This is a third-party service request, not an existing Express endpoint.

## Feature audit — not present as Express functionality

The following items were requested as migration targets, but no corresponding Express routes, controllers, or services were found. They are not represented as migrated endpoints in this checklist.

| Requested feature | Evidence in inspected source | Migration status | Testing status |
|---|---|---|---|
| Customer registration, login, logout, profiles, and authorization | No Express auth routes or middleware found. `bcryptjs` and `jsonwebtoken` are declared dependencies but are not used in the Express source. Frontend sign-in/profile behavior uses browser storage and demo customer data. | Not present in Express; not migrated | Not run |
| Users and admin customer management | No Express endpoints found. Frontend admin/customer screens are present, but their data is browser-backed/demo data. | Not present in Express; not migrated | Not run |
| Products and categories | No Express endpoints or product/category database queries found. Frontend product/catalog data and edits are client-side. | Not present in Express; not migrated | Not run |
| Cart and wishlist | No Express endpoints found. Frontend contexts persist data in browser storage. | Not present in Express; not migrated | Not run |
| Customer addresses | No Express endpoint found. The frontend stores addresses locally; its geocoding request goes directly to Nominatim. | Not present in Express; not migrated | Not run |
| Orders and order history | No Express endpoints found. Frontend order flows use browser storage/demo data. | Not present in Express; not migrated | Not run |
| Payments and payment verification/webhooks | No Express gateway integration or callback routes found. Frontend payment settings are local; checkout indicates online payment is not connected. Express has no payment SDK dependency. | Not present in Express; not migrated | Not run |
| Inventory and stock movements | No Express endpoints or SQL queries found. Frontend inventory behavior is browser-backed. | Not present in Express; not migrated | Not run |
| Reviews, banners, and admin dashboard APIs | No Express endpoints found. | Not present in Express; not migrated | Not run |
| Server-side image/file uploads | No Express upload middleware or upload route found. Product media storage currently uses browser IndexedDB. | Not present in Express; not migrated | Not run |

## Runtime, configuration, and security findings

- Express starts from `backend/server.js`, loads `backend/.env`, and listens on `PORT` (default `5000`).
- PostgreSQL uses the `pg` connection pool in `backend/src/config/database.js`; it accepts `DATABASE_URL` or `DB_HOST`, `DB_PORT`, `DB_NAME`, `DB_USER`, and `DB_PASSWORD`. The pool is checked by the health endpoint. No feature SQL or transaction code exists.
- Express middleware includes Helmet, configured CORS, JSON parsing, and a per-process API rate limit of 100 requests per 15 minutes. Its error handler avoids returning exception details outside the health response in non-production.
- `backend/.env.example` lists the backend configuration variables. The existing `backend/.env` is preserved locally; its values were not inspected or included here.
- At inspection time, NestJS was an unmodified starter with only `GET /` returning `Hello World!`. The starter route has been removed and the API now has configuration, database, health, and silver-rate modules with global validation, CORS, Helmet, and rate limiting. No authentication module was added because the Express source had no auth endpoint or middleware to migrate.
- No PostgreSQL schema was verified. Do not create or alter tables or claim database-backed feature migrations until the project schema/design or a read-only database connection is provided and inspected.

## Phase tracking

| Phase | Scope | Status | Verification |
|---|---|---|---|
| 1 | Inspect existing applications and inventory confirmed Express endpoints | Complete | Source inspection |
| 2 | Build NestJS structure for confirmed migration scope | Complete for available API scope | Nest build and lint passed |
| 3 | Integrate PostgreSQL using the existing schema without destructive changes | Pool, parameterized query, transaction, and shutdown support implemented; live DB/schema verification blocked | Database connection unavailable |
| 4 | Migrate confirmed Express endpoints and frontend silver-rate functionality | Complete for the two Express routes and the two frontend Netlify market-data calls | Nest unit/e2e tests and frontend typecheck/build passed; live DB/provider tests not run |
| 5–9 | Security, frontend compatibility, tests, and documentation | Complete for implemented endpoints only; requested commerce modules are not source-confirmed | Nest build/lint/unit/e2e, frontend typecheck/lint/build passed; frontend lint has existing warnings |
| 10 | Back up and remove the obsolete Express and nested Next.js projects after verification | Complete; legacy folders removed after the migrated API and frontend checks passed | 26 source/config/asset files archived before cleanup; generated dependencies and build output excluded |

## Deletion safeguard

The old Express and nested Next.js project folders were removed after verification. Their 26 source, configuration, and asset files are backed up in `../SilverHub-legacy-backend-backup-20261201.zip`; generated `node_modules`, `.next`, and `dist` output was excluded. The existing Express `.env` was copied to `silverhub-api/.env` without exposing its values. The React frontend, `silverhub.dbml`, Netlify configuration/functions, and existing root environment configuration were preserved.

The database design file is preserved, but the live database schema/data and external MetalCharts integration could not be verified because no live connection/provider check was available. The migrated API behavior was verified with mocked unit/e2e tests; no database migrations or commerce routes were added.

## Final backend layout

The final application workspaces are `frontend/` and `backend/`. The Express backend retains the four existing GET contracts (`/api/health`, `/api/silver-rate`, `/api/silver-rate/retail`, and `/api/silver-history`); their response shapes and paths are documented in `backend/README.md`. The previous NestJS application was removed after the frontend and Express builds and typechecks passed.

The live React source continues to call the existing Netlify silver-rate/history functions directly; `frontend/src/services/api.ts` has no call sites. The functions and frontend source were not changed for this cleanup. The local API comparison previously matched status codes and JSON bodies for all four routes, including a successful `SELECT 1` health check. No schema changes or commerce endpoints were added.
