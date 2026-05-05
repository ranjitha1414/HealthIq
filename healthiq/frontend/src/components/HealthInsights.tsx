import { useEffect, useState } from 'react';
import { AlertCircle, Zap, TrendingUp } from 'lucide-react';
import { api } from '../lib/api';

interface Insight {
  title: string;
  insight: string;
  priority: 'high' | 'medium' | 'low';
}

export default function HealthInsights({ patientId }: { patientId?: string }) {
  const [insights, setInsights] = useState<Insight[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!patientId) return;

    const fetchInsights = async () => {
      try {
        setLoading(true);
        const response = await api
          .post<{ insights: Insight[] }>('/ai/insights', { patientId })
          .then((r) => r.data);
        setInsights(response.insights);
      } catch {
        setError('Could not load health insights');
      } finally {
        setLoading(false);
      }
    };

    fetchInsights();
  }, [patientId]);

  if (!patientId) return null;

  return (
    <div className="card">
      <div className="flex items-center gap-2 mb-4">
        <Zap size={16} className="text-clinical-500" />
        <div className="card-title">Health Insights</div>
      </div>

      {loading && (
        <div className="text-sm text-slate-500 dark:text-slate-400">Loading insights...</div>
      )}

      {error && <div className="text-sm text-red-600 dark:text-red-400">{error}</div>}

      {!loading && insights.length > 0 && (
        <div className="space-y-3">
          {insights.map((insight, i) => (
            <div
              key={i}
              className={`p-3 rounded-lg border-l-4 ${
                insight.priority === 'high'
                  ? 'bg-red-50 dark:bg-red-900 border-red-500'
                  : insight.priority === 'medium'
                    ? 'bg-amber-50 dark:bg-amber-900 border-amber-500'
                    : 'bg-emerald-50 dark:bg-emerald-900 border-emerald-500'
              }`}
            >
              <div className="flex items-start gap-2">
                {insight.priority === 'high' ? (
                  <AlertCircle
                    size={16}
                    className="text-red-600 dark:text-red-300 mt-0.5 flex-shrink-0"
                  />
                ) : (
                  <TrendingUp
                    size={16}
                    className="text-amber-600 dark:text-amber-300 mt-0.5 flex-shrink-0"
                  />
                )}
                <div className="flex-1">
                  <div className="font-medium text-sm text-slate-900 dark:text-slate-100">
                    {insight.title}
                  </div>
                  <div className="text-xs text-slate-600 dark:text-slate-400 mt-1">
                    {insight.insight}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {!loading && insights.length === 0 && !error && (
        <div className="text-sm text-slate-500 dark:text-slate-400">No insights available yet.</div>
      )}
    </div>
  );
}
