# Database

The NestJS application uses PostgreSQL through the `pg` connection pool.

## Configuration

Set either `DATABASE_URL` or the individual `DB_HOST`, `DB_PORT`, `DB_NAME`, `DB_USER`, and `DB_PASSWORD` values in `silverhub-api/.env`. `DB_SSL=true` enables TLS certificate verification. Pool size and timeouts are configurable through the `PG_POOL_*` settings shown in `.env.example`.

The pool is created by `DatabaseService`, which is injected into modules and closed when Nest shuts down. Its `query` method accepts parameterized SQL values; its `transaction` method runs work on a checked-out client and commits or rolls back before releasing it.

## Existing schema and data safety

The repository includes `../silverhub.dbml` as a PostgreSQL design reference. It is not a SQL migration or verified dump of the live database, and no database connection was available to inspect actual tables or data. The current health endpoint only executes `SELECT 1`.

The API does not create, drop, or alter tables. No commerce entities or SQL have been added. Obtain and inspect the existing schema before implementing data-backed commerce endpoints or migrations.

## Local setup

1. Install and start PostgreSQL.
2. Create or select the existing SilverHub database without dropping or recreating it.
3. Copy `.env.example` to `.env` and set database connection values locally.
4. Start the API and check `GET /api/health`.
