import { describe, it, expect } from 'vitest';
import { hashPassword, verifyPassword, signToken, verifyToken } from '../src/lib/auth.js';

describe('auth helpers', () => {
  it('hashes a password to a string different from the input', async () => {
    const hash = await hashPassword('hunter2');
    expect(hash).toBeTypeOf('string');
    expect(hash).not.toBe('hunter2');
    expect(hash.length).toBeGreaterThan(20);
  });

  it('verifies a correct password against its hash', async () => {
    const hash = await hashPassword('hunter2');
    expect(await verifyPassword('hunter2', hash)).toBe(true);
  });

  it('rejects an incorrect password', async () => {
    const hash = await hashPassword('hunter2');
    expect(await verifyPassword('wrong', hash)).toBe(false);
  });

  it('signs and verifies a JWT round-trip', () => {
    const token = signToken({
      sub: 'u-1',
      email: 'alice@example.com',
      role: 'CLINICIAN' as const,
      patientId: null,
    });
    const decoded = verifyToken(token);
    expect(decoded.sub).toBe('u-1');
    expect(decoded.role).toBe('CLINICIAN');
  });

  it('throws when verifying a tampered token', () => {
    const token = signToken({
      sub: 'u-1',
      email: 'alice@example.com',
      role: 'PATIENT' as const,
      patientId: 'p-1',
    });
    expect(() => verifyToken(token + 'tampered')).toThrow();
  });
});
