# SilverHub Express API

This Express/TypeScript service is SilverHub's backend. It preserves the existing API endpoints and PostgreSQL health query without changing the database schema. No authentication or commerce endpoints are currently implemented.

## Local development

Copy `.env.example` to `.env` and set database values and `METALCHARTS_API_KEY`. The server loads `.env` from the backend workspace or repository root; existing process environment variables take precedence.

```sh
npm install
npm run dev:api
```

The service listens on port `5000` by default. Set `PORT` to override it.

## Commands

```sh
npm run build
npm run typecheck
npm test
npm run lint
```

## API contracts

All endpoints use the `/api` prefix and are unauthenticated `GET` requests with no request body or query parameters.

| Method and path | Success | Failure |
|---|---|---|
| `GET /api/health` | `200` with `{ "status": "ok", "api": "ok", "database": "connected" }` | `503` with `{ "status": "error", "api": "ok", "database": "disconnected" }`; non-production also includes the database error string |
| `GET /api/silver-rate` | `200` with `{ "price": number, "timestamp"?: string \| number, "stale": boolean }` | `503` with `{ "error": "Silver rate currently unavailable" }` |
| `GET /api/silver-rate/retail` | `200` with `price`, `pricePerGram`, `price999PerGram`, `purity: 999`, `currency: "INR"`, `unit: "kg"`, optional `timestamp`, and `stale` | `503` with `{ "error": "Silver rate currently unavailable" }` |
| `GET /api/silver-history` | `200` with `currency`, `unit`, `purity`, up to five `{ date, timestamp, price }` points, `count`, and `stale` | `503` with `{ "error": "Historical silver prices unavailable" }` |

The rate endpoints retain their in-memory cache durations and stale-response behavior. Health executes only `SELECT 1`; the pool supports parameterized queries and transactions.

## Frontend request audit

`frontend/src/services/api.ts` builds `${VITE_API_URL || "/api"}/${path}` after trimming trailing/leading slashes, but `apiFetch` and `apiUrl` have no current call sites. Consequently, no current frontend request body or response contract is attached to the shared API helper.

| Current frontend request | Method and request options | Expected response and statuses |
|---|---|---|
| `/.netlify/functions/silver-rate` | `GET`, same-origin credentials, `cache: "no-store"`, abort signal, no body | `200` with the Netlify retail quote (`price`, `pricePerGram`, `price999PerGram`, `purity`, `currency`, `unit`, `timestamp`, `stale`); the hook requires `price` to be positive and finite. `503` has `{ error, details }`; the hook surfaces a status-based error. |
| `/.netlify/functions/silver-history` | `GET`, abort signal, no body | `200` with `{ currency, unit, purity, data, count, stale }`, where `data` contains `{ date, timestamp, price }` points. The widget requires at least one valid point with a date and positive finite price. `503` has `{ error, details }`. |
| `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat={latitude}&lon={longitude}&addressdetails=1&zoom=18` | `GET`, `Accept: application/json`, no body | A `200` JSON object with optional `address` fields such as `house_number`, `road`, `pedestrian`, `residential`, `suburb`, `neighbourhood`, `quarter`, `postcode`, `city`, `town`, `village`, `municipality`, `county`, and `state`. Non-2xx is shown as a lookup failure. |

These are separate from the migrated `/api` routes above. The existing Netlify Functions remain unchanged. The address lookup is a third-party service request, not an Express API endpoint.

## Security and operations

The app uses Helmet, a CORS allowlist from `CORS_ORIGIN`, and a 100-request/15-minute API rate limit. There are no request bodies or parameter DTOs; the environment parser validates positive integer port and pool settings. PostgreSQL uses `pg` connection pooling. It does not create, drop, or alter tables.
