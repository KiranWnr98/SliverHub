import { Router } from 'express';

import {
  currentSilverRateController,
  retailSilverRateController,
  silverHistoryController,
} from '../controllers/silver-rates.controller.js';
import type {
  SilverHistoryProvider,
  SilverRatesProvider,
} from '../services/contracts.js';

export function silverRatesRoutes(
  rates: SilverRatesProvider,
  history: SilverHistoryProvider,
): Router {
  const router = Router();
  router.get('/silver-rate', currentSilverRateController(rates));
  router.get('/silver-rate/retail', retailSilverRateController(rates));
  router.get('/silver-history', silverHistoryController(history));
  return router;
}
