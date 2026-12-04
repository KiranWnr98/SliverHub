import type { RequestHandler } from 'express';

import type { HealthChecker } from '../services/contracts.js';

export function healthController(service: HealthChecker): RequestHandler {
  return async (_request, response, next) => {
    try {
      const result = await service.check();
      response.status(result.status === 'ok' ? 200 : 503).json(result);
    } catch (error) {
      next(error);
    }
  };
}
