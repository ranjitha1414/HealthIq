import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { HeartPulse, UserPlus } from 'lucide-react';
import { useAuth } from '../auth/AuthContext';
import { apiErrorMessage } from '../lib/api';

const schema = z.object({
  name: z.string().min(1, 'Name is required'),
  email: z.string().email('Enter a valid email'),
  password: z.string().min(8, 'At least 8 characters'),
});
type Values = z.infer<typeof schema>;

export default function RegisterPage() {
  const { user, register: signUp } = useAuth();
  const navigate = useNavigate();
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<Values>({ resolver: zodResolver(schema) });

  if (user) return <Navigate to="/" replace />;

  async function onSubmit(values: Values) {
    setServerError(null);
    try {
      await signUp(values.email, values.password, values.name, 'CLINICIAN');
      navigate('/', { replace: true });
    } catch (e) {
      setServerError(apiErrorMessage(e));
    }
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
          <div className="text-lg font-semibold text-slate-900">Create a clinician account</div>
          <div className="text-sm text-slate-500 mt-1">
            Already have an account?{' '}
            <Link className="text-clinical-600 hover:underline" to="/login">
              Sign in
            </Link>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="mt-5 space-y-4">
            <div>
              <label className="text-xs font-medium text-slate-600">Name</label>
              <input type="text" autoComplete="name" className="input mt-1" {...register('name')} />
              {errors.name && (
                <div className="text-xs text-red-600 mt-1">{errors.name.message}</div>
              )}
            </div>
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
                autoComplete="new-password"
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
              <UserPlus size={16} />
              {isSubmitting ? 'Creating…' : 'Create account'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
