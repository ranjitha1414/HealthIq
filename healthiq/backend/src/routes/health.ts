import { Router, type Request, type Response, type NextFunction } from 'express';
import { requireAuth } from '../middleware/requireAuth.js';
import { getMetrics } from '../middleware/monitoring.js';

const router = Router();

/**
 * GET /api/health/metrics - Returns application health and performance metrics
 * Only accessible to ADMIN users
 */
router.get('/metrics', requireAuth, (req: Request, res: Response, next: NextFunction) => {
  try {
    const user = req.user;
    if (user?.role !== 'ADMIN') {
      res.status(403).json({ error: 'Metrics endpoint requires ADMIN role' });
      return;
    }

    const metrics = getMetrics();
    res.json({
      timestamp: new Date().toISOString(),
      uptime: process.uptime(),
      memory: {
        used: Math.round(process.memoryUsage().heapUsed / 1024 / 1024),
        total: Math.round(process.memoryUsage().heapTotal / 1024 / 1024),
      },
      requests: metrics,
      environment: process.env.NODE_ENV,
    });
  } catch (e) {
    next(e);
  }
});

/**
 * GET /api/health/status - Simple health check
 */
router.get('/status', (_req: Request, res: Response) => {
  res.json({
    status: 'healthy',
    timestamp: new Date().toISOString(),
  });
});

export default router;
