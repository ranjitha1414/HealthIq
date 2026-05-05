import { Link } from 'react-router-dom';
import { ageFromDob, initials, levelToPill } from '../lib/format';
import type { Patient, RiskResponse } from '../hooks/useHealth';

export default function PatientList({
  patients = [],
  riskById = {},
}: {
  patients: Patient[];
  riskById: Record<string, RiskResponse | undefined>;
}) {
  return (
    <div className="card overflow-hidden p-0">
      <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
        <div>
          <div className="card-title">Patient panel</div>
          <div className="text-base font-semibold text-slate-900 mt-1">
            {patients.length} patients
          </div>
        </div>
        <div className="text-xs text-slate-500">Sorted by highest risk</div>
      </div>
      <div className="overflow-x-auto">
        <table className="min-w-full text-sm">
          <thead>
            <tr className="text-left text-xs uppercase tracking-wide text-slate-500 bg-slate-50">
              <th className="px-5 py-2.5 font-medium">Patient</th>
              <th className="px-5 py-2.5 font-medium">Conditions</th>
              <th className="px-5 py-2.5 font-medium">Top risk</th>
              <th className="px-5 py-2.5 font-medium">Last visit</th>
              <th className="px-5 py-2.5 font-medium" />
            </tr>
          </thead>
          <tbody>
            {patients.map((p) => {
              const top = riskById[p.id]?.scores?.[0];
              return (
                <tr key={p.id} className="border-t border-slate-100 hover:bg-slate-50/60">
                  <td className="px-5 py-3">
                    <div className="flex items-center gap-3">
                      <div
                        className="w-9 h-9 rounded-full grid place-items-center text-xs font-semibold text-white shrink-0"
                        style={{ background: p.avatarColor }}
                      >
                        {initials(p.name)}
                      </div>
                      <div className="min-w-0">
                        <div className="font-medium text-slate-900 truncate">{p.name}</div>
                        <div className="text-xs text-slate-500">
                          {p.sex} · {ageFromDob(p.dob)} y · {p.mrn}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td className="px-5 py-3">
                    <div className="flex flex-wrap gap-1">
                      {p.primaryConditions.map((c) => (
                        <span key={c} className="pill-blue">
                          {c}
                        </span>
                      ))}
                    </div>
                  </td>
                  <td className="px-5 py-3">
                    {top ? (
                      <div className="flex items-center gap-2">
                        <span className={levelToPill(top.level)}>{top.level}</span>
                        <span className="text-xs text-slate-500 truncate max-w-[180px]">
                          {top.name}
                        </span>
                      </div>
                    ) : (
                      <span className="text-xs text-slate-400">—</span>
                    )}
                  </td>
                  <td className="px-5 py-3 text-slate-500 text-xs">
                    {new Date(p.lastVisit).toLocaleDateString()}
                  </td>
                  <td className="px-5 py-3 text-right">
                    <Link
                      to={`/patients/${p.id}`}
                      className="text-clinical-600 hover:text-clinical-700 text-xs font-medium"
                    >
                      Open chart →
                    </Link>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
