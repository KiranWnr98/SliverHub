import type { RequestHandler } from 'express';

import type {
  SilverHistoryProvider,
  SilverRatesProvider,
} from '../services/contracts.js';

export function currentSilverRateController(
  service: SilverRatesProvider,
): RequestHandler {
  return async (_request, response, next) => {
    try {
      const result = await service.getCurrentRate();
      response.status(result.statusCode).json(result.body);
    } catch (error) {
      next(error);
    }
  };
}

export function retailSilverRateController(
  service: SilverRatesProvider,
): RequestHandler {
  return async (_request, response, next) => {
    try {
      const result = await service.getRetailRate();
      response.status(result.statusCode).json(result.body);
    } catch (error) {
      next(error);
    }
  };
}

export function silverHistoryController(
  service: SilverHistoryProvider,
): RequestHandler {
  return async (_request, response, next) => {
    try {
      const result = await service.getHistory();
      response.status(result.statusCode).json(result.body);
    } catch (error) {
      next(error);
    }
  };
}
