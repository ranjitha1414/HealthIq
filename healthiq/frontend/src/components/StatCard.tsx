import type { LucideIcon } from 'lucide-react';

const tone: Record<string, string> = {
  normal: 'text-emerald-600 bg-emerald-50',
  low: 'text-amber-600 bg-amber-50',
  high: 'text-red-600 bg-red-50',
  elevated: 'text-amber-600 bg-amber-50',
  borderline: 'text-amber-600 bg-amber-50',
  stable: 'text-slate-600 bg-slate-100',
  'below goal': 'text-amber-600 bg-amber-50',
  'near goal': 'text-emerald-600 bg-emerald-50',
  'on goal': 'text-emerald-600 bg-emerald-50',
};

export interface StatCardProps {
  icon?: LucideIcon;
  label: string;
  value: string | number;
  unit?: string;
  trend?: string;
}

export default function StatCard({ icon: Icon, label, value, unit, trend }: StatCardProps) {
  const Tone = (trend && tone[trend]) || 'text-slate-600 bg-slate-100';
  return (
    <div className="card flex items-start justify-between gap-3">
      <div className="min-w-0">
        <div className="card-title">{label}</div>
        <div className="mt-2 flex items-baseline gap-1.5">
          <div className="text-2xl font-semibold text-slate-900 tabular-nums">{value}</div>
          {unit && <div className="text-xs text-slate-500">{unit}</div>}
        </div>
        {trend && (
          <div
            className={`mt-2 inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-medium ${Tone}`}
          >
            {trend}
          </div>
        )}
      </div>
      {Icon && (
        <div className="w-9 h-9 shrink-0 rounded-lg bg-clinical-50 text-clinical-600 grid place-items-center">
          <Icon size={18} />
        </div>
      )}
    </div>
  );
}
