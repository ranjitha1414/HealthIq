import { ShieldAlert } from 'lucide-react';
import { levelToPill } from '../lib/format';
import type { RiskResponse, RiskLevel } from '../hooks/useHealth';

function ringColor(level: RiskLevel): string {
  if (level === 'high') return '#ef4444';
  if (level === 'moderate' || level === 'elevated') return '#f59e0b';
  return '#10b981';
}

function Ring({ value, level, max = 100 }: { value: number; level: RiskLevel; max?: number }) {
  const radius = 26;
  const circ = 2 * Math.PI * radius;
  const pct = Math.max(0, Math.min(100, (value / max) * 100));
  const dash = (pct / 100) * circ;
  return (
    <svg width="64" height="64" viewBox="0 0 64 64" className="shrink-0">
      <circle cx="32" cy="32" r={radius} stroke="#e2e8f0" strokeWidth="6" fill="none" />
      <circle
        cx="32"
        cy="32"
        r={radius}
        stroke={ringColor(level)}
        strokeWidth="6"
        fill="none"
        strokeDasharray={`${dash} ${circ - dash}`}
        strokeLinecap="round"
        transform="rotate(-90 32 32)"
      />
      <text x="32" y="36" textAnchor="middle" fontSize="13" fontWeight="600" fill="#0f172a">
        {value}
      </text>
    </svg>
  );
}

export default function RiskScores({ data }: { data: RiskResponse | undefined }) {
  if (!data) return <div className="card text-sm text-slate-500">Loading risk scores…</div>;
  return (
    <div className="card">
      <div className="flex items-center justify-between mb-4">
        <div>
          <div className="card-title">Risk profile</div>
          <div className="text-base font-semibold text-slate-900 mt-1">
            Predicted by HealthIQ models
          </div>
        </div>
        <ShieldAlert size={16} className="text-clinical-500" />
      </div>

      <div className="space-y-4">
        {data.scores.map((s) => (
          <div key={s.name} className="flex gap-4 items-start">
            <Ring
              value={s.value}
              level={s.level}
              max={s.unit === '%' ? 100 : Math.max(10, s.value * 2)}
            />
            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between gap-2">
                <div className="font-medium text-slate-900 text-sm">{s.name}</div>
                <span className={levelToPill(s.level)}>{s.level}</span>
              </div>
              <div className="text-xs text-slate-500 mt-0.5">
                Score:{' '}
                <span className="tabular-nums">
                  {s.value}
                  {s.unit && ` ${s.unit}`}
                </span>
              </div>
              {s.drivers?.length > 0 && (
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {s.drivers.map((d) => (
                    <span key={d} className="pill-gray">
                      {d}
                    </span>
                  ))}
                </div>
              )}
            </div>
          </div>
        ))}
      </div>

      {data.summary && (
        <div className="mt-4 p-3 rounded-lg bg-slate-50 border border-slate-100 text-sm text-slate-700">
          <span className="font-medium text-slate-800">Model summary: </span>
          {data.summary}
        </div>
      )}
    </div>
  );
}
