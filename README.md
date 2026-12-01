# SilverHub

SilverHub contains a React/Vite storefront and a NestJS/PostgreSQL API. The old Express API and nested Next.js starter have been migrated and removed.

## Requirements

- Node.js 22.22.3+, 24.15+, or 26+
- npm
- PostgreSQL

## Install and run

```sh
npm install
npm run dev
```

The frontend runs at `http://localhost:5173` and the API at `http://localhost:5000`. npm workspaces manage `frontend/` and `silverhub-api/`.

Run either application separately with `npm run dev:frontend` or `npm run dev:api`. Run `npm run build`, `npm run typecheck`, `npm test`, and `npm run lint` for validation.

## Environment

Set `VITE_API_URL=http://localhost:5000/api` in `frontend/.env.local` for local development. Only `VITE_` variables belong in frontend environment files; never put database credentials or private API keys there.

The API reads its configuration from `silverhub-api/.env`; start from `silverhub-api/.env.example` if needed and preserve any existing local values. It accepts `DATABASE_URL` or `DB_HOST`, `DB_PORT`, `DB_NAME`, `DB_USER`, and `DB_PASSWORD`, along with `METALCHARTS_API_KEY` and `CORS_ORIGIN`. Start PostgreSQL and use the existing database; the API does not create or alter tables.

The API health check is `GET http://localhost:5000/api/health`. It reports both API and PostgreSQL connectivity.

## Netlify

Netlify builds from the repository root using `netlify.toml` and publishes `frontend/dist`. Deploy the NestJS API separately and set `VITE_API_URL` in Netlify to its public origin plus `/api`. The frontend market-rate widgets call the NestJS API; the existing Netlify functions remain available for compatibility but are not used by the frontend.

The PostgreSQL design is documented in `silverhub.dbml`. It is a design reference, not a verified dump of the live database; no schema or data changes are applied automatically.
