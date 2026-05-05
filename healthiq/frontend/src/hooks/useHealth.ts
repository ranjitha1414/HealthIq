import { useMutation, useQuery, type UseQueryResult } from '@tanstack/react-query';
import { api } from '../lib/api';

// ---- types ---------------------------------------------------------------
export interface Patient {
  id: string;
  name: string;
  dob: string;
  sex: string;
  mrn: string;
  primaryConditions: string[];
  allergies: string[];
  primaryProvider: string;
  lastVisit: string;
  avatarColor: string;
}

export interface VitalsSummaryItem {
  value: number | string;
  unit: string;
  trend: string;
}
export interface VitalsResponse {
  summary: {
    heartRate: VitalsSummaryItem;
    bloodPressure: VitalsSummaryItem;
    glucose: VitalsSummaryItem;
    spo2: VitalsSummaryItem;
    sleep: VitalsSummaryItem;
    steps: VitalsSummaryItem;
  };
  series: Array<{
    date: string;
    hr: number;
    systolic: number;
    diastolic: number;
    glucose: number;
    steps: number;
    sleepHrs: number;
  }>;
}

export type LabFlag = 'normal' | 'low' | 'high' | 'critical';
export interface LabResult {
  name: string;
  value: number;
  unit: string;
  refRange: string;
  flag: LabFlag;
}
export interface LabsResponse {
  panelDate: string;
  results: LabResult[];
}

export type InteractionRisk = 'low' | 'moderate' | 'high';
export interface Medication {
  name: string;
  dose: string;
  frequency: string;
  indication: string;
  adherencePct: number;
  refillDate: string;
  interactionRisk: InteractionRisk;
}

export type RiskLevel = 'low' | 'moderate' | 'elevated' | 'high';
export interface RiskScore {
  name: string;
  value: number;
  unit: string;
  level: RiskLevel;
  drivers: string[];
}
export interface RiskResponse {
  summary: string;
  scores: RiskScore[];
}

export type AppointmentStatus = 'upcoming' | 'completed' | 'cancelled';
export interface Appointment {
  id: string;
  date: string;
  time: string;
  with: string;
  type: string;
  modality: string;
  status: AppointmentStatus;
}

export interface CareTeamMember {
  name: string;
  role: string;
  phone: string;
  email: string;
}

export interface ChatResponse {
  reply: string;
  patientId: string | null;
  generatedAt: string;
  mode?: string;
  ragUsed?: boolean;
}
export interface InterpretLabsResponse {
  patientId: string;
  panelDate: string;
  summary: string;
  highlights: Array<{ name: string; value: string; flag: string; note: string }>;
}

// ---- query helpers -------------------------------------------------------
function getJson<T>(url: string): Promise<T> {
  return api.get<T>(url).then((r) => r.data);
}

// ---- hooks ---------------------------------------------------------------
export function usePatients(enabled = true): UseQueryResult<Patient[]> {
  return useQuery({
    queryKey: ['patients'],
    queryFn: () => getJson<Patient[]>('/patients'),
    enabled,
  });
}

export function usePatient(id: string | undefined) {
  return useQuery({
    queryKey: ['patient', id],
    queryFn: () => getJson<Patient>(`/patients/${id}`),
    enabled: !!id,
  });
}

export function useVitals(id: string | undefined) {
  return useQuery({
    queryKey: ['vitals', id],
    queryFn: () => getJson<VitalsResponse>(`/patients/${id}/vitals`),
    enabled: !!id,
  });
}

export function useLabs(id: string | undefined) {
  return useQuery({
    queryKey: ['labs', id],
    queryFn: () => getJson<LabsResponse>(`/patients/${id}/labs`),
    enabled: !!id,
  });
}

export function useMedications(id: string | undefined) {
  return useQuery({
    queryKey: ['medications', id],
    queryFn: () => getJson<Medication[]>(`/patients/${id}/medications`),
    enabled: !!id,
  });
}

export function useRisk(id: string | undefined) {
  return useQuery({
    queryKey: ['risk', id],
    queryFn: () => getJson<RiskResponse>(`/patients/${id}/risk`),
    enabled: !!id,
  });
}

export function useAppointments(id: string | undefined) {
  return useQuery({
    queryKey: ['appointments', id],
    queryFn: () => getJson<Appointment[]>(`/patients/${id}/appointments`),
    enabled: !!id,
  });
}

export function useCareTeam(id: string | undefined) {
  return useQuery({
    queryKey: ['care-team', id],
    queryFn: () => getJson<CareTeamMember[]>(`/patients/${id}/care-team`),
    enabled: !!id,
  });
}

export function useChatMutation() {
  return useMutation({
    mutationFn: (vars: { message: string; patientId?: string; provider?: 'claude' | 'openai' }) =>
      api.post<ChatResponse>('/ai/chat', vars).then((r) => r.data),
  });
}

export function useInterpretLabsMutation() {
  return useMutation({
    mutationFn: (vars: { patientId: string }) =>
      api.post<InterpretLabsResponse>('/ai/interpret-labs', vars).then((r) => r.data),
  });
}
