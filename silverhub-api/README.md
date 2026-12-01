# SilverHub API

NestJS backend for the SilverHub React/Vite storefront. The application uses Nest's default Express adapter; it does not start a separate Express server. The confirmed Express routes are tracked in the repository-level `MIGRATION_CHECKLIST.md`.

## Requirements

- Node.js `22.22.3+`, `24.15+`, or `26+` for the installed NestJS 12 toolchain
- npm
- PostgreSQL

## Setup

```sh
npm install
Copy-Item .env.example .env
```

Set database values and `METALCHARTS_API_KEY` in `.env`. Never expose those values through frontend `VITE_` variables.

## Commands

```sh
npm run start:dev
npm run build
npm run lint
npm test
npm run test:e2e
```

The API listens on port `5000` by default, with the global `/api` prefix. See `API_DOCUMENTATION.md` for endpoint contracts and `DATABASE_DOCUMENTATION.md` for PostgreSQL configuration and the current schema limitation.

The React app can use the API by setting `VITE_API_URL=http://localhost:5000/api` in `frontend/.env.local`. The silver-rate UI uses this base URL for current and historical rates.

The database service uses parameterized SQL and does not apply schema changes automatically. No registration, product, order, or other commerce routes are claimed as migrated because none were found in the existing Express backend.
