import { Pill, AlertTriangle, RefreshCw } from 'lucide-react';
import { formatDate } from '../lib/format';
import type { Medication, InteractionRisk } from '../hooks/useHealth';

const interactionPill: Record<InteractionRisk, string> = {
  low: 'pill-green',
  moderate: 'pill-amber',
  high: 'pill-red',
};

function adherenceColor(pct: number): string {
  if (pct >= 90) return 'bg-emerald-500';
  if (pct >= 75) return 'bg-amber-500';
  return 'bg-red-500';
}

export default function MedicationsList({ medications = [] }: { medications: Medication[] }) {
  return (
    <div className="card">
      <div className="flex items-center justify-between mb-4">
        <div>
          <div className="card-title">Medications</div>
          <div className="text-base font-semibold text-slate-900 mt-1">
            {medications.length} active
          </div>
        </div>
        <Pill size={16} className="text-clinical-500" />
      </div>

      <ul className="divide-y divide-slate-100">
        {medications.map((m) => (
          <li key={m.name} className="py-3 first:pt-0 last:pb-0">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <div className="font-medium text-slate-900">
                  {m.name} <span className="text-slate-500 font-normal">{m.dose}</span>
                </div>
                <div className="text-xs text-slate-500 mt-0.5">
                  {m.frequency} · {m.indication}
                </div>
              </div>
              <span className={interactionPill[m.interactionRisk] || 'pill-gray'}>
                {m.interactionRisk === 'high' && <AlertTriangle size={10} />}
                {m.interactionRisk} risk
              </span>
            </div>
            <div className="mt-2 flex items-center gap-3 text-xs text-slate-500">
              <div className="flex-1">
                <div className="flex items-center justify-between mb-1">
                  <span>Adherence</span>
                  <span className="tabular-nums font-medium text-slate-700">{m.adherencePct}%</span>
                </div>
                <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden">
                  <div
                    className={`h-full ${adherenceColor(m.adherencePct)}`}
                    style={{ width: `${m.adherencePct}%` }}
                  />
                </div>
              </div>
              <div className="text-right shrink-0">
                <div className="flex items-center gap-1 justify-end">
                  <RefreshCw size={11} />
                  Refill {formatDate(m.refillDate, { month: 'short', day: 'numeric' })}
                </div>
              </div>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
