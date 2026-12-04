# SilverHub

SilverHub contains a React/Vite storefront and an Express/TypeScript/PostgreSQL API.

## Requirements

- Node.js 22.22.3+, 24.15+, or 26+
- npm
- PostgreSQL

## Install and run

```sh
npm install
npm run dev
```

The frontend runs at `http://localhost:5173` and Express listens at `http://localhost:5000`. npm workspaces manage `frontend/` and `backend/`.

Run either application separately with `npm run dev:frontend` or `npm run dev:api`. Run both with `npm run dev`. Validate with `npm run typecheck`, `npm test`, `npm run build`, and `npm run lint`.

## Environment

The Express API reads `backend/.env`; copy `backend/.env.example` to get started. Only `VITE_` variables belong in frontend environment files; never put database credentials or private API keys there.

Express accepts `DATABASE_URL` or `DB_HOST`, `DB_PORT`, `DB_NAME`, `DB_USER`, and `DB_PASSWORD`, plus `DB_SSL`, pool settings, `METALCHARTS_API_KEY`, `CORS_ORIGIN`, and `PORT`. Start PostgreSQL and use the existing database; neither API creates or alters tables. `GET http://localhost:5000/api/health` checks the API and PostgreSQL connection.

Set `VITE_API_URL=http://localhost:5000/api` if a frontend feature uses the shared API helper. The current rate hook and history widget still call the existing Netlify Functions directly; their React code and function implementations were not changed during this migration.

## Netlify

Netlify builds from the repository root using `netlify.toml` and publishes `frontend/dist`. The existing Netlify Functions remain available and unchanged. Deploy the Express API separately if server routes are needed in production.

The PostgreSQL design is documented in `silverhub.dbml`. It is a design reference, not a database migration; no schema or data changes are applied automatically.
