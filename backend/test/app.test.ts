import request from 'supertest';
import { describe, expect, it, vi } from 'vitest';

import { createApp } from '../src/app.js';
import type { AppDependencies } from '../src/app.js';
import type {
  HealthChecker,
  SilverHistoryProvider,
  SilverRatesProvider,
} from '../src/services/contracts.js';

const healthy: HealthChecker = {
  check: vi.fn().mockResolvedValue({
    status: 'ok',
    api: 'ok',
    database: 'connected',
  }),
};

const rates: SilverRatesProvider = {
  getCurrentRate: vi.fn().mockResolvedValue({
    statusCode: 200,
    body: { price: 1234.5, stale: false },
  }),
  getRetailRate: vi.fn().mockResolvedValue({
    statusCode: 200,
    body: {
      price: 1357.36,
      pricePerGram: 1.35736,
      price999PerGram: 1,
      purity: 999,
      currency: 'INR',
      unit: 'kg',
      stale: false,
    },
  }),
};

const history: SilverHistoryProvider = {
  getHistory: vi.fn().mockResolvedValue({
    statusCode: 200,
    body: {
      currency: 'INR',
      unit: 'kg',
      purity: 999,
      data: [
        {
          date: '2026-12-01',
          timestamp: '2026-12-01T00:00:00.000Z',
          price: 1234.5,
        },
      ],
      count: 1,
      stale: false,
    },
  }),
};

function makeApp(overrides: Partial<AppDependencies> = {}) {
  const dependencies: AppDependencies = {
    config: { corsOrigins: ['http://localhost:5173'] },
    healthService: healthy,
    silverRatesService: rates,
    silverHistoryService: history,
    ...overrides,
  };
  return createApp(dependencies);
}

describe('Express API endpoint compatibility', () => {
  it('serves the PostgreSQL health contract', async () => {
    await request(makeApp())
      .get('/api/health')
      .expect(200)
      .expect({
        status: 'ok',
        api: 'ok',
        database: 'connected',
      });
  });

  it('serves base and retail rate contracts at the existing paths', async () => {
    await request(makeApp())
      .get('/api/silver-rate')
      .expect(200)
      .expect({ price: 1234.5, stale: false });

    await request(makeApp())
      .get('/api/silver-rate/retail')
      .expect(200)
      .expect({
        price: 1357.36,
        pricePerGram: 1.35736,
        price999PerGram: 1,
        purity: 999,
        currency: 'INR',
        unit: 'kg',
        stale: false,
      });
  });

  it('serves the history response at the existing path', async () => {
    await request(makeApp())
      .get('/api/silver-history')
      .expect(200)
      .expect({
        currency: 'INR',
        unit: 'kg',
        purity: 999,
        data: [
          {
            date: '2026-12-01',
            timestamp: '2026-12-01T00:00:00.000Z',
            price: 1234.5,
          },
        ],
        count: 1,
        stale: false,
      });
  });

  it('preserves service failure statuses and JSON bodies', async () => {
    const unavailableRates: SilverRatesProvider = {
      getCurrentRate: vi.fn().mockResolvedValue({
        statusCode: 503,
        body: { error: 'Silver rate currently unavailable' },
      }),
      getRetailRate: vi.fn().mockResolvedValue({
        statusCode: 503,
        body: { error: 'Silver rate currently unavailable' },
      }),
    };
    const unavailableHistory: SilverHistoryProvider = {
      getHistory: vi.fn().mockResolvedValue({
        statusCode: 503,
        body: { error: 'Historical silver prices unavailable' },
      }),
    };

    await request(
      makeApp({
        silverRatesService: unavailableRates,
        silverHistoryService: unavailableHistory,
      }),
    )
      .get('/api/silver-rate')
      .expect(503)
      .expect({ error: 'Silver rate currently unavailable' });
    await request(
      makeApp({
        silverRatesService: unavailableRates,
        silverHistoryService: unavailableHistory,
      }),
    )
      .get('/api/silver-rate/retail')
      .expect(503)
      .expect({ error: 'Silver rate currently unavailable' });
    await request(
      makeApp({
        silverRatesService: unavailableRates,
        silverHistoryService: unavailableHistory,
      }),
    )
      .get('/api/silver-history')
      .expect(503)
      .expect({ error: 'Historical silver prices unavailable' });
  });

  it('retains the health failure status and production response shape', async () => {
    const failedHealth: HealthChecker = {
      check: vi.fn().mockResolvedValue({
        status: 'error',
        api: 'ok',
        database: 'disconnected',
      }),
    };

    await request(makeApp({ healthService: failedHealth }))
      .get('/api/health')
      .expect(503)
      .expect({
        status: 'error',
        api: 'ok',
        database: 'disconnected',
      });
  });

  it('keeps API 404 responses JSON-shaped and security headers enabled', async () => {
    const response = await request(makeApp())
      .get('/api/not-a-route')
      .expect(404)
      .expect({
        message: 'Cannot GET /api/not-a-route',
        error: 'Not Found',
        statusCode: 404,
      });

    expect(response.headers['x-content-type-options']).toBe('nosniff');
  });

  it('uses the Nest-compatible generic error response for unhandled failures', async () => {
    const logError = vi.spyOn(console, 'error').mockImplementation(() => {});
    const failedHealth: HealthChecker = {
      check: vi.fn().mockRejectedValue(new Error('internal detail')),
    };

    try {
      await request(makeApp({ healthService: failedHealth }))
        .get('/api/health')
        .expect(500)
        .expect({
          statusCode: 500,
          message: 'Internal server error',
        });
    } finally {
      logError.mockRestore();
    }
  });
});
