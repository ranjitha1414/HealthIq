import { CalendarDays, Video, MapPin, Check } from 'lucide-react';
import { formatDate } from '../lib/format';
import type { Appointment } from '../hooks/useHealth';

export default function AppointmentsList({ appointments = [] }: { appointments: Appointment[] }) {
  const sorted = [...appointments].sort((a, b) => a.date.localeCompare(b.date));
  return (
    <div className="card">
      <div className="flex items-center justify-between mb-4">
        <div>
          <div className="card-title">Visits</div>
          <div className="text-base font-semibold text-slate-900 mt-1">
            {sorted.filter((a) => a.status === 'upcoming').length} upcoming
          </div>
        </div>
        <CalendarDays size={16} className="text-clinical-500" />
      </div>
      <ul className="divide-y divide-slate-100">
        {sorted.map((a) => (
          <li key={a.id} className="py-3 flex items-start gap-3">
            <div
              className={[
                'w-10 h-10 rounded-lg grid place-items-center shrink-0',
                a.status === 'completed'
                  ? 'bg-emerald-50 text-emerald-600'
                  : 'bg-clinical-50 text-clinical-600',
              ].join(' ')}
            >
              {a.status === 'completed' ? <Check size={16} /> : <CalendarDays size={16} />}
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-baseline justify-between gap-3">
                <div className="font-medium text-slate-900 text-sm truncate">{a.type}</div>
                <div className="text-xs text-slate-500 shrink-0">
                  {formatDate(a.date)} · {a.time}
                </div>
              </div>
              <div className="text-xs text-slate-500 mt-0.5 flex items-center gap-2">
                <span>{a.with}</span>
                <span className="inline-flex items-center gap-1 text-slate-400">
                  {a.modality === 'video' ? <Video size={11} /> : <MapPin size={11} />}
                  {a.modality}
                </span>
              </div>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
