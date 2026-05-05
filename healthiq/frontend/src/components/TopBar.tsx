import { Bell, LogOut, Search, Moon, Sun } from 'lucide-react';
import { useAuth } from '../auth/AuthContext';
import { useTheme } from '../stores/themeStore';
import { initials } from '../lib/format';
import { useNavigate } from 'react-router-dom';

export default function TopBar() {
  const { user, logout } = useAuth();
  const { isDark, toggle } = useTheme();
  const navigate = useNavigate();
  const isClinician = user?.role === 'CLINICIAN' || user?.role === 'ADMIN';

  function onLogout() {
    logout();
    navigate('/login', { replace: true });
  }

  return (
    <header className="h-16 shrink-0 flex items-center gap-4 px-6 bg-white dark:bg-black border-b border-slate-200 dark:border-white/10">
      <div className="flex-1 flex items-center max-w-lg">
        <div className="relative w-full">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder={
              isClinician ? 'Search patients, MRN, conditions…' : 'Search labs, meds, visits…'
            }
            className="w-full pl-9 pr-3 py-2 text-sm rounded-lg bg-slate-50 dark:bg-zinc-950 border border-slate-200 dark:border-white/10 text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-zinc-500 focus:outline-none focus:ring-2 focus:ring-clinical-500/20 focus:border-clinical-500"
          />
        </div>
      </div>

      <div className="hidden md:inline-flex items-center gap-1 px-3 py-1 text-xs font-medium rounded-full bg-clinical-50 dark:bg-clinical-900 text-clinical-700 dark:text-clinical-100">
        {isClinician ? 'Clinician view' : 'Patient view'}
      </div>

      <button
        onClick={toggle}
        className="p-2 rounded-full hover:bg-slate-100 dark:hover:bg-white/10 text-slate-500 dark:text-zinc-300"
        aria-label={isDark ? 'Switch to white theme' : 'Switch to black theme'}
        title={isDark ? 'Switch to white theme' : 'Switch to black theme'}
      >
        {isDark ? <Sun size={18} /> : <Moon size={18} />}
      </button>

      <button
        className="relative p-2 rounded-full hover:bg-slate-100 dark:hover:bg-white/10 text-slate-500 dark:text-zinc-300"
        aria-label="Notifications"
      >
        <Bell size={18} />
        <span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-red-500" />
      </button>

      <div className="flex items-center gap-2 pl-3 border-l border-slate-200 dark:border-white/10">
        <div className="w-8 h-8 rounded-full bg-clinical-100 dark:bg-clinical-900 text-clinical-700 dark:text-clinical-100 grid place-items-center text-xs font-semibold">
          {user ? initials(user.name) : '?'}
        </div>
        <div className="hidden lg:block leading-tight">
          <div className="text-sm font-medium text-slate-800 dark:text-slate-100">{user?.name}</div>
          <div className="text-[11px] text-slate-500 dark:text-slate-400">{user?.email}</div>
        </div>
        <button
          onClick={onLogout}
          className="ml-2 p-2 rounded-lg text-slate-500 dark:text-zinc-300 hover:bg-slate-100 dark:hover:bg-white/10"
          title="Sign out"
          aria-label="Sign out"
        >
          <LogOut size={16} />
        </button>
      </div>
    </header>
  );
}
