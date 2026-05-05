import { AlertTriangle, Info, CheckCircle2, type LucideIcon } from 'lucide-react';
import type { ReactNode } from 'react';

type Tone = 'warning' | 'danger' | 'info' | 'success';

const styles: Record<Tone, { bg: string; icon: LucideIcon; iconColor: string }> = {
  warning: {
    bg: 'bg-amber-50 border-amber-200 text-amber-800',
    icon: AlertTriangle,
    iconColor: 'text-amber-500',
  },
  danger: {
    bg: 'bg-red-50 border-red-200 text-red-800',
    icon: AlertTriangle,
    iconColor: 'text-red-500',
  },
  info: {
    bg: 'bg-clinical-50 border-clinical-100 text-clinical-700',
    icon: Info,
    iconColor: 'text-clinical-500',
  },
  success: {
    bg: 'bg-emerald-50 border-emerald-200 text-emerald-700',
    icon: CheckCircle2,
    iconColor: 'text-emerald-500',
  },
};

export default function AlertBanner({
  tone = 'info',
  title,
  children,
}: {
  tone?: Tone;
  title?: string;
  children?: ReactNode;
}) {
  const s = styles[tone];
  const Icon = s.icon;
  return (
    <div className={`flex items-start gap-3 p-3 rounded-lg border ${s.bg}`}>
      <Icon size={18} className={`mt-0.5 ${s.iconColor}`} />
      <div className="text-sm">
        {title && <div className="font-medium">{title}</div>}
        {children && <div className="opacity-90">{children}</div>}
      </div>
    </div>
  );
}
