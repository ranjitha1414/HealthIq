import { NavLink } from 'react-router-dom';
import { HeartPulse, Users, Settings, type LucideIcon } from 'lucide-react';
import { useAuth } from '../auth/AuthContext';

interface Link {
  to: string;
  label: string;
  icon: LucideIcon;
}

const patientLinks: Link[] = [{ to: '/me', label: 'My Health', icon: HeartPulse }];
const clinicianLinks: Link[] = [{ to: '/patients', label: 'Patient Panel', icon: Users }];

export default function Sidebar() {
  const { user } = useAuth();
  const links = user?.role === 'PATIENT' ? patientLinks : clinicianLinks;

  return (
    <aside className="hidden md:flex w-60 shrink-0 flex-col bg-white dark:bg-black border-r border-slate-200 dark:border-white/10">
      <div className="px-5 py-5 flex items-center gap-2 border-b border-slate-100 dark:border-white/10">
        <div className="w-8 h-8 rounded-lg bg-slate-950 dark:bg-white grid place-items-center text-white dark:text-black">
          <HeartPulse size={18} />
        </div>
        <div>
          <div className="text-base font-semibold text-slate-900 dark:text-white leading-tight">
            HealthIQ
          </div>
          <div className="text-[11px] text-slate-500 dark:text-zinc-400 leading-tight">
            Clinical & personal
          </div>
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
                  ? 'bg-slate-950 text-white dark:bg-white dark:text-black font-medium'
                  : 'text-slate-600 dark:text-zinc-400 hover:bg-slate-50 dark:hover:bg-white/10 hover:text-slate-900 dark:hover:text-white',
              ].join(' ')
            }
          >
            <l.icon size={16} />
            <span>{l.label}</span>
          </NavLink>
        ))}
      </nav>

      <div className="px-3 py-3 border-t border-slate-100 dark:border-white/10">
        <button className="flex items-center gap-3 px-3 py-2 rounded-lg text-sm text-slate-600 dark:text-zinc-400 hover:bg-slate-50 dark:hover:bg-white/10 hover:text-slate-900 dark:hover:text-white w-full">
          <Settings size={16} />
          <span>Settings</span>
        </button>
      </div>
    </aside>
  );
}
