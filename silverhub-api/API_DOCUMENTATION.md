# SilverHub NestJS API

Base URL: `http://localhost:5000/api`

No authentication is required for these public market-data and health endpoints.

## `GET /health`

Runs `SELECT 1` against PostgreSQL.

Successful response (`200`):

```json
{
  "status": "ok",
  "api": "ok",
  "database": "connected"
}
```

Database unavailable response (`503`):

```json
{
  "status": "error",
  "api": "ok",
  "database": "disconnected"
}
```

In non-production environments, the response also includes the database error message, matching the existing Express health endpoint behavior.

## `GET /silver-rate`

Fetches XAG silver pricing in INR per kg from MetalCharts. The API key remains server-side. Successful results are cached in process memory for four hours; a previously cached value is returned with `stale: true` when a later provider request fails.

Successful response (`200`):

```json
{
  "price": 1234.5,
  "timestamp": "2026-12-01T00:00:00Z",
  "stale": false
}
```

If the provider is unavailable and there is no cached response (`503`):

```json
{
  "error": "Silver rate currently unavailable"
}
```

## Frontend market data

The React silver-rate UI uses the following migrated Netlify function contracts:

### `GET /silver-rate/retail`

Returns the current silver quote with the existing retail adjustment and fields used by the React storefront (`price`, `pricePerGram`, `price999PerGram`, `purity`, `currency`, `unit`, `timestamp`, and `stale`). It refreshes every ten minutes and returns stale cached data if the provider fails.

### `GET /silver-history`

Returns up to five valid daily closing-price points in the existing React widget format. It is cached for six hours and returns stale cached data if the provider fails.

```json
{
  "currency": "INR",
  "unit": "kg",
  "purity": 999,
  "data": [
    {
      "date": "2026-12-01",
      "timestamp": "2026-12-01T00:00:00.000Z",
      "price": 1234.5
    }
  ],
  "count": 1,
  "stale": false
}
```

## Not yet available

Authentication, products, categories, cart, wishlist, addresses, orders, payments, inventory, reviews, banners, and admin APIs are not represented as migrated endpoints. The inspected Express application does not implement them. See `MIGRATION_CHECKLIST.md` before treating any client-side/demo behavior as a backend feature.
