import { ConfigService } from '@nestjs/config';
import { SilverRatesService } from './silver-rates.service.js';

describe('SilverRatesService', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it('returns the upstream rate and sends the API key only to the provider', async () => {
    const fetch = vi.fn().mockResolvedValue(
      new Response(
        JSON.stringify({
          data: { XAG: { price: 1234.5, timestamp: '2026-12-01T00:00:00Z' } },
        }),
        { status: 200 },
      ),
    );
    vi.stubGlobal('fetch', fetch);
    const service = new SilverRatesService(
      new ConfigService({ metalchartsApiKey: 'private-test-key' }),
    );

    await expect(service.getCurrentRate()).resolves.toEqual({
      statusCode: 200,
      body: {
        price: 1234.5,
        timestamp: '2026-12-01T00:00:00Z',
        stale: false,
      },
    });
    expect(fetch).toHaveBeenCalledWith(
      'https://api.metalcharts.org/v1/prices?symbols=XAG&currency=INR&unit=kg',
      expect.objectContaining({
        headers: { Authorization: 'Bearer private-test-key' },
      }),
    );
  });

  it('preserves the frontend retail quote shape', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue(
        new Response(
          JSON.stringify({
            success: true,
            data: { XAG: { price: 1 } },
          }),
          { status: 200 },
        ),
      ),
    );
    const service = new SilverRatesService(
      new ConfigService({ metalchartsApiKey: 'private-test-key' }),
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

  it('uses the retail cache and marks it stale after a failed refresh', async () => {
    const clock = vi.spyOn(Date, 'now').mockReturnValue(1_000_000_000);
    const fetch = vi
      .fn()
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
    vi.stubGlobal('fetch', fetch);
    const service = new SilverRatesService(
      new ConfigService({ metalchartsApiKey: 'private-test-key' }),
    );

    await service.getRetailRate();
    await service.getRetailRate();
    expect(fetch).toHaveBeenCalledTimes(1);

    clock.mockReturnValue(1_000_000_000 + 10 * 60 * 1000 + 1);
    await expect(service.getRetailRate()).resolves.toMatchObject({
      statusCode: 200,
      body: { pricePerGram: 1.35736, stale: true },
    });
    expect(fetch).toHaveBeenCalledTimes(2);
  });

  it('serves a cached rate as stale when a later provider request fails', async () => {
    const clock = vi.spyOn(Date, 'now').mockReturnValue(1_000_000_000);
    const fetch = vi
      .fn()
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ data: { XAG: { price: 1250 } } }), {
          status: 200,
        }),
      )
      .mockResolvedValueOnce(new Response('', { status: 502 }));
    vi.stubGlobal('fetch', fetch);
    const service = new SilverRatesService(
      new ConfigService({ metalchartsApiKey: 'private-test-key' }),
    );

    await service.getCurrentRate();
    clock.mockReturnValue(1_000_000_000 + 4 * 60 * 60 * 1000 + 1);
    await expect(service.getCurrentRate()).resolves.toEqual({
      statusCode: 200,
      body: { price: 1250, stale: true },
    });
  });

  it('returns the established unavailable response without an API key', async () => {
    const fetch = vi.fn();
    vi.stubGlobal('fetch', fetch);
    const service = new SilverRatesService(new ConfigService({}));

    await expect(service.getCurrentRate()).resolves.toEqual({
      statusCode: 503,
      body: { error: 'Silver rate currently unavailable' },
    });
    expect(fetch).not.toHaveBeenCalled();
  });
});
