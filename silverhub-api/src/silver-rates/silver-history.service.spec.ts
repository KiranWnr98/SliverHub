import { ConfigService } from '@nestjs/config';
import { SilverHistoryService } from './silver-history.service.js';

describe('SilverHistoryService', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('returns the latest five valid history points in the existing UI shape', async () => {
    const fetch = vi.fn().mockResolvedValue(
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
    vi.stubGlobal('fetch', fetch);
    const service = new SilverHistoryService(
      new ConfigService({ metalchartsApiKey: 'private-test-key' }),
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
    expect(fetch).toHaveBeenCalledWith(
      expect.stringContaining('https://api.metalcharts.org/v1/history/XAG?'),
      expect.objectContaining({
        headers: {
          Authorization: 'Bearer private-test-key',
          Accept: 'application/json',
        },
      }),
    );
  });

  it('returns 503 when the provider key and cached prices are unavailable', async () => {
    const fetch = vi.fn();
    vi.stubGlobal('fetch', fetch);
    const service = new SilverHistoryService(new ConfigService({}));

    await expect(service.getHistory()).resolves.toEqual({
      statusCode: 503,
      body: { error: 'Historical silver prices unavailable' },
    });
    expect(fetch).not.toHaveBeenCalled();
  });
});
