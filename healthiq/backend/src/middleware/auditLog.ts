import type { Request, Response, NextFunction } from 'express';
import { prisma } from '../lib/prisma.js';

/**
 * Records every authenticated request hitting /api/patients/* (or the audit
 * endpoint itself) into AuditLog. This is fire-and-forget — we don't block
 * the response on the write, and any failure is logged but never thrown.
 */
export function auditLog(req: Request, res: Response, next: NextFunction): void {
  res.on('finish', () => {
    const user = req.user;
    if (!user) return;
    if (!req.path.includes('/patients') && !req.path.includes('/audit')) return;

    // pull patient id from the URL pattern /api/patients/:id/...
    const m = req.originalUrl.match(/\/patients\/([^/?]+)/);
    const patientId = m?.[1] ?? null;

    prisma.auditLog
      .create({
        data: {
          userId: user.sub,
          userEmail: user.email,
          userRole: user.role,
          method: req.method,
          path: req.originalUrl,
          patientId,
          status: res.statusCode,
          ip: (req.ip || req.socket.remoteAddress || '').toString(),
          userAgent: req.get('user-agent') || '',
        },
      })
      .catch((e: unknown) => {
        // never crash because audit logging failed
        console.warn('Audit log write failed:', (e as Error).message);
      });
  });
  next();
}
