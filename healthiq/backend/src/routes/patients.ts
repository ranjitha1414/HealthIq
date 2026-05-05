import { Router, type Request, type Response, type NextFunction } from 'express';
import type { Patient } from '@prisma/client';
import { prisma } from '../lib/prisma.js';
import { requireAuth, requireRole, requirePatientAccess } from '../middleware/requireAuth.js';

const router = Router();

// SQLite-side arrays come back as JSON-encoded strings. Decode safely.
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

function shapePatient(p: Patient) {
  return {
    ...p,
    primaryConditions: parseStringArray(p.primaryConditions),
    allergies: parseStringArray(p.allergies),
  };
}

// GET /api/patients — clinicians only
router.get(
  '/',
  requireAuth,
  requireRole('CLINICIAN', 'ADMIN'),
  async (_req: Request, res: Response, next: NextFunction) => {
    try {
      const patients = await prisma.patient.findMany({ orderBy: { name: 'asc' } });
      res.json(patients.map(shapePatient));
    } catch (e) {
      next(e);
    }
  }
);

// GET /api/patients/:id — patient (own) or clinician (any)
router.get(
  '/:id',
  requireAuth,
  requirePatientAccess,
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const patient = await prisma.patient.findUnique({ where: { id: req.params.id } });
      if (!patient) {
        res.status(404).json({ error: 'Patient not found' });
        return;
      }
      res.json(shapePatient(patient));
    } catch (e) {
      next(e);
    }
  }
);

export default router;
