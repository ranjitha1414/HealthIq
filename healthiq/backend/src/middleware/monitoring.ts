/**
 * Request monitoring and structured logging for observability.
 */
import { type Request, type Response, type NextFunction } from 'express';

interface LogEntry {
  timestamp: string;
  method: string;
  path: string;
  statusCode: number;
  duration: number;
  userId?: string;
  error?: string;
}

const logs: LogEntry[] = [];

export function requestLoggingMiddleware(req: Request, res: Response, next: NextFunction): void {
  const startTime = Date.now();

  res.on('finish', () => {
    const duration = Date.now() - startTime;
    const logEntry: LogEntry = {
      timestamp: new Date().toISOString(),
      method: req.method,
      path: req.path,
      statusCode: res.statusCode,
      duration,
      userId: req.user?.sub,
    };

    logs.push(logEntry);

    // Keep only last 1000 logs in memory
    if (logs.length > 1000) {
      logs.shift();
    }

    // Log slow requests (> 1s)
    if (duration > 1000) {
      console.warn(`[SLOW] ${req.method} ${req.path} took ${duration}ms (${res.statusCode})`);
    }

    // Log errors
    if (res.statusCode >= 400) {
      console.error(`[ERROR] ${req.method} ${req.path} returned ${res.statusCode}`);
    }
  });

  next();
}

export function getMetrics() {
  const totalRequests = logs.length;
  const avgDuration =
    logs.length > 0 ? logs.reduce((sum, l) => sum + l.duration, 0) / logs.length : 0;
  const errorCount = logs.filter((l) => l.statusCode >= 400).length;
  const slowCount = logs.filter((l) => l.duration > 1000).length;

  return {
    totalRequests,
    avgDuration: Math.round(avgDuration),
    errorCount,
    slowCount,
    lastRequests: logs.slice(-10),
  };
}

export function clearLogs() {
  logs.length = 0;
}
