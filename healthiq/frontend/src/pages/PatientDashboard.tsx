import { Heart, Activity, Droplet, Moon, Footprints, Gauge } from 'lucide-react';
import { useAuth } from '../auth/AuthContext';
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
import AIChat from '../components/AIChat';
import AppointmentsList from '../components/AppointmentsList';
import CareTeam from '../components/CareTeam';
import AlertBanner from '../components/AlertBanner';
import QuickAddReading from '../components/QuickAddReading';
import HealthInsights from '../components/HealthInsights';

export default function PatientDashboard() {
  const { user } = useAuth();
  const patientId = user?.patientId ?? undefined;

  const patientQ = usePatient(patientId);
  const vitalsQ = useVitals(patientId);
  const labsQ = useLabs(patientId);
  const medsQ = useMedications(patientId);
  const riskQ = useRisk(patientId);
  const apptsQ = useAppointments(patientId);
  const teamQ = useCareTeam(patientId);

  if (!patientId) {
    return (
      <AlertBanner tone="warning" title="No patient record linked">
        Your account is signed in as a patient but isn't connected to a patient record yet. Ask an
        administrator to link your account.
      </AlertBanner>
    );
  }

  const firstError = [patientQ, vitalsQ, labsQ, medsQ, riskQ, apptsQ, teamQ].find(
    (q) => q.error
  )?.error;

  if (firstError) {
    return (
      <AlertBanner tone="danger" title="Couldn't load your dashboard">
        {(firstError as Error).message}
      </AlertBanner>
    );
  }

  if (!patientQ.data || !vitalsQ.data) {
    return <div className="text-sm text-slate-500">Loading your health data…</div>;
  }

  const patient = patientQ.data;
  const v = vitalsQ.data.summary;

  return (
    <div className="space-y-6">
      <div>
        <div className="text-sm text-slate-500">Welcome back</div>
        <div className="text-2xl font-semibold text-slate-900 mt-1">{patient.name}</div>
        <div className="text-sm text-slate-500 mt-1">
          {patient.primaryConditions.join(' · ')} · primary care: {patient.primaryProvider}
        </div>
      </div>

      <AlertBanner tone="warning" title="Glucose trending high">
        Your fasting glucose is averaging 162 mg/dL this week. A 15-minute walk after dinner has the
        largest single-action impact for you. Want me to add it to your evening routine?
      </AlertBanner>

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
            title="Heart rate & blood pressure"
          />
          <VitalsChart
            data={vitalsQ.data.series}
            keys={['glucose', 'sleepHrs']}
            title="Glucose & sleep"
          />
          <LabsPanel patientId={patientId} labs={labsQ.data} />
        </div>
        <div className="space-y-6">
          <HealthInsights patientId={patientId} />
          <QuickAddReading patientId={patientId} />
          <RiskScores data={riskQ.data} />
          <MedicationsList medications={medsQ.data ?? []} />
          <AppointmentsList appointments={apptsQ.data ?? []} />
          <CareTeam team={teamQ.data ?? []} />
          <AIChat patientId={patientId} />
        </div>
      </div>
    </div>
  );
}
