import { Router, type Request, type Response, type NextFunction } from 'express';
import { prisma } from '../lib/prisma.js';
import { requireAuth, requirePatientAccess } from '../middleware/requireAuth.js';

const router = Router();

router.get(
  '/:id/labs',
  requireAuth,
  requirePatientAccess,
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const panel = await prisma.labPanel.findUnique({
        where: { patientId: req.params.id },
        include: { results: true },
      });
      if (!panel) {
        res.status(404).json({ error: 'No labs for patient' });
        return;
      }
      res.json({
        panelDate: panel.panelDate.toISOString().slice(0, 10),
        results: panel.results.map((r) => ({
          name: r.name,
          value: r.value,
          unit: r.unit,
          refRange: r.refRange,
          flag: r.flag,
        })),
      });
    } catch (e) {
      next(e);
    }
  }
);

export default router;
