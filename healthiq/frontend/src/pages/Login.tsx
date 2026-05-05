import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { HeartPulse, LogIn } from 'lucide-react';
import { useAuth } from '../auth/AuthContext';
import { apiErrorMessage } from '../lib/api';

const schema = z.object({
  email: z.string().email('Enter a valid email'),
  password: z.string().min(1, 'Required'),
});
type Values = z.infer<typeof schema>;

const DEMO_ACCOUNTS = [
  { email: 'maya@healthiq.demo', label: 'Patient — Maya' },
  { email: 'dr.lena@healthiq.demo', label: 'Clinician — Dr. Lena' },
];

export default function LoginPage() {
  const { user, login } = useAuth();
  const [serverError, setServerError] = useState<string | null>(null);
  const navigate = useNavigate();
  const loc = useLocation();
  const from = (loc.state as { from?: string })?.from || '/';

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    setValue,
  } = useForm<Values>({ resolver: zodResolver(schema) });

  if (user) return <Navigate to={from} replace />;

  async function onSubmit(values: Values) {
    setServerError(null);
    try {
      await login(values.email, values.password);
      navigate(from, { replace: true });
    } catch (e) {
      setServerError(apiErrorMessage(e));
    }
  }

  function fillDemo(email: string) {
    setValue('email', email);
    setValue('password', 'password123');
  }

  return (
    <div className="min-h-full grid place-items-center px-4 py-12 bg-gradient-to-br from-clinical-50 via-white to-emerald-50">
      <div className="w-full max-w-md">
        <div className="flex items-center gap-2 justify-center mb-6">
          <div className="w-9 h-9 rounded-lg bg-clinical-500 grid place-items-center text-white">
            <HeartPulse size={18} />
          </div>
          <div className="text-xl font-semibold text-slate-900">HealthIQ</div>
        </div>

        <div className="card">
          <div className="text-lg font-semibold text-slate-900">Sign in</div>
          <div className="text-sm text-slate-500 mt-1">
            New here?{' '}
            <Link className="text-clinical-600 hover:underline" to="/register">
              Create a clinician account
            </Link>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="mt-5 space-y-4">
            <div>
              <label className="text-xs font-medium text-slate-600">Email</label>
              <input
                type="email"
                autoComplete="email"
                className="input mt-1"
                {...register('email')}
              />
              {errors.email && (
                <div className="text-xs text-red-600 mt-1">{errors.email.message}</div>
              )}
            </div>
            <div>
              <label className="text-xs font-medium text-slate-600">Password</label>
              <input
                type="password"
                autoComplete="current-password"
                className="input mt-1"
                {...register('password')}
              />
              {errors.password && (
                <div className="text-xs text-red-600 mt-1">{errors.password.message}</div>
              )}
            </div>

            {serverError && (
              <div className="text-sm text-red-700 bg-red-50 border border-red-100 rounded-lg p-2.5">
                {serverError}
              </div>
            )}

            <button type="submit" className="btn-primary w-full" disabled={isSubmitting}>
              <LogIn size={16} />
              {isSubmitting ? 'Signing in…' : 'Sign in'}
            </button>
          </form>

          <div className="mt-6 pt-4 border-t border-slate-100">
            <div className="text-xs font-medium text-slate-500 mb-2">
              Demo accounts (password: password123)
            </div>
            <div className="flex flex-wrap gap-2">
              {DEMO_ACCOUNTS.map((d) => (
                <button
                  key={d.email}
                  type="button"
                  onClick={() => fillDemo(d.email)}
                  className="text-xs px-2.5 py-1 rounded-full border border-slate-200 text-slate-600 hover:bg-slate-50"
                >
                  {d.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="text-center text-xs text-slate-400 mt-4">
          Demo software · fake data · do not use with real PHI
        </div>
      </div>
    </div>
  );
}
