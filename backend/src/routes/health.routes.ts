import { Router } from 'express';

import { healthController } from '../controllers/health.controller.js';
import type { HealthChecker } from '../services/contracts.js';

export function healthRoutes(service: HealthChecker): Router {
  const router = Router();
  router.get('/', healthController(service));
  return router;
}
