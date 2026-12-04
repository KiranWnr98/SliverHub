import { describe, expect, it, vi } from 'vitest';

import { HealthService } from '../src/services/health.service.js';
import { SilverHistoryService } from '../src/services/silver-history.service.js';
import { SilverRatesService } from '../src/services/silver-rates.service.js';

describe('HealthService', () => {
  it('checks PostgreSQL using the existing read-only query', async () => {
    const database = {
      query: vi.fn().mockResolvedValue({ rows: [{ '?column?': 1 }] }),
    };
    const service = new HealthService(database, 'test', { error: vi.fn() });

    await expect(service.check()).resolves.toEqual({
      status: 'ok',
      api: 'ok',
      database: 'connected',
    });
    expect(database.query).toHaveBeenCalledWith('SELECT 1');
  });

  it('omits database error details in production', async () => {
    const service = new HealthService(
      {
        query: vi.fn().mockRejectedValue(new Error('connection refused')),
      },
      'production',
      { error: vi.fn() },
    );

    await expect(service.check()).resolves.toEqual({
      status: 'error',
      api: 'ok',
      database: 'disconnected',
    });
  });
});

describe('SilverRatesService', () => {
  it('returns the upstream rate with the original response shape', async () => {
    const fetcher = vi.fn<typeof fetch>().mockResolvedValue(
      new Response(
        JSON.stringify({
          data: {
            XAG: {
              price: 1234.5,
              timestamp: '2026-12-01T00:00:00Z',
            },
          },
        }),
        { status: 200 },
      ),
    );
    const service = new SilverRatesService(
      'private-test-key',
      fetcher,
      { error: vi.fn() },
    );

    await expect(service.getCurrentRate()).resolves.toEqual({
      statusCode: 200,
      body: {
        price: 1234.5,
        timestamp: '2026-12-01T00:00:00Z',
        stale: false,
      },
    });
    expect(fetcher).toHaveBeenCalledWith(
      'https://api.metalcharts.org/v1/prices?symbols=XAG&currency=INR&unit=kg',
      expect.objectContaining({
        headers: { Authorization: 'Bearer private-test-key' },
      }),
    );
  });

  it('applies the retail adjustment and preserves the frontend fields', async () => {
    const fetcher = vi.fn<typeof fetch>().mockResolvedValue(
      new Response(
        JSON.stringify({
          success: true,
          data: { XAG: { price: 1 } },
        }),
        { status: 200 },
      ),
    );
    const service = new SilverRatesService(
      'private-test-key',
      fetcher,
      { error: vi.fn() },
    );

    await expect(service.getRetailRate()).resolves.toEqual({
      statusCode: 200,
      body: {
        price: 1357.36,
        pricePerGram: 1.35736,
        price999PerGram: 1,
        purity: 999,
        currency: 'INR',
        unit: 'kg',
        timestamp: undefined,
        stale: false,
      },
    });
  });

  it('returns the established 503 response when there is no provider key', async () => {
    const fetcher = vi.fn<typeof fetch>();
    const service = new SilverRatesService('', fetcher, { error: vi.fn() });

    await expect(service.getCurrentRate()).resolves.toEqual({
      statusCode: 503,
      body: { error: 'Silver rate currently unavailable' },
    });
    expect(fetcher).not.toHaveBeenCalled();
  });

  it('serves cached retail pricing as stale after an upstream failure', async () => {
    const clock = vi.spyOn(Date, 'now').mockReturnValue(1_000_000_000);
    const fetcher = vi
      .fn<typeof fetch>()
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            success: true,
            data: { XAG: { price: 1 } },
          }),
          { status: 200 },
        ),
      )
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ message: 'unavailable' }), {
          status: 502,
        }),
      );
    const service = new SilverRatesService(
      'private-test-key',
      fetcher,
      { error: vi.fn() },
    );

    await service.getRetailRate();
    clock.mockReturnValue(1_000_000_000 + 10 * 60 * 1000 + 1);
    await expect(service.getRetailRate()).resolves.toMatchObject({
      statusCode: 200,
      body: { pricePerGram: 1.35736, stale: true },
    });
    expect(fetcher).toHaveBeenCalledTimes(2);
    clock.mockRestore();
  });
});

describe('SilverHistoryService', () => {
  it('returns the latest five valid history points in the existing UI shape', async () => {
    const fetcher = vi.fn<typeof fetch>().mockResolvedValue(
      new Response(
        JSON.stringify({
          data: Array.from({ length: 7 }, (_, index) => ({
            timestamp: `2026-11-${String(index + 1).padStart(2, '0')}T00:00:00Z`,
            close: 100 + index,
          })),
        }),
        { status: 200 },
      ),
    );
    const service = new SilverHistoryService(
      'private-test-key',
      fetcher,
      { error: vi.fn() },
    );

    const result = await service.getHistory();
    expect(result.statusCode).toBe(200);
    if (result.statusCode !== 200) {
      throw new Error('Expected historical silver prices');
    }
    expect(result.body).toMatchObject({
      currency: 'INR',
      unit: 'kg',
      purity: 999,
      count: 5,
      stale: false,
    });
    expect(result.body.data).toHaveLength(5);
    expect(result.body.data[0]).toEqual({
      date: '2026-11-03',
      timestamp: '2026-11-03T00:00:00.000Z',
      price: 102 * 1.35736,
    });
    expect(fetcher).toHaveBeenCalledWith(
      expect.stringContaining('https://api.metalcharts.org/v1/history/XAG?'),
      expect.objectContaining({
        headers: {
          Authorization: 'Bearer private-test-key',
          Accept: 'application/json',
        },
      }),
    );
  });

  it('returns 503 when neither provider data nor cached history is available', async () => {
    const service = new SilverHistoryService('', vi.fn<typeof fetch>(), {
      error: vi.fn(),
    });

    await expect(service.getHistory()).resolves.toEqual({
      statusCode: 503,
      body: { error: 'Historical silver prices unavailable' },
    });
  });
});
