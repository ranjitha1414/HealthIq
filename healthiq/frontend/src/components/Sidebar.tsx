import { NavLink } from 'react-router-dom';
import {
  HeartPulse, Users, Settings, type LucideIcon
} from 'lucide-react';
import { useAuth } from '../auth/AuthContext';

interface Link { to: string; label: string; icon: LucideIcon }

const patientLinks: Link[] = [
  { to: '/me',       label: 'My Health',     icon: HeartPulse }
];
const clinicianLinks: Link[] = [
  { to: '/patients', label: 'Patient Panel', icon: Users }
];

export default function Sidebar() {
  const { user } = useAuth();
  const links = user?.role === 'PATIENT' ? patientLinks : clinicianLinks;

  return (
    <aside className="hidden md:flex w-60 shrink-0 flex-col bg-white border-r border-slate-200">
      <div className="px-5 py-5 flex items-center gap-2 border-b border-slate-100">
        <div className="w-8 h-8 rounded-lg bg-clinical-500 grid place-items-center text-white">
          <HeartPulse size={18} />
        </div>
        <div>
          <div className="text-base font-semibold text-slate-900 leading-tight">HealthIQ</div>
          <div className="text-[11px] text-slate-500 leading-tight">Clinical & personal</div>
        </div>
      </div>

      <nav className="flex-1 px-3 py-4 space-y-0.5">
        {links.map((l) => (
          <NavLink
            key={l.to}
            to={l.to}
            end
            className={({ isActive }) =>
              [
                'flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-colors',
                isActive
                  ? 'bg-clinical-50 text-clinical-700 font-medium'
                  : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
              ].join(' ')
            }
          >
            <l.icon size={16} />
            <span>{l.label}</span>
          </NavLink>
        ))}
      </nav>

      <div className="px-3 py-3 border-t border-slate-100">
        <button className="flex items-center gap-3 px-3 py-2 rounded-lg text-sm text-slate-600 hover:bg-slate-50 hover:text-slate-900 w-full">
          <Settings size={16} />
          <span>Settings</span>
        </button>
      </div>
    </aside>
  );
}
