import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { App } from 'supertest/types.js';
import { AppModule } from './../src/app.module.js';
import { DatabaseService } from './../src/database/database.service.js';
import { SilverHistoryService } from './../src/silver-rates/silver-history.service.js';
import { SilverRatesService } from './../src/silver-rates/silver-rates.service.js';

describe('SilverHub API (e2e)', () => {
  let app: INestApplication<App>;

  beforeEach(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    })
      .overrideProvider(DatabaseService)
      .useValue({
        query: vi.fn().mockResolvedValue({ rows: [{ '?column?': 1 }] }),
      })
      .overrideProvider(SilverRatesService)
      .useValue({
        getCurrentRate: vi.fn().mockResolvedValue({
          statusCode: 200,
          body: {
            price: 1234.5,
            timestamp: '2026-12-01T00:00:00Z',
            stale: false,
          },
        }),
        getRetailRate: vi.fn().mockResolvedValue({
          statusCode: 200,
          body: {
            price: 1674.5,
            pricePerGram: 1.6745,
            price999PerGram: 1.2345,
            purity: 999,
            currency: 'INR',
            unit: 'kg',
            timestamp: '2026-12-01T00:00:00Z',
            stale: false,
          },
        }),
      })
      .overrideProvider(SilverHistoryService)
      .useValue({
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
                price: 1674.5,
              },
            ],
            count: 1,
            stale: false,
          },
        }),
      })
      .compile();

    app = moduleFixture.createNestApplication();
    app.setGlobalPrefix('api');
    await app.init();
  });

  it('preserves the database health endpoint and response contract', () => {
    return request(app.getHttpServer()).get('/api/health').expect(200).expect({
      status: 'ok',
      api: 'ok',
      database: 'connected',
    });
  });

  it('serves the current silver quote route', () => {
    return request(app.getHttpServer())
      .get('/api/silver-rate')
      .expect(200)
      .expect({
        price: 1234.5,
        timestamp: '2026-12-01T00:00:00Z',
        stale: false,
      });
  });

  it('serves the React-compatible retail quote and history routes', async () => {
    await request(app.getHttpServer())
      .get('/api/silver-rate/retail')
      .expect(200)
      .expect((response) => {
        expect(response.body.pricePerGram).toBe(1.6745);
        expect(response.body.purity).toBe(999);
      });

    await request(app.getHttpServer())
      .get('/api/silver-history')
      .expect(200)
      .expect((response) => {
        expect(response.body.count).toBe(1);
        expect(response.body.data[0].date).toBe('2026-12-01');
      });
  });

  afterEach(async () => {
    await app.close();
  });
});
