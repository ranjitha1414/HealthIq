import { Router, type Request, type Response, type NextFunction } from 'express';
import { prisma } from '../lib/prisma.js';
import { requireAuth, requirePatientAccess } from '../middleware/requireAuth.js';

const router = Router();

router.get(
  '/:id/medications',
  requireAuth,
  requirePatientAccess,
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const meds = await prisma.medication.findMany({
        where: { patientId: req.params.id },
        orderBy: { name: 'asc' },
      });
      res.json(
        meds.map((m) => ({
          name: m.name,
          dose: m.dose,
          frequency: m.frequency,
          indication: m.indication,
          adherencePct: m.adherencePct,
          refillDate: m.refillDate.toISOString().slice(0, 10),
          interactionRisk: m.interactionRisk,
        }))
      );
    } catch (e) {
      next(e);
    }
  }
);

export default router;
