// vitest setup — load env defaults so tests don't need a .env
process.env.JWT_SECRET = process.env.JWT_SECRET || 'test-secret-please-only-for-tests-1234567890';
process.env.JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '1h';
process.env.DATABASE_URL = process.env.DATABASE_URL || 'file:./test.db';
process.env.NODE_ENV = 'test';
process.env.CORS_ORIGIN = 'http://localhost:5173';
