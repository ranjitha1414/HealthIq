import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import rateLimit from 'express-rate-limit';
import swaggerUi from 'swagger-ui-express';
import swaggerJsdoc from 'swagger-jsdoc';

import { env } from './lib/env.js';
import { errorHandler } from './middleware/errorHandler.js';
import { auditLog } from './middleware/auditLog.js';
import { requestLoggingMiddleware } from './middleware/monitoring.js';

import authRoutes from './routes/auth.js';
import patientsRoute from './routes/patients.js';
import vitalsRoute from './routes/vitals.js';
import labsRoute from './routes/labs.js';
import medicationsRoute from './routes/medications.js';
import riskRoute from './routes/risk.js';
import appointmentsRoute from './routes/appointments.js';
import aiRoute from './routes/ai.js';
import auditRoute from './routes/audit.js';
import healthRoute from './routes/health.js';

const app = express();

// trust the first proxy (Render/Vercel/Fly) so req.ip is the real client IP
app.set('trust proxy', 1);

app.use(helmet());
app.use(cors({ origin: env.CORS_ORIGIN, credentials: true }));
app.use(express.json({ limit: '1mb' }));
app.use(morgan(env.NODE_ENV === 'development' ? 'dev' : 'combined'));
app.use(requestLoggingMiddleware);

// rate limit auth endpoints to slow down brute-force attacks
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 20, // 20 login/register attempts per IP per 15 min
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many auth attempts, try again in 15 minutes' },
});

// hooked-in audit middleware writes to AuditLog after each response
app.use(auditLog);

app.get('/', (_req, res) => res.redirect('/api/health'));

// OpenAPI / Swagger docs at /api/docs
const swaggerSpec = swaggerJsdoc({
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'HealthIQ API',
      version: '1.0.0',
      description: 'AI-powered personal health & clinical dashboard. JWT-protected REST API.',
    },
    servers: [{ url: 'http://localhost:4000' }],
    components: {
      securitySchemes: {
        bearerAuth: { type: 'http', scheme: 'bearer', bearerFormat: 'JWT' },
      },
    },
  },
  apis: ['./src/routes/*.ts'],
});
app.use('/api/docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));

app.use('/api/auth', authLimiter, authRoutes);
app.use('/api/patients', patientsRoute);
app.use('/api/patients', vitalsRoute);
app.use('/api/patients', labsRoute);
app.use('/api/patients', medicationsRoute);
app.use('/api/patients', riskRoute);
app.use('/api/patients', appointmentsRoute);
app.use('/api/ai', aiRoute);
app.use('/api/audit', auditRoute);
app.use('/api/health', healthRoute);
app.use('/api/audit', auditRoute);

app.use('/api', (_req, res) => res.status(404).json({ error: 'Not found' }));

app.use(errorHandler);

// only listen if invoked directly (so tests can import the app)
const isMain = import.meta.url === `file://${process.argv[1]}`;
if (isMain) {
  app.listen(env.PORT, () => {
    console.log(`HealthIQ backend listening on http://localhost:${env.PORT}`);
    console.log(`API docs at        http://localhost:${env.PORT}/api/docs`);
  });
}

export default app;
