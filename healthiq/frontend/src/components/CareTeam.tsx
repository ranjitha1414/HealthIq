import { Users, Phone, Mail } from 'lucide-react';
import { initials } from '../lib/format';
import type { CareTeamMember } from '../hooks/useHealth';

export default function CareTeam({ team = [] }: { team: CareTeamMember[] }) {
  return (
    <div className="card">
      <div className="flex items-center justify-between mb-4">
        <div>
          <div className="card-title">Care team</div>
          <div className="text-base font-semibold text-slate-900 mt-1">{team.length} members</div>
        </div>
        <Users size={16} className="text-clinical-500" />
      </div>
      <ul className="space-y-3">
        {team.map((m) => (
          <li key={m.email} className="flex items-start gap-3">
            <div className="w-9 h-9 rounded-full bg-clinical-100 text-clinical-700 grid place-items-center text-xs font-semibold shrink-0">
              {initials(m.name)}
            </div>
            <div className="min-w-0 flex-1">
              <div className="text-sm font-medium text-slate-900 truncate">{m.name}</div>
              <div className="text-xs text-slate-500">{m.role}</div>
              <div className="text-xs text-slate-500 mt-1 flex items-center gap-3">
                <span className="inline-flex items-center gap-1">
                  <Phone size={11} />
                  {m.phone}
                </span>
                <a
                  className="inline-flex items-center gap-1 hover:text-clinical-600 truncate"
                  href={`mailto:${m.email}`}
                >
                  <Mail size={11} />
                  {m.email}
                </a>
              </div>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
