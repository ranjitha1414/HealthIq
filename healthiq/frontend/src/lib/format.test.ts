import { describe, it, expect } from 'vitest';
import { formatDate, ageFromDob, flagToPill, levelToPill, initials } from './format';

describe('format helpers', () => {
  it('formatDate handles a valid ISO date', () => {
    expect(formatDate('2026-05-09')).toMatch(/2026/);
  });
  it('formatDate returns empty string for null', () => {
    expect(formatDate(null)).toBe('');
  });

  it('ageFromDob returns a positive integer', () => {
    const age = ageFromDob('1990-01-01');
    expect(age).toBeGreaterThan(30);
    expect(age).toBeLessThan(60);
  });
  it('ageFromDob returns null for null input', () => {
    expect(ageFromDob(null)).toBeNull();
  });

  it('flagToPill maps lab flags to pill classes', () => {
    expect(flagToPill('normal')).toBe('pill-green');
    expect(flagToPill('high')).toBe('pill-amber');
    expect(flagToPill('low')).toBe('pill-amber');
    expect(flagToPill('critical')).toBe('pill-red');
  });

  it('levelToPill maps risk levels to pill classes', () => {
    expect(levelToPill('high')).toBe('pill-red');
    expect(levelToPill('moderate')).toBe('pill-amber');
    expect(levelToPill('elevated')).toBe('pill-amber');
    expect(levelToPill('low')).toBe('pill-green');
  });

  it('initials extracts up to two letters from a name', () => {
    expect(initials('Maya Patel')).toBe('MP');
    expect(initials('Dr. Lena Okonkwo')).toBe('DL');
    expect(initials('Cher')).toBe('C');
  });
});
