import { forwardRef, useState, type InputHTMLAttributes, type Ref } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { useQueryClient, useMutation } from '@tanstack/react-query';
import { Activity, Plus, Check } from 'lucide-react';
import { api, apiErrorMessage } from '../lib/api';

// Frontend-side schema mirrors the backend's logReadingSchema.
const schema = z
  .object({
    systolic: z.string().optional(),
    diastolic: z.string().optional(),
    hr: z.string().optional(),
    glucose: z.string().optional(),
    steps: z.string().optional(),
    sleepHrs: z.string().optional(),
  })
  .refine((v) => Object.values(v).some((x) => x !== undefined && x.toString().trim() !== ''), {
    message: 'Enter at least one value',
  });
type Values = z.infer<typeof schema>;

function toNumber(v: string | undefined): number | undefined {
  if (v === undefined || v === '' || v === null) return undefined;
  const n = Number(v);
  return Number.isFinite(n) ? n : undefined;
}

interface FieldProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string;
  suffix?: string;
}

const Field = forwardRef<HTMLInputElement, FieldProps>(function Field(
  { label, suffix, ...rest }: FieldProps,
  ref: Ref<HTMLInputElement>
) {
  return (
    <label className="block">
      <div className="text-[11px] font-medium text-slate-500 mb-1">
        {label}
        {suffix && <span className="text-slate-400 font-normal"> ({suffix})</span>}
      </div>
      <input ref={ref} type="number" inputMode="decimal" className="input text-sm" {...rest} />
    </label>
  );
});

export default function QuickAddReading({ patientId }: { patientId: string }) {
  const qc = useQueryClient();
  const [success, setSuccess] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<Values>({ resolver: zodResolver(schema) });

  const mutation = useMutation({
    mutationFn: (payload: Record<string, number>) =>
      api.post(`/patients/${patientId}/vitals/log`, payload).then((r) => r.data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['vitals', patientId] });
      setSuccess(true);
      reset();
      setTimeout(() => setSuccess(false), 2000);
    },
  });

  async function onSubmit(values: Values) {
    setServerError(null);
    const payload: Record<string, number> = {};
    const sys = toNumber(values.systolic);
    const dia = toNumber(values.diastolic);
    const hr = toNumber(values.hr);
    const glu = toNumber(values.glucose);
    const stp = toNumber(values.steps);
    const slp = toNumber(values.sleepHrs);
    if (sys !== undefined) payload.systolic = sys;
    if (dia !== undefined) payload.diastolic = dia;
    if (hr !== undefined) payload.hr = hr;
    if (glu !== undefined) payload.glucose = glu;
    if (stp !== undefined) payload.steps = stp;
    if (slp !== undefined) payload.sleepHrs = slp;
    try {
      await mutation.mutateAsync(payload);
    } catch (e) {
      setServerError(apiErrorMessage(e));
    }
  }

  return (
    <div className="card">
      <div className="flex items-center justify-between mb-4">
        <div>
          <div className="card-title">Quick add</div>
          <div className="text-base font-semibold text-slate-900 mt-1 flex items-center gap-1.5">
            <Activity size={14} className="text-clinical-500" />
            Log today's reading
          </div>
        </div>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-3">
        <div className="grid grid-cols-2 gap-3">
          <Field label="Systolic" suffix="mmHg" {...register('systolic')} />
          <Field label="Diastolic" suffix="mmHg" {...register('diastolic')} />
          <Field label="Heart rate" suffix="bpm" {...register('hr')} />
          <Field label="Glucose" suffix="mg/dL" {...register('glucose')} />
          <Field label="Steps" {...register('steps')} />
          <Field label="Sleep" suffix="hrs" {...register('sleepHrs')} step="0.1" />
        </div>

        {errors.root && <div className="text-xs text-red-600">{errors.root.message}</div>}
        {serverError && <div className="text-xs text-red-600">{serverError}</div>}

        <button type="submit" disabled={mutation.isPending} className="btn-primary w-full">
          {success ? (
            <>
              <Check size={14} /> Saved
            </>
          ) : (
            <>
              <Plus size={14} /> {mutation.isPending ? 'Saving…' : 'Save reading'}
            </>
          )}
        </button>
      </form>
    </div>
  );
}
