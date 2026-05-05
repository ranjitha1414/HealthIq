import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Heart, Gauge, Droplet, Activity, Moon, Footprints } from 'lucide-react';
import { ageFromDob, initials } from '../lib/format';
import {
  usePatient,
  useVitals,
  useLabs,
  useMedications,
  useRisk,
  useAppointments,
  useCareTeam,
} from '../hooks/useHealth';
import StatCard from '../components/StatCard';
import VitalsChart from '../components/VitalsChart';
import LabsPanel from '../components/LabsPanel';
import MedicationsList from '../components/MedicationsList';
import RiskScores from '../components/RiskScores';
import AppointmentsList from '../components/AppointmentsList';
import CareTeam from '../components/CareTeam';
import AIChat from '../components/AIChat';
import AlertBanner from '../components/AlertBanner';
import HealthInsights from '../components/HealthInsights';

export default function PatientDetail() {
  const { id } = useParams<{ id: string }>();
  const patientQ = usePatient(id);
  const vitalsQ = useVitals(id);
  const labsQ = useLabs(id);
  const medsQ = useMedications(id);
  const riskQ = useRisk(id);
  const apptsQ = useAppointments(id);
  const teamQ = useCareTeam(id);

  const firstError = [patientQ, vitalsQ, labsQ, medsQ, riskQ, apptsQ, teamQ].find(
    (q) => q.error
  )?.error;
  if (firstError) {
    return (
      <AlertBanner tone="danger" title="Couldn't load patient">
        {(firstError as Error).message}
      </AlertBanner>
    );
  }
  if (!patientQ.data || !vitalsQ.data || !id) {
    return <div className="text-sm text-slate-500">Loading patient chart…</div>;
  }

  const patient = patientQ.data;
  const v = vitalsQ.data.summary;

  return (
    <div className="space-y-6">
      <Link
        to="/patients"
        className="inline-flex items-center gap-1 text-sm text-clinical-600 hover:text-clinical-700"
      >
        <ArrowLeft size={14} /> Back to panel
      </Link>

      <div className="card flex items-start gap-4">
        <div
          className="w-14 h-14 rounded-full grid place-items-center text-white text-base font-semibold shrink-0"
          style={{ background: patient.avatarColor }}
        >
          {initials(patient.name)}
        </div>
        <div className="flex-1 min-w-0">
          <div className="text-xl font-semibold text-slate-900">{patient.name}</div>
          <div className="text-sm text-slate-500 mt-0.5">
            {patient.sex} · {ageFromDob(patient.dob)} y · DOB{' '}
            {new Date(patient.dob).toISOString().slice(0, 10)} · {patient.mrn}
          </div>
          <div className="text-sm text-slate-600 mt-2">
            <span className="text-slate-500">Conditions: </span>
            {patient.primaryConditions.join(' · ') || 'None on file'}
          </div>
          {patient.allergies?.length > 0 && (
            <div className="text-sm text-red-600 mt-1">
              <span className="font-medium">Allergies: </span>
              {patient.allergies.join(', ')}
            </div>
          )}
        </div>
        <div className="text-right text-xs text-slate-500 shrink-0">
          <div>Primary provider</div>
          <div className="text-slate-800 font-medium text-sm mt-0.5">{patient.primaryProvider}</div>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-4">
        <StatCard
          icon={Heart}
          label="Heart rate"
          value={v.heartRate.value}
          unit={v.heartRate.unit}
          trend={v.heartRate.trend}
        />
        <StatCard
          icon={Gauge}
          label="Blood pressure"
          value={v.bloodPressure.value}
          unit={v.bloodPressure.unit}
          trend={v.bloodPressure.trend}
        />
        <StatCard
          icon={Droplet}
          label="Glucose"
          value={v.glucose.value}
          unit={v.glucose.unit}
          trend={v.glucose.trend}
        />
        <StatCard
          icon={Activity}
          label="SpO2"
          value={v.spo2.value}
          unit={v.spo2.unit}
          trend={v.spo2.trend}
        />
        <StatCard
          icon={Moon}
          label="Sleep"
          value={v.sleep.value}
          unit={v.sleep.unit}
          trend={v.sleep.trend}
        />
        <StatCard
          icon={Footprints}
          label="Steps"
          value={Number(v.steps.value).toLocaleString()}
          unit={v.steps.unit}
          trend={v.steps.trend}
        />
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        <div className="xl:col-span-2 space-y-6">
          <VitalsChart
            data={vitalsQ.data.series}
            keys={['hr', 'systolic', 'diastolic']}
            title="HR & BP"
          />
          <LabsPanel patientId={id} labs={labsQ.data} />
          <MedicationsList medications={medsQ.data ?? []} />
        </div>
        <div className="space-y-6">
          <HealthInsights patientId={id} />
          <RiskScores data={riskQ.data} />
          <AppointmentsList appointments={apptsQ.data ?? []} />
          <CareTeam team={teamQ.data ?? []} />
          <AIChat patientId={id} />
        </div>
      </div>
    </div>
  );
}
