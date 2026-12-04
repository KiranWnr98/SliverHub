import cors from 'cors';
import express, { Router, type Express } from 'express';
import rateLimit from 'express-rate-limit';
import helmet from 'helmet';

import type { AppConfig } from './config/env.js';
import { errorHandler } from './middleware/error-handler.js';
import { notFoundHandler } from './middleware/not-found.js';
import type {
  HealthChecker,
  SilverHistoryProvider,
  SilverRatesProvider,
} from './services/contracts.js';
import { healthRoutes } from './routes/health.routes.js';
import { silverRatesRoutes } from './routes/silver-rates.routes.js';

export interface AppDependencies {
  config: Pick<AppConfig, 'corsOrigins'>;
  healthService: HealthChecker;
  silverRatesService: SilverRatesProvider;
  silverHistoryService: SilverHistoryProvider;
}

export function createApp(dependencies: AppDependencies): Express {
  const app = express();
  const apiRoutes = Router();

  app.use(helmet());
  app.use(
    '/api',
    rateLimit({
      windowMs: 15 * 60 * 1000,
      limit: 100,
      standardHeaders: 'draft-8',
      legacyHeaders: false,
    }),
  );
  app.use(cors({ origin: dependencies.config.corsOrigins }));
  app.use(express.json({ limit: '100kb' }));
  app.use(express.urlencoded({ extended: true, limit: '100kb' }));

  apiRoutes.use('/health', healthRoutes(dependencies.healthService));
  apiRoutes.use(
    silverRatesRoutes(
      dependencies.silverRatesService,
      dependencies.silverHistoryService,
    ),
  );
  app.use('/api', apiRoutes);
  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
