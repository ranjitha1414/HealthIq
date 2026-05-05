import { Router, type Request, type Response, type NextFunction } from 'express';
import type { VitalsPoint } from '@prisma/client';
import { prisma } from '../lib/prisma.js';
import { requireAuth, requirePatientAccess } from '../middleware/requireAuth.js';
import { logReadingSchema } from '../schemas/index.js';

const router = Router();

// GET /api/patients/:id/vitals
router.get(
  '/:id/vitals',
  requireAuth,
  requirePatientAccess,
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const [summary, series] = await Promise.all([
        prisma.vitalsSummary.findUnique({ where: { patientId: req.params.id } }),
        prisma.vitalsPoint.findMany({
          where: { patientId: req.params.id },
          orderBy: { date: 'asc' },
        }),
      ]);
      if (!summary) {
        res.status(404).json({ error: 'No vitals for patient' });
        return;
      }
      res.json({
        summary: {
          heartRate: {
            value: summary.heartRate,
            unit: summary.heartRateUnit,
            trend: summary.heartRateTrend,
          },
          bloodPressure: {
            value: summary.bloodPressure,
            unit: summary.bpUnit,
            trend: summary.bpTrend,
          },
          glucose: {
            value: summary.glucose,
            unit: summary.glucoseUnit,
            trend: summary.glucoseTrend,
          },
          spo2: { value: summary.spo2, unit: summary.spo2Unit, trend: summary.spo2Trend },
          sleep: { value: summary.sleep, unit: summary.sleepUnit, trend: summary.sleepTrend },
          steps: { value: summary.steps, unit: summary.stepsUnit, trend: summary.stepsTrend },
        },
        series: series.map((p) => ({
          date: p.date.toISOString().slice(0, 10),
          hr: p.hr,
          systolic: p.systolic,
          diastolic: p.diastolic,
          glucose: p.glucose,
          steps: p.steps,
          sleepHrs: p.sleepHrs,
        })),
      });
    } catch (e) {
      next(e);
    }
  }
);

// POST /api/patients/:id/vitals/log — quick add a reading
// Inserts a VitalsPoint and updates VitalsSummary (latest value wins).
router.post(
  '/:id/vitals/log',
  requireAuth,
  requirePatientAccess,
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const body = logReadingSchema.parse(req.body);
      const patientId = req.params.id;
      const date = body.date ? new Date(body.date) : new Date();

      // make sure the patient exists
      const exists = await prisma.patient.findUnique({
        where: { id: patientId },
        select: { id: true },
      });
      if (!exists) {
        res.status(404).json({ error: 'Patient not found' });
        return;
      }

      // get most-recent point so we can fill in missing fields (so the chart isn't gappy)
      const latest: VitalsPoint | null = await prisma.vitalsPoint.findFirst({
        where: { patientId },
        orderBy: { date: 'desc' },
      });

      const point = await prisma.vitalsPoint.create({
        data: {
          patientId: patientId!,
          date,
          hr: body.hr ?? latest?.hr ?? 70,
          systolic: body.systolic ?? latest?.systolic ?? 120,
          diastolic: body.diastolic ?? latest?.diastolic ?? 80,
          glucose: body.glucose ?? latest?.glucose ?? 100,
          steps: body.steps ?? latest?.steps ?? 0,
          sleepHrs: body.sleepHrs ?? latest?.sleepHrs ?? 7,
        },
      });

      // update summary card values (latest wins)
      const existingSummary = await prisma.vitalsSummary.findUnique({ where: { patientId } });
      const newBp = body.systolic && body.diastolic ? `${body.systolic}/${body.diastolic}` : null;
      if (existingSummary) {
        await prisma.vitalsSummary.update({
          where: { patientId },
          data: {
            heartRate: body.hr ?? existingSummary.heartRate,
            bloodPressure: newBp ?? existingSummary.bloodPressure,
            glucose: body.glucose ?? existingSummary.glucose,
            sleep: body.sleepHrs ?? existingSummary.sleep,
            steps: body.steps ?? existingSummary.steps,
          },
        });
      }

      res.status(201).json({ ok: true, point });
    } catch (e) {
      next(e);
    }
  }
);

export default router;
