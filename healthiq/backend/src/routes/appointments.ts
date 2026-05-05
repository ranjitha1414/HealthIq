import { Router, type Request, type Response, type NextFunction } from 'express';
import { prisma } from '../lib/prisma.js';
import { requireAuth, requirePatientAccess } from '../middleware/requireAuth.js';

const router = Router();

router.get(
  '/:id/appointments',
  requireAuth,
  requirePatientAccess,
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const appts = await prisma.appointment.findMany({
        where: { patientId: req.params.id },
        orderBy: { date: 'asc' },
      });
      res.json(
        appts.map((a) => ({
          id: a.id,
          date: a.date.toISOString().slice(0, 10),
          time: a.time,
          with: a.with,
          type: a.type,
          modality: a.modality,
          status: a.status,
        }))
      );
    } catch (e) {
      next(e);
    }
  }
);

router.get(
  '/:id/care-team',
  requireAuth,
  requirePatientAccess,
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const team = await prisma.careTeamMember.findMany({
        where: { patientId: req.params.id },
        orderBy: { name: 'asc' },
      });
      res.json(team.map((m) => ({ name: m.name, role: m.role, phone: m.phone, email: m.email })));
    } catch (e) {
      next(e);
    }
  }
);

export default router;
