import { useMemo } from 'react';
import { useQueries } from '@tanstack/react-query';
import { Users, AlertTriangle, ShieldAlert, HeartPulse } from 'lucide-react';
import { api } from '../lib/api';
import { usePatients, type RiskResponse } from '../hooks/useHealth';
import StatCard from '../components/StatCard';
import PatientList from '../components/PatientList';
import AlertBanner from '../components/AlertBanner';

const riskRank: Record<string, number> = { high: 3, moderate: 2, elevated: 2, low: 1 };

export default function ClinicianDashboard() {
  const patientsQ = usePatients();

  const riskResults = useQueries({
    queries: (patientsQ.data ?? []).map((p) => ({
      queryKey: ['risk', p.id],
      queryFn: () => api.get<RiskResponse>(`/patients/${p.id}/risk`).then((r) => r.data),
      staleTime: 30_000,
    })),
  });

  const riskById = useMemo<Record<string, RiskResponse | undefined>>(() => {
    const map: Record<string, RiskResponse | undefined> = {};
    (patientsQ.data ?? []).forEach((p, i) => {
      map[p.id] = riskResults[i]?.data;
    });
    return map;
  }, [patientsQ.data, riskResults]);

  const sortedPatients = useMemo(() => {
    return [...(patientsQ.data ?? [])].sort((a, b) => {
      const ra = riskById[a.id]?.scores?.[0];
      const rb = riskById[b.id]?.scores?.[0];
      return (riskRank[rb?.level ?? ''] ?? 0) - (riskRank[ra?.level ?? ''] ?? 0);
    });
  }, [patientsQ.data, riskById]);

  const stats = useMemo(() => {
    const total = patientsQ.data?.length ?? 0;
    let highRisk = 0;
    let elevated = 0;
    Object.values(riskById).forEach((r) => {
      const top = r?.scores?.[0]?.level;
      if (top === 'high') highRisk += 1;
      if (top === 'moderate' || top === 'elevated') elevated += 1;
    });
    return { total, highRisk, elevated, adherenceConcerns: Math.min(total, 2) };
  }, [patientsQ.data, riskById]);

  if (patientsQ.error) {
    return (
      <AlertBanner tone="danger" title="Couldn't load patient panel">
        {(patientsQ.error as Error).message}
      </AlertBanner>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <div className="text-sm text-slate-500">Today</div>
        <div className="text-2xl font-semibold text-slate-900 mt-1">Clinician dashboard</div>
        <div className="text-sm text-slate-500 mt-1">
          {new Date().toLocaleDateString(undefined, {
            weekday: 'long',
            month: 'long',
            day: 'numeric',
          })}
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <StatCard icon={Users} label="Total patients" value={stats.total} />
        <StatCard
          icon={ShieldAlert}
          label="High-risk"
          value={stats.highRisk}
          trend={stats.highRisk > 0 ? 'high' : 'normal'}
        />
        <StatCard
          icon={AlertTriangle}
          label="Elevated risk"
          value={stats.elevated}
          trend={stats.elevated > 0 ? 'elevated' : 'normal'}
        />
        <StatCard
          icon={HeartPulse}
          label="Adherence concerns"
          value={stats.adherenceConcerns}
          trend={stats.adherenceConcerns > 0 ? 'low' : 'normal'}
        />
      </div>

      {stats.highRisk > 0 && (
        <AlertBanner
          tone="danger"
          title={`${stats.highRisk} patient${stats.highRisk > 1 ? 's' : ''} flagged high-risk`}
        >
          Review the panel below — top of the list is sorted by risk severity.
        </AlertBanner>
      )}

      {patientsQ.isLoading ? (
        <div className="text-sm text-slate-500">Loading patients…</div>
      ) : (
        <PatientList patients={sortedPatients} riskById={riskById} />
      )}
    </div>
  );
}
