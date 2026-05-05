import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Legend,
} from 'recharts';

const seriesConfig: Record<string, { label: string; color: string }> = {
  hr: { label: 'Heart rate (bpm)', color: '#1f6feb' },
  systolic: { label: 'Systolic BP', color: '#ef4444' },
  diastolic: { label: 'Diastolic BP', color: '#f59e0b' },
  glucose: { label: 'Glucose (mg/dL)', color: '#10b981' },
  steps: { label: 'Steps', color: '#8b5cf6' },
  sleepHrs: { label: 'Sleep (hrs)', color: '#0ea5e9' },
};

export interface VitalsChartProps {
  data: Array<Record<string, number | string>>;
  keys?: Array<keyof typeof seriesConfig | string>;
  height?: number;
  title?: string;
}

export default function VitalsChart({
  data,
  keys = ['hr', 'systolic', 'diastolic'],
  height = 260,
  title = 'Vitals over time',
}: VitalsChartProps) {
  return (
    <div className="card">
      <div className="flex items-center justify-between mb-4">
        <div>
          <div className="card-title">7-day trend</div>
          <div className="text-base font-semibold text-slate-900 mt-1">{title}</div>
        </div>
        <div className="text-xs text-slate-500">Source: connected wearable + home monitors</div>
      </div>
      <div style={{ width: '100%', height }}>
        <ResponsiveContainer>
          <LineChart data={data} margin={{ top: 8, right: 8, left: -12, bottom: 0 }}>
            <CartesianGrid stroke="#e2e8f0" strokeDasharray="3 3" vertical={false} />
            <XAxis
              dataKey="date"
              tickFormatter={(v) =>
                new Date(String(v)).toLocaleDateString(undefined, {
                  month: 'short',
                  day: 'numeric',
                })
              }
              tick={{ fontSize: 11, fill: '#64748b' }}
              axisLine={{ stroke: '#cbd5e1' }}
              tickLine={false}
            />
            <YAxis tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} />
            <Tooltip
              contentStyle={{
                fontSize: 12,
                borderRadius: 8,
                border: '1px solid #e2e8f0',
                boxShadow: '0 4px 14px rgba(15,23,42,0.08)',
              }}
              labelFormatter={(v) => new Date(String(v)).toLocaleDateString()}
            />
            <Legend wrapperStyle={{ fontSize: 12 }} />
            {keys.map((k) => {
              const cfg = seriesConfig[k as string];
              return (
                <Line
                  key={String(k)}
                  type="monotone"
                  dataKey={String(k)}
                  name={cfg?.label || String(k)}
                  stroke={cfg?.color || '#64748b'}
                  strokeWidth={2}
                  dot={{ r: 2.5 }}
                  activeDot={{ r: 5 }}
                />
              );
            })}
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
