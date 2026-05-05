import { describe, it, expect } from 'vitest';
import { loginSchema, registerSchema, logReadingSchema } from '../src/schemas/index.js';

describe('Zod input validation', () => {
  describe('loginSchema', () => {
    it('accepts a valid login', () => {
      const r = loginSchema.safeParse({ email: 'alice@example.com', password: 'hunter2' });
      expect(r.success).toBe(true);
    });
    it('rejects malformed email', () => {
      const r = loginSchema.safeParse({ email: 'not-email', password: 'hunter2' });
      expect(r.success).toBe(false);
    });
    it('rejects empty password', () => {
      const r = loginSchema.safeParse({ email: 'alice@example.com', password: '' });
      expect(r.success).toBe(false);
    });
  });

  describe('registerSchema', () => {
    it('accepts a valid clinician registration', () => {
      const r = registerSchema.safeParse({
        email: 'doc@x.com',
        password: 'longenoughpw',
        name: 'Doc',
        role: 'CLINICIAN',
      });
      expect(r.success).toBe(true);
    });
    it('rejects short passwords', () => {
      const r = registerSchema.safeParse({
        email: 'doc@x.com',
        password: 'short',
        name: 'Doc',
      });
      expect(r.success).toBe(false);
    });
    it('defaults role to CLINICIAN when omitted', () => {
      const r = registerSchema.safeParse({
        email: 'doc@x.com',
        password: 'longenoughpw',
        name: 'Doc',
      });
      expect(r.success).toBe(true);
      if (r.success) expect(r.data.role).toBe('CLINICIAN');
    });
  });

  describe('logReadingSchema', () => {
    it('accepts a single reading field', () => {
      const r = logReadingSchema.safeParse({ glucose: 110 });
      expect(r.success).toBe(true);
    });
    it('rejects when no fields are provided', () => {
      const r = logReadingSchema.safeParse({});
      expect(r.success).toBe(false);
    });
    it('rejects out-of-range BP', () => {
      const r = logReadingSchema.safeParse({ systolic: 999 });
      expect(r.success).toBe(false);
    });
    it('coerces stringy numbers from form input', () => {
      const r = logReadingSchema.safeParse({ glucose: '110' });
      expect(r.success).toBe(true);
      if (r.success) expect(r.data.glucose).toBe(110);
    });
  });
});
