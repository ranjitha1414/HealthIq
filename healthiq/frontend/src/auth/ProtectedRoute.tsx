import { Navigate, useLocation } from 'react-router-dom';
import { useAuth, type Role } from './AuthContext';
import type { ReactNode } from 'react';

export function ProtectedRoute({
  children,
  allow
}: {
  children: ReactNode;
  allow?: Role[];
}) {
  const { user, loading } = useAuth();
  const loc = useLocation();

  if (loading) {
    return (
      <div className="h-full grid place-items-center text-sm text-slate-500">
        Restoring session…
      </div>
    );
  }
  if (!user) {
    return <Navigate to="/login" state={{ from: loc.pathname }} replace />;
  }
  if (allow && !allow.includes(user.role)) {
    return <Navigate to="/" replace />;
  }
  return <>{children}</>;
}
