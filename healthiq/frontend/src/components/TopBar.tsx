import { Bell, LogOut, Search } from 'lucide-react';
import { useAuth } from '../auth/AuthContext';
import { initials } from '../lib/format';
import { useNavigate } from 'react-router-dom';

export default function TopBar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const isClinician = user?.role === 'CLINICIAN' || user?.role === 'ADMIN';

  function onLogout() {
    logout();
    navigate('/login', { replace: true });
  }

  return (
    <header className="h-16 shrink-0 flex items-center gap-4 px-6 bg-white border-b border-slate-200">
      <div className="flex-1 flex items-center max-w-lg">
        <div className="relative w-full">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder={isClinician ? 'Search patients, MRN, conditions…' : 'Search labs, meds, visits…'}
            className="w-full pl-9 pr-3 py-2 text-sm rounded-lg bg-slate-50 border border-slate-200 focus:outline-none focus:ring-2 focus:ring-clinical-500/20 focus:border-clinical-500"
          />
        </div>
      </div>

      <div className="hidden md:inline-flex items-center gap-1 px-3 py-1 text-xs font-medium rounded-full bg-clinical-50 text-clinical-700">
        {isClinician ? 'Clinician view' : 'Patient view'}
      </div>

      <button className="relative p-2 rounded-full hover:bg-slate-100 text-slate-500" aria-label="Notifications">
        <Bell size={18} />
        <span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-red-500" />
      </button>

      <div className="flex items-center gap-2 pl-3 border-l border-slate-200">
        <div className="w-8 h-8 rounded-full bg-clinical-100 text-clinical-700 grid place-items-center text-xs font-semibold">
          {user ? initials(user.name) : '?'}
        </div>
        <div className="hidden lg:block leading-tight">
          <div className="text-sm font-medium text-slate-800">{user?.name}</div>
          <div className="text-[11px] text-slate-500">{user?.email}</div>
        </div>
        <button
          onClick={onLogout}
          className="ml-2 p-2 rounded-lg text-slate-500 hover:bg-slate-100"
          title="Sign out"
          aria-label="Sign out"
        >
          <LogOut size={16} />
        </button>
      </div>
    </header>
  );
}
