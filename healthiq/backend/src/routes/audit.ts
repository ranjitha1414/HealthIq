import { Router, type Request, type Response, type NextFunction } from 'express';
import { prisma } from '../lib/prisma.js';
import { requireAuth, requireRole } from '../middleware/requireAuth.js';

const router = Router();

// GET /api/audit — clinicians + admins only. Returns recent audit trail.
router.get(
  '/',
  requireAuth,
  requireRole('CLINICIAN', 'ADMIN'),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const limit = Math.min(Number(req.query.limit) || 100, 500);
      const logs = await prisma.auditLog.findMany({
        orderBy: { createdAt: 'desc' },
        take: limit,
      });
      res.json(
        logs.map((l) => ({
          id: l.id,
          at: l.createdAt.toISOString(),
          user: { id: l.userId, email: l.userEmail, role: l.userRole },
          method: l.method,
          path: l.path,
          patientId: l.patientId,
          status: l.status,
          ip: l.ip,
          userAgent: l.userAgent,
        }))
      );
    } catch (e) {
      next(e);
    }
  }
);

export default router;
