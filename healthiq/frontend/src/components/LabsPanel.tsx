import { useState } from 'react';
import { Sparkles } from 'lucide-react';
import {
  useInterpretLabsMutation,
  type InterpretLabsResponse,
  type LabsResponse,
} from '../hooks/useHealth';
import { flagToPill, formatDate } from '../lib/format';
import { apiErrorMessage } from '../lib/api';

export default function LabsPanel({
  patientId,
  labs,
}: {
  patientId: string;
  labs: LabsResponse | undefined;
}) {
  const [interp, setInterp] = useState<InterpretLabsResponse | { summary: string } | null>(null);
  const mutation = useInterpretLabsMutation();

  async function runInterpretation() {
    setInterp(null);
    try {
      const r = await mutation.mutateAsync({ patientId });
      setInterp(r);
    } catch (e) {
      setInterp({ summary: `Interpretation failed: ${apiErrorMessage(e)}` });
    }
  }

  if (!labs) return <div className="card text-sm text-slate-500">Loading labs…</div>;

  return (
    <div className="card">
      <div className="flex items-start justify-between gap-3 mb-4">
        <div>
          <div className="card-title">Laboratory results</div>
          <div className="text-base font-semibold text-slate-900 mt-1">
            Panel from {formatDate(labs.panelDate)}
          </div>
        </div>
        <button
          onClick={runInterpretation}
          disabled={mutation.isPending}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-clinical-500 text-white hover:bg-clinical-600 disabled:opacity-60"
        >
          <Sparkles size={14} />
          {mutation.isPending ? 'Interpreting…' : 'AI interpretation'}
        </button>
      </div>

      {interp && (
        <div className="mb-4 p-3 rounded-lg bg-clinical-50 border border-clinical-100 text-sm text-slate-700">
          <div className="flex items-center gap-2 mb-1 text-clinical-700 text-xs font-semibold">
            <Sparkles size={12} /> AI summary
          </div>
          {interp.summary}
        </div>
      )}

      <div className="overflow-x-auto -mx-2">
        <table className="min-w-full text-sm">
          <thead>
            <tr className="text-left text-xs uppercase tracking-wide text-slate-500">
              <th className="py-2 px-2 font-medium">Test</th>
              <th className="py-2 px-2 font-medium text-right">Result</th>
              <th className="py-2 px-2 font-medium">Reference</th>
              <th className="py-2 px-2 font-medium">Flag</th>
            </tr>
          </thead>
          <tbody>
            {labs.results.map((r) => (
              <tr key={r.name} className="border-t border-slate-100">
                <td className="py-2.5 px-2 text-slate-800">{r.name}</td>
                <td className="py-2.5 px-2 text-right tabular-nums font-medium text-slate-900">
                  {r.value} <span className="text-xs text-slate-500">{r.unit}</span>
                </td>
                <td className="py-2.5 px-2 text-slate-500 text-xs">{r.refRange}</td>
                <td className="py-2.5 px-2">
                  <span className={flagToPill(r.flag)}>{r.flag}</span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
