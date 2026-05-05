export function formatDate(
  iso: string | Date | undefined | null,
  opts: Intl.DateTimeFormatOptions = { month: 'short', day: 'numeric', year: 'numeric' }
): string {
  if (!iso) return '';
  return new Date(iso).toLocaleDateString(undefined, opts);
}

export function ageFromDob(dob: string | Date | null | undefined): number | null {
  if (!dob) return null;
  const d = new Date(dob);
  const diff = Date.now() - d.getTime();
  return Math.floor(diff / (365.25 * 24 * 60 * 60 * 1000));
}

export type FlagPill = 'pill-green' | 'pill-amber' | 'pill-red' | 'pill-gray';

export function flagToPill(flag: string): FlagPill {
  switch (flag) {
    case 'high':
    case 'low':
      return 'pill-amber';
    case 'critical':
      return 'pill-red';
    case 'normal':
      return 'pill-green';
    default:
      return 'pill-gray';
  }
}

export function levelToPill(level: string): FlagPill {
  switch (level) {
    case 'high':
      return 'pill-red';
    case 'moderate':
    case 'elevated':
      return 'pill-amber';
    case 'low':
      return 'pill-green';
    default:
      return 'pill-gray';
  }
}

export function initials(name: string): string {
  return name
    .split(' ')
    .map((n) => n[0])
    .filter(Boolean)
    .slice(0, 2)
    .join('');
}
