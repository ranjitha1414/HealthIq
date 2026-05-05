import { Router, type Request, type Response, type NextFunction } from 'express';
import type { RiskScore } from '@prisma/client';
import { prisma } from '../lib/prisma.js';
import { requireAuth, requirePatientAccess } from '../middleware/requireAuth.js';

const router = Router();

function parseStringArray(v: unknown): string[] {
  if (Array.isArray(v)) return v as string[];
  if (typeof v !== 'string' || v.length === 0) return [];
  try {
    const parsed = JSON.parse(v);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

router.get(
  '/:id/risk',
  requireAuth,
  requirePatientAccess,
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const profile = await prisma.riskProfile.findUnique({
        where: { patientId: req.params.id },
        include: { scores: { orderBy: { position: 'asc' } } },
      });
      if (!profile) {
        res.status(404).json({ error: 'No risk profile for patient' });
        return;
      }
      res.json({
        summary: profile.summary,
        scores: profile.scores.map((s: RiskScore) => ({
          name: s.name,
          value: s.value,
          unit: s.unit,
          level: s.level,
          drivers: parseStringArray(s.drivers),
        })),
      });
    } catch (e) {
      next(e);
    }
  }
);

export default router;
