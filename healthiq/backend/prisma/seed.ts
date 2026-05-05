/**
 * Seed script — populates the SQLite database with demo patients, vitals, labs,
 * medications, risk scores, appointments, care team, and demo user accounts
 * for both patient and clinician roles.
 *
 * Run with: npm run db:seed
 */
import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

const PATIENTS = [
  {
    id: 'p-001',
    name: 'Maya Patel',
    dob: '1987-03-12',
    sex: 'F',
    mrn: 'MRN-48211',
    primaryConditions: ['Type 2 Diabetes', 'Hypertension'],
    allergies: ['Penicillin'],
    primaryProvider: 'Dr. Lena Okonkwo',
    lastVisit: '2026-04-12',
    avatarColor: '#3b82f6',
  },
  {
    id: 'p-002',
    name: 'James Rivera',
    dob: '1962-11-04',
    sex: 'M',
    mrn: 'MRN-48772',
    primaryConditions: ['Coronary Artery Disease', 'Hyperlipidemia'],
    allergies: ['Sulfa drugs'],
    primaryProvider: 'Dr. Lena Okonkwo',
    lastVisit: '2026-04-22',
    avatarColor: '#0ea5e9',
  },
  {
    id: 'p-003',
    name: 'Sofia Nakamura',
    dob: '1995-07-29',
    sex: 'F',
    mrn: 'MRN-49105',
    primaryConditions: ['Asthma'],
    allergies: [],
    primaryProvider: 'Dr. Marcus Hill',
    lastVisit: '2026-03-30',
    avatarColor: '#10b981',
  },
  {
    id: 'p-004',
    name: 'Aaron Goldberg',
    dob: '1955-01-22',
    sex: 'M',
    mrn: 'MRN-49344',
    primaryConditions: ['CHF (Stage II)', 'Atrial Fibrillation', 'CKD Stage 3'],
    allergies: ['Iodine contrast'],
    primaryProvider: 'Dr. Lena Okonkwo',
    lastVisit: '2026-04-28',
    avatarColor: '#f97316',
  },
  {
    id: 'p-005',
    name: 'Priya Singh',
    dob: '1978-09-17',
    sex: 'F',
    mrn: 'MRN-49801',
    primaryConditions: ['Migraine', 'Anxiety'],
    allergies: [],
    primaryProvider: 'Dr. Marcus Hill',
    lastVisit: '2026-04-19',
    avatarColor: '#a855f7',
  },
  {
    id: 'p-006',
    name: 'Ethan Brooks',
    dob: '1990-05-08',
    sex: 'M',
    mrn: 'MRN-50122',
    primaryConditions: ['Pre-diabetes', 'Obesity'],
    allergies: [],
    primaryProvider: 'Dr. Lena Okonkwo',
    lastVisit: '2026-04-25',
    avatarColor: '#14b8a6',
  },
];

const VITALS_SUMMARY: Record<
  string,
  {
    hr: number;
    hrT: string;
    bp: string;
    bpT: string;
    glu: number;
    gluT: string;
    spo2: number;
    spo2T: string;
    sleep: number;
    sleepT: string;
    steps: number;
    stepsT: string;
  }
> = {
  'p-001': {
    hr: 78,
    hrT: 'stable',
    bp: '132/86',
    bpT: 'elevated',
    glu: 162,
    gluT: 'high',
    spo2: 98,
    spo2T: 'normal',
    sleep: 6.4,
    sleepT: 'low',
    steps: 6420,
    stepsT: 'below goal',
  },
  'p-002': {
    hr: 64,
    hrT: 'stable',
    bp: '118/76',
    bpT: 'normal',
    glu: 102,
    gluT: 'normal',
    spo2: 96,
    spo2T: 'normal',
    sleep: 7.1,
    sleepT: 'normal',
    steps: 4150,
    stepsT: 'below goal',
  },
  'p-003': {
    hr: 71,
    hrT: 'stable',
    bp: '112/72',
    bpT: 'normal',
    glu: 91,
    gluT: 'normal',
    spo2: 97,
    spo2T: 'normal',
    sleep: 7.8,
    sleepT: 'normal',
    steps: 9120,
    stepsT: 'on goal',
  },
  'p-004': {
    hr: 88,
    hrT: 'high',
    bp: '146/92',
    bpT: 'elevated',
    glu: 118,
    gluT: 'normal',
    spo2: 93,
    spo2T: 'low',
    sleep: 5.8,
    sleepT: 'low',
    steps: 2150,
    stepsT: 'below goal',
  },
  'p-005': {
    hr: 74,
    hrT: 'stable',
    bp: '120/78',
    bpT: 'normal',
    glu: 95,
    gluT: 'normal',
    spo2: 98,
    spo2T: 'normal',
    sleep: 6.9,
    sleepT: 'normal',
    steps: 7430,
    stepsT: 'near goal',
  },
  'p-006': {
    hr: 82,
    hrT: 'stable',
    bp: '128/84',
    bpT: 'elevated',
    glu: 112,
    gluT: 'borderline',
    spo2: 97,
    spo2T: 'normal',
    sleep: 6.0,
    sleepT: 'low',
    steps: 5200,
    stepsT: 'below goal',
  },
};

const VITALS_SERIES: Record<
  string,
  Array<{
    date: string;
    hr: number;
    systolic: number;
    diastolic: number;
    glucose: number;
    steps: number;
    sleepHrs: number;
  }>
> = {
  'p-001': [
    {
      date: '2026-04-26',
      hr: 76,
      systolic: 128,
      diastolic: 82,
      glucose: 155,
      steps: 5800,
      sleepHrs: 6.1,
    },
    {
      date: '2026-04-27',
      hr: 79,
      systolic: 134,
      diastolic: 86,
      glucose: 168,
      steps: 7200,
      sleepHrs: 6.5,
    },
    {
      date: '2026-04-28',
      hr: 75,
      systolic: 130,
      diastolic: 84,
      glucose: 158,
      steps: 5100,
      sleepHrs: 6.8,
    },
    {
      date: '2026-04-29',
      hr: 80,
      systolic: 136,
      diastolic: 88,
      glucose: 174,
      steps: 6300,
      sleepHrs: 5.9,
    },
    {
      date: '2026-04-30',
      hr: 78,
      systolic: 131,
      diastolic: 85,
      glucose: 161,
      steps: 7100,
      sleepHrs: 6.7,
    },
    {
      date: '2026-05-01',
      hr: 77,
      systolic: 129,
      diastolic: 83,
      glucose: 156,
      steps: 8200,
      sleepHrs: 6.3,
    },
    {
      date: '2026-05-02',
      hr: 78,
      systolic: 132,
      diastolic: 86,
      glucose: 162,
      steps: 6420,
      sleepHrs: 6.4,
    },
  ],
  'p-002': [
    {
      date: '2026-04-26',
      hr: 62,
      systolic: 120,
      diastolic: 78,
      glucose: 99,
      steps: 3800,
      sleepHrs: 7.0,
    },
    {
      date: '2026-04-27',
      hr: 66,
      systolic: 116,
      diastolic: 74,
      glucose: 104,
      steps: 4400,
      sleepHrs: 6.8,
    },
    {
      date: '2026-04-28',
      hr: 64,
      systolic: 122,
      diastolic: 80,
      glucose: 101,
      steps: 3500,
      sleepHrs: 7.4,
    },
    {
      date: '2026-04-29',
      hr: 63,
      systolic: 118,
      diastolic: 76,
      glucose: 98,
      steps: 4900,
      sleepHrs: 7.2,
    },
    {
      date: '2026-04-30',
      hr: 65,
      systolic: 117,
      diastolic: 75,
      glucose: 105,
      steps: 4100,
      sleepHrs: 6.9,
    },
    {
      date: '2026-05-01',
      hr: 64,
      systolic: 119,
      diastolic: 77,
      glucose: 100,
      steps: 4600,
      sleepHrs: 7.3,
    },
    {
      date: '2026-05-02',
      hr: 64,
      systolic: 118,
      diastolic: 76,
      glucose: 102,
      steps: 4150,
      sleepHrs: 7.1,
    },
  ],
  'p-003': [
    {
      date: '2026-04-26',
      hr: 70,
      systolic: 110,
      diastolic: 70,
      glucose: 88,
      steps: 8800,
      sleepHrs: 7.6,
    },
    {
      date: '2026-04-27',
      hr: 72,
      systolic: 114,
      diastolic: 73,
      glucose: 92,
      steps: 9500,
      sleepHrs: 7.8,
    },
    {
      date: '2026-04-28',
      hr: 71,
      systolic: 113,
      diastolic: 72,
      glucose: 89,
      steps: 8200,
      sleepHrs: 8.0,
    },
    {
      date: '2026-04-29',
      hr: 70,
      systolic: 111,
      diastolic: 71,
      glucose: 90,
      steps: 9700,
      sleepHrs: 7.5,
    },
    {
      date: '2026-04-30',
      hr: 73,
      systolic: 115,
      diastolic: 74,
      glucose: 93,
      steps: 8900,
      sleepHrs: 7.9,
    },
    {
      date: '2026-05-01',
      hr: 71,
      systolic: 112,
      diastolic: 72,
      glucose: 91,
      steps: 9300,
      sleepHrs: 7.7,
    },
    {
      date: '2026-05-02',
      hr: 71,
      systolic: 112,
      diastolic: 72,
      glucose: 91,
      steps: 9120,
      sleepHrs: 7.8,
    },
  ],
  'p-004': [
    {
      date: '2026-04-26',
      hr: 86,
      systolic: 144,
      diastolic: 90,
      glucose: 115,
      steps: 1900,
      sleepHrs: 5.5,
    },
    {
      date: '2026-04-27',
      hr: 90,
      systolic: 148,
      diastolic: 94,
      glucose: 122,
      steps: 2400,
      sleepHrs: 5.8,
    },
    {
      date: '2026-04-28',
      hr: 87,
      systolic: 145,
      diastolic: 91,
      glucose: 116,
      steps: 1800,
      sleepHrs: 6.1,
    },
    {
      date: '2026-04-29',
      hr: 89,
      systolic: 150,
      diastolic: 95,
      glucose: 124,
      steps: 2200,
      sleepHrs: 5.4,
    },
    {
      date: '2026-04-30',
      hr: 88,
      systolic: 147,
      diastolic: 93,
      glucose: 119,
      steps: 2300,
      sleepHrs: 5.9,
    },
    {
      date: '2026-05-01',
      hr: 91,
      systolic: 152,
      diastolic: 96,
      glucose: 121,
      steps: 1950,
      sleepHrs: 5.6,
    },
    {
      date: '2026-05-02',
      hr: 88,
      systolic: 146,
      diastolic: 92,
      glucose: 118,
      steps: 2150,
      sleepHrs: 5.8,
    },
  ],
  'p-005': [
    {
      date: '2026-04-26',
      hr: 73,
      systolic: 118,
      diastolic: 76,
      glucose: 92,
      steps: 7100,
      sleepHrs: 6.8,
    },
    {
      date: '2026-04-27',
      hr: 75,
      systolic: 122,
      diastolic: 80,
      glucose: 96,
      steps: 7600,
      sleepHrs: 6.9,
    },
    {
      date: '2026-04-28',
      hr: 74,
      systolic: 120,
      diastolic: 78,
      glucose: 94,
      steps: 6900,
      sleepHrs: 7.1,
    },
    {
      date: '2026-04-29',
      hr: 76,
      systolic: 124,
      diastolic: 81,
      glucose: 98,
      steps: 8000,
      sleepHrs: 6.5,
    },
    {
      date: '2026-04-30',
      hr: 73,
      systolic: 119,
      diastolic: 77,
      glucose: 93,
      steps: 7400,
      sleepHrs: 7.0,
    },
    {
      date: '2026-05-01',
      hr: 74,
      systolic: 121,
      diastolic: 79,
      glucose: 95,
      steps: 7800,
      sleepHrs: 6.8,
    },
    {
      date: '2026-05-02',
      hr: 74,
      systolic: 120,
      diastolic: 78,
      glucose: 95,
      steps: 7430,
      sleepHrs: 6.9,
    },
  ],
  'p-006': [
    {
      date: '2026-04-26',
      hr: 80,
      systolic: 126,
      diastolic: 82,
      glucose: 108,
      steps: 4800,
      sleepHrs: 5.8,
    },
    {
      date: '2026-04-27',
      hr: 84,
      systolic: 130,
      diastolic: 86,
      glucose: 115,
      steps: 5500,
      sleepHrs: 6.0,
    },
    {
      date: '2026-04-28',
      hr: 81,
      systolic: 127,
      diastolic: 83,
      glucose: 110,
      steps: 4600,
      sleepHrs: 6.2,
    },
    {
      date: '2026-04-29',
      hr: 83,
      systolic: 132,
      diastolic: 87,
      glucose: 118,
      steps: 5300,
      sleepHrs: 5.7,
    },
    {
      date: '2026-04-30',
      hr: 82,
      systolic: 128,
      diastolic: 84,
      glucose: 113,
      steps: 5100,
      sleepHrs: 6.0,
    },
    {
      date: '2026-05-01',
      hr: 85,
      systolic: 131,
      diastolic: 86,
      glucose: 116,
      steps: 5800,
      sleepHrs: 5.9,
    },
    {
      date: '2026-05-02',
      hr: 82,
      systolic: 128,
      diastolic: 84,
      glucose: 112,
      steps: 5200,
      sleepHrs: 6.0,
    },
  ],
};

const LABS: Record<
  string,
  {
    panelDate: string;
    results: Array<{ name: string; value: number; unit: string; refRange: string; flag: string }>;
  }
> = {
  'p-001': {
    panelDate: '2026-04-12',
    results: [
      { name: 'HbA1c', value: 7.8, unit: '%', refRange: '<5.7', flag: 'high' },
      { name: 'Fasting Glucose', value: 154, unit: 'mg/dL', refRange: '70-99', flag: 'high' },
      { name: 'LDL Cholesterol', value: 138, unit: 'mg/dL', refRange: '<100', flag: 'high' },
      { name: 'HDL Cholesterol', value: 42, unit: 'mg/dL', refRange: '>50', flag: 'low' },
      { name: 'Triglycerides', value: 198, unit: 'mg/dL', refRange: '<150', flag: 'high' },
      { name: 'Creatinine', value: 0.9, unit: 'mg/dL', refRange: '0.6-1.1', flag: 'normal' },
      { name: 'eGFR', value: 92, unit: 'mL/min/1.73', refRange: '>60', flag: 'normal' },
      { name: 'ALT', value: 28, unit: 'U/L', refRange: '7-56', flag: 'normal' },
    ],
  },
  'p-002': {
    panelDate: '2026-04-22',
    results: [
      { name: 'HbA1c', value: 5.6, unit: '%', refRange: '<5.7', flag: 'normal' },
      { name: 'LDL Cholesterol', value: 88, unit: 'mg/dL', refRange: '<100', flag: 'normal' },
      { name: 'HDL Cholesterol', value: 54, unit: 'mg/dL', refRange: '>40', flag: 'normal' },
      { name: 'Total Cholesterol', value: 172, unit: 'mg/dL', refRange: '<200', flag: 'normal' },
      { name: 'hs-CRP', value: 1.8, unit: 'mg/L', refRange: '<1.0', flag: 'high' },
      { name: 'Troponin I', value: 0.02, unit: 'ng/mL', refRange: '<0.04', flag: 'normal' },
      { name: 'Creatinine', value: 1.0, unit: 'mg/dL', refRange: '0.6-1.2', flag: 'normal' },
    ],
  },
  'p-003': {
    panelDate: '2026-03-30',
    results: [
      { name: 'WBC', value: 6.8, unit: '10^3/uL', refRange: '4.0-11.0', flag: 'normal' },
      { name: 'Eosinophils', value: 7, unit: '%', refRange: '<5', flag: 'high' },
      { name: 'IgE (total)', value: 312, unit: 'kU/L', refRange: '<100', flag: 'high' },
      { name: 'FeNO', value: 38, unit: 'ppb', refRange: '<25', flag: 'high' },
    ],
  },
  'p-004': {
    panelDate: '2026-04-28',
    results: [
      { name: 'BNP', value: 612, unit: 'pg/mL', refRange: '<100', flag: 'high' },
      { name: 'Creatinine', value: 1.7, unit: 'mg/dL', refRange: '0.6-1.2', flag: 'high' },
      { name: 'eGFR', value: 42, unit: 'mL/min/1.73', refRange: '>60', flag: 'low' },
      { name: 'Potassium', value: 5.2, unit: 'mmol/L', refRange: '3.5-5.0', flag: 'high' },
      { name: 'INR', value: 2.4, unit: '', refRange: '2.0-3.0', flag: 'normal' },
    ],
  },
  'p-005': {
    panelDate: '2026-04-19',
    results: [
      { name: 'TSH', value: 2.1, unit: 'mIU/L', refRange: '0.4-4.0', flag: 'normal' },
      { name: 'Vitamin D, 25-OH', value: 22, unit: 'ng/mL', refRange: '30-100', flag: 'low' },
      { name: 'Ferritin', value: 28, unit: 'ng/mL', refRange: '30-200', flag: 'low' },
      { name: 'Hemoglobin', value: 12.6, unit: 'g/dL', refRange: '12.0-15.5', flag: 'normal' },
    ],
  },
  'p-006': {
    panelDate: '2026-04-25',
    results: [
      { name: 'HbA1c', value: 6.2, unit: '%', refRange: '<5.7', flag: 'high' },
      { name: 'Fasting Glucose', value: 108, unit: 'mg/dL', refRange: '70-99', flag: 'high' },
      { name: 'LDL Cholesterol', value: 122, unit: 'mg/dL', refRange: '<100', flag: 'high' },
      { name: 'ALT', value: 48, unit: 'U/L', refRange: '7-56', flag: 'normal' },
      { name: 'BMI', value: 32.4, unit: 'kg/m2', refRange: '18.5-24.9', flag: 'high' },
    ],
  },
};

const MEDS: Record<
  string,
  Array<{
    name: string;
    dose: string;
    frequency: string;
    indication: string;
    adherencePct: number;
    refillDate: string;
    interactionRisk: string;
  }>
> = {
  'p-001': [
    {
      name: 'Metformin',
      dose: '1000 mg',
      frequency: 'twice daily',
      indication: 'Type 2 Diabetes',
      adherencePct: 92,
      refillDate: '2026-05-18',
      interactionRisk: 'low',
    },
    {
      name: 'Lisinopril',
      dose: '20 mg',
      frequency: 'once daily',
      indication: 'Hypertension',
      adherencePct: 86,
      refillDate: '2026-05-09',
      interactionRisk: 'low',
    },
    {
      name: 'Atorvastatin',
      dose: '40 mg',
      frequency: 'nightly',
      indication: 'Hyperlipidemia',
      adherencePct: 74,
      refillDate: '2026-05-22',
      interactionRisk: 'moderate',
    },
  ],
  'p-002': [
    {
      name: 'Aspirin',
      dose: '81 mg',
      frequency: 'once daily',
      indication: 'Cardioprotection',
      adherencePct: 97,
      refillDate: '2026-06-01',
      interactionRisk: 'low',
    },
    {
      name: 'Atorvastatin',
      dose: '80 mg',
      frequency: 'nightly',
      indication: 'CAD / Hyperlipidemia',
      adherencePct: 95,
      refillDate: '2026-05-15',
      interactionRisk: 'moderate',
    },
    {
      name: 'Metoprolol succinate',
      dose: '50 mg',
      frequency: 'once daily',
      indication: 'CAD',
      adherencePct: 91,
      refillDate: '2026-05-12',
      interactionRisk: 'low',
    },
  ],
  'p-003': [
    {
      name: 'Albuterol HFA',
      dose: '90 mcg',
      frequency: 'PRN inhaler',
      indication: 'Asthma',
      adherencePct: 100,
      refillDate: '2026-07-04',
      interactionRisk: 'low',
    },
    {
      name: 'Fluticasone',
      dose: '110 mcg',
      frequency: 'twice daily',
      indication: 'Asthma',
      adherencePct: 78,
      refillDate: '2026-05-11',
      interactionRisk: 'low',
    },
  ],
  'p-004': [
    {
      name: 'Furosemide',
      dose: '40 mg',
      frequency: 'once daily',
      indication: 'CHF',
      adherencePct: 88,
      refillDate: '2026-05-06',
      interactionRisk: 'moderate',
    },
    {
      name: 'Apixaban',
      dose: '5 mg',
      frequency: 'twice daily',
      indication: 'Atrial fibrillation',
      adherencePct: 94,
      refillDate: '2026-05-10',
      interactionRisk: 'high',
    },
    {
      name: 'Metoprolol succinate',
      dose: '100 mg',
      frequency: 'once daily',
      indication: 'CHF / AFib',
      adherencePct: 90,
      refillDate: '2026-05-14',
      interactionRisk: 'low',
    },
    {
      name: 'Spironolactone',
      dose: '25 mg',
      frequency: 'once daily',
      indication: 'CHF',
      adherencePct: 82,
      refillDate: '2026-05-19',
      interactionRisk: 'moderate',
    },
  ],
  'p-005': [
    {
      name: 'Sumatriptan',
      dose: '100 mg',
      frequency: 'PRN migraine',
      indication: 'Migraine',
      adherencePct: 100,
      refillDate: '2026-08-01',
      interactionRisk: 'low',
    },
    {
      name: 'Sertraline',
      dose: '50 mg',
      frequency: 'once daily',
      indication: 'Anxiety',
      adherencePct: 89,
      refillDate: '2026-05-20',
      interactionRisk: 'moderate',
    },
  ],
  'p-006': [
    {
      name: 'Metformin',
      dose: '500 mg',
      frequency: 'once daily',
      indication: 'Pre-diabetes',
      adherencePct: 71,
      refillDate: '2026-05-08',
      interactionRisk: 'low',
    },
  ],
};

const RISK: Record<
  string,
  {
    summary: string;
    scores: Array<{ name: string; value: number; unit: string; level: string; drivers: string[] }>;
  }
> = {
  'p-001': {
    summary:
      'Moderate cardiovascular risk driven by uncontrolled glycemia and lipids. Tight glucose control + statin adherence are the highest-yield interventions.',
    scores: [
      {
        name: 'Cardiovascular (10-yr ASCVD)',
        value: 12,
        unit: '%',
        level: 'moderate',
        drivers: ['LDL 138', 'BP 132/86', 'HbA1c 7.8'],
      },
      {
        name: 'Diabetes progression',
        value: 38,
        unit: '%',
        level: 'elevated',
        drivers: ['HbA1c rising', 'Adherence to Atorvastatin 74%'],
      },
      {
        name: '30-day readmission',
        value: 4,
        unit: '%',
        level: 'low',
        drivers: ['No recent admit'],
      },
    ],
  },
  'p-002': {
    summary:
      'Secondary-prevention CAD patient. LDL well-controlled. Inflammation slightly elevated — consider rechecking hs-CRP in 3 months.',
    scores: [
      {
        name: 'Cardiovascular (10-yr ASCVD)',
        value: 22,
        unit: '%',
        level: 'high',
        drivers: ['Known CAD', 'Age 63', 'hs-CRP 1.8'],
      },
      {
        name: 'MI within 1 year',
        value: 6,
        unit: '%',
        level: 'moderate',
        drivers: ['Stable angina history'],
      },
      {
        name: '30-day readmission',
        value: 7,
        unit: '%',
        level: 'low',
        drivers: ['No admit in 12 mo'],
      },
    ],
  },
  'p-003': {
    summary:
      'Eosinophilic phenotype with sub-optimal controller adherence. Reinforce daily fluticasone use; consider step-up if exacerbation occurs.',
    scores: [
      {
        name: 'Asthma exacerbation (90-day)',
        value: 18,
        unit: '%',
        level: 'moderate',
        drivers: ['FeNO 38', 'Eosinophilia', 'Inhaled steroid adherence 78%'],
      },
    ],
  },
  'p-004': {
    summary:
      'High readmission risk: volume overload signals + CKD progression. Anticoagulation appropriate but watch for bleeding given HAS-BLED 3.',
    scores: [
      {
        name: '30-day readmission',
        value: 31,
        unit: '%',
        level: 'high',
        drivers: ['BNP 612', 'eGFR 42', 'Age 71'],
      },
      {
        name: 'Stroke (CHA2DS2-VASc)',
        value: 5,
        unit: 'score',
        level: 'high',
        drivers: ['AFib', 'HTN', 'Age 71', 'Vascular dz'],
      },
      {
        name: 'Bleeding (HAS-BLED)',
        value: 3,
        unit: 'score',
        level: 'moderate',
        drivers: ['Renal dysfunction', 'Age >65'],
      },
    ],
  },
  'p-005': {
    summary:
      'Stable on sertraline. Address vitamin D and ferritin deficiencies — both can worsen mood and migraine frequency.',
    scores: [
      {
        name: 'Migraine chronicity (1-yr)',
        value: 14,
        unit: '%',
        level: 'low',
        drivers: ['<=4 episodes/mo', 'Sleep variability'],
      },
      {
        name: 'GAD-7 trajectory',
        value: 9,
        unit: 'score',
        level: 'moderate',
        drivers: ['Self-reported worry', 'Sleep latency'],
      },
    ],
  },
  'p-006': {
    summary:
      'Pre-diabetic with strong reversibility window. 5–7% weight loss + structured activity could push HbA1c back below 5.7.',
    scores: [
      {
        name: 'Diabetes onset (5-yr)',
        value: 45,
        unit: '%',
        level: 'high',
        drivers: ['HbA1c 6.2', 'BMI 32', 'Family history'],
      },
      {
        name: 'Cardiovascular (10-yr ASCVD)',
        value: 8,
        unit: '%',
        level: 'moderate',
        drivers: ['LDL 122', 'BP 128/84'],
      },
    ],
  },
};

const APPTS: Record<
  string,
  Array<{
    id: string;
    date: string;
    time: string;
    with: string;
    type: string;
    modality: string;
    status: string;
  }>
> = {
  'p-001': [
    {
      id: 'a-001',
      date: '2026-05-09',
      time: '10:30',
      with: 'Dr. Lena Okonkwo',
      type: 'Endocrine follow-up',
      modality: 'in-person',
      status: 'upcoming',
    },
    {
      id: 'a-002',
      date: '2026-05-21',
      time: '14:00',
      with: 'Nutrition (Sara Kim, RD)',
      type: 'Diabetes coaching',
      modality: 'video',
      status: 'upcoming',
    },
    {
      id: 'a-003',
      date: '2026-04-12',
      time: '09:00',
      with: 'Dr. Lena Okonkwo',
      type: 'Annual physical',
      modality: 'in-person',
      status: 'completed',
    },
  ],
  'p-002': [
    {
      id: 'a-010',
      date: '2026-05-15',
      time: '08:30',
      with: 'Dr. Lena Okonkwo',
      type: 'Cardiology check',
      modality: 'in-person',
      status: 'upcoming',
    },
    {
      id: 'a-011',
      date: '2026-04-22',
      time: '11:00',
      with: 'Dr. Lena Okonkwo',
      type: 'Lipid panel review',
      modality: 'video',
      status: 'completed',
    },
  ],
  'p-003': [
    {
      id: 'a-020',
      date: '2026-06-04',
      time: '16:15',
      with: 'Dr. Marcus Hill',
      type: 'Asthma review',
      modality: 'video',
      status: 'upcoming',
    },
  ],
  'p-004': [
    {
      id: 'a-030',
      date: '2026-05-05',
      time: '09:45',
      with: 'Dr. Lena Okonkwo',
      type: 'CHF post-discharge',
      modality: 'in-person',
      status: 'upcoming',
    },
    {
      id: 'a-031',
      date: '2026-05-13',
      time: '13:30',
      with: 'Anticoag clinic',
      type: 'INR check',
      modality: 'in-person',
      status: 'upcoming',
    },
  ],
  'p-005': [
    {
      id: 'a-040',
      date: '2026-05-28',
      time: '15:00',
      with: 'Dr. Marcus Hill',
      type: 'Med review',
      modality: 'video',
      status: 'upcoming',
    },
  ],
  'p-006': [
    {
      id: 'a-050',
      date: '2026-05-18',
      time: '12:30',
      with: 'Dr. Lena Okonkwo',
      type: 'Pre-diabetes coaching',
      modality: 'video',
      status: 'upcoming',
    },
  ],
};

const TEAM: Record<string, Array<{ name: string; role: string; phone: string; email: string }>> = {
  'p-001': [
    {
      name: 'Dr. Lena Okonkwo',
      role: 'Primary Care Physician',
      phone: '(555) 102-7733',
      email: 'lokonkwo@healthiq.demo',
    },
    {
      name: 'Sara Kim, RD',
      role: 'Registered Dietitian',
      phone: '(555) 102-7740',
      email: 'skim@healthiq.demo',
    },
    {
      name: 'Dr. Anil Mehta',
      role: 'Endocrinologist',
      phone: '(555) 188-3320',
      email: 'amehta@healthiq.demo',
    },
  ],
  'p-002': [
    {
      name: 'Dr. Lena Okonkwo',
      role: 'Primary Care Physician',
      phone: '(555) 102-7733',
      email: 'lokonkwo@healthiq.demo',
    },
    {
      name: 'Dr. Priya Rao',
      role: 'Cardiologist',
      phone: '(555) 188-7780',
      email: 'prao@healthiq.demo',
    },
  ],
  'p-003': [
    {
      name: 'Dr. Marcus Hill',
      role: 'Primary Care Physician',
      phone: '(555) 102-7755',
      email: 'mhill@healthiq.demo',
    },
    {
      name: 'Dr. Daniela Ortiz',
      role: 'Pulmonologist',
      phone: '(555) 188-9012',
      email: 'dortiz@healthiq.demo',
    },
  ],
  'p-004': [
    {
      name: 'Dr. Lena Okonkwo',
      role: 'Primary Care Physician',
      phone: '(555) 102-7733',
      email: 'lokonkwo@healthiq.demo',
    },
    {
      name: 'Dr. Priya Rao',
      role: 'Cardiologist',
      phone: '(555) 188-7780',
      email: 'prao@healthiq.demo',
    },
    {
      name: 'Dr. Yuki Tanaka',
      role: 'Nephrologist',
      phone: '(555) 188-4421',
      email: 'ytanaka@healthiq.demo',
    },
    {
      name: 'Megan Doyle, RN',
      role: 'Care Manager',
      phone: '(555) 102-7799',
      email: 'mdoyle@healthiq.demo',
    },
  ],
  'p-005': [
    {
      name: 'Dr. Marcus Hill',
      role: 'Primary Care Physician',
      phone: '(555) 102-7755',
      email: 'mhill@healthiq.demo',
    },
    {
      name: 'Dr. Hana Lee',
      role: 'Behavioral Health',
      phone: '(555) 188-2210',
      email: 'hlee@healthiq.demo',
    },
  ],
  'p-006': [
    {
      name: 'Dr. Lena Okonkwo',
      role: 'Primary Care Physician',
      phone: '(555) 102-7733',
      email: 'lokonkwo@healthiq.demo',
    },
  ],
};

const USERS = [
  {
    email: 'maya@healthiq.demo',
    name: 'Maya Patel',
    role: 'PATIENT',
    password: 'password123',
    patientId: 'p-001',
  },
  {
    email: 'james@healthiq.demo',
    name: 'James Rivera',
    role: 'PATIENT',
    password: 'password123',
    patientId: 'p-002',
  },
  {
    email: 'dr.lena@healthiq.demo',
    name: 'Dr. Lena Okonkwo',
    role: 'CLINICIAN',
    password: 'password123',
  },
  {
    email: 'dr.marcus@healthiq.demo',
    name: 'Dr. Marcus Hill',
    role: 'CLINICIAN',
    password: 'password123',
  },
];

async function main() {
  console.log('🌱 Seeding HealthIQ database…');

  // wipe in dependency order
  await prisma.careTeamMember.deleteMany();
  await prisma.appointment.deleteMany();
  await prisma.riskScore.deleteMany();
  await prisma.riskProfile.deleteMany();
  await prisma.medication.deleteMany();
  await prisma.labResult.deleteMany();
  await prisma.labPanel.deleteMany();
  await prisma.vitalsPoint.deleteMany();
  await prisma.vitalsSummary.deleteMany();
  await prisma.user.deleteMany();
  await prisma.patient.deleteMany();

  // patients (arrays JSON-encoded for SQLite)
  for (const p of PATIENTS) {
    await prisma.patient.create({
      data: {
        id: p.id,
        name: p.name,
        dob: new Date(p.dob),
        sex: p.sex,
        mrn: p.mrn,
        primaryConditions: JSON.stringify(p.primaryConditions),
        allergies: JSON.stringify(p.allergies),
        primaryProvider: p.primaryProvider,
        lastVisit: new Date(p.lastVisit),
        avatarColor: p.avatarColor,
      },
    });
  }
  console.log(`  ✓ ${PATIENTS.length} patients`);

  for (const [patientId, v] of Object.entries(VITALS_SUMMARY)) {
    await prisma.vitalsSummary.create({
      data: {
        patientId,
        heartRate: v.hr,
        heartRateUnit: 'bpm',
        heartRateTrend: v.hrT,
        bloodPressure: v.bp,
        bpUnit: 'mmHg',
        bpTrend: v.bpT,
        glucose: v.glu,
        glucoseUnit: 'mg/dL',
        glucoseTrend: v.gluT,
        spo2: v.spo2,
        spo2Unit: '%',
        spo2Trend: v.spo2T,
        sleep: v.sleep,
        sleepUnit: 'hrs/night',
        sleepTrend: v.sleepT,
        steps: v.steps,
        stepsUnit: '/day',
        stepsTrend: v.stepsT,
      },
    });
  }
  for (const [patientId, points] of Object.entries(VITALS_SERIES)) {
    for (const pt of points) {
      await prisma.vitalsPoint.create({
        data: {
          patientId,
          date: new Date(pt.date),
          hr: pt.hr,
          systolic: pt.systolic,
          diastolic: pt.diastolic,
          glucose: pt.glucose,
          steps: pt.steps,
          sleepHrs: pt.sleepHrs,
        },
      });
    }
  }
  console.log('  ✓ vitals (summary + 7-day series)');

  for (const [patientId, panel] of Object.entries(LABS)) {
    await prisma.labPanel.create({
      data: {
        patientId,
        panelDate: new Date(panel.panelDate),
        results: { create: panel.results },
      },
    });
  }
  console.log('  ✓ lab panels');

  for (const [patientId, meds] of Object.entries(MEDS)) {
    for (const m of meds) {
      await prisma.medication.create({
        data: { patientId, ...m, refillDate: new Date(m.refillDate) },
      });
    }
  }
  console.log('  ✓ medications');

  for (const [patientId, profile] of Object.entries(RISK)) {
    await prisma.riskProfile.create({
      data: {
        patientId,
        summary: profile.summary,
        scores: {
          create: profile.scores.map((s, i) => ({
            name: s.name,
            value: s.value,
            unit: s.unit,
            level: s.level,
            drivers: JSON.stringify(s.drivers),
            position: i,
          })),
        },
      },
    });
  }
  console.log('  ✓ risk profiles');

  for (const [patientId, appts] of Object.entries(APPTS)) {
    for (const a of appts) {
      await prisma.appointment.create({
        data: {
          id: a.id,
          patientId,
          date: new Date(a.date),
          time: a.time,
          with: a.with,
          type: a.type,
          modality: a.modality,
          status: a.status,
        },
      });
    }
  }
  console.log('  ✓ appointments');

  for (const [patientId, team] of Object.entries(TEAM)) {
    for (const m of team) {
      await prisma.careTeamMember.create({ data: { patientId, ...m } });
    }
  }
  console.log('  ✓ care team');

  for (const u of USERS) {
    const hashed = await bcrypt.hash(u.password, 10);
    await prisma.user.create({
      data: {
        email: u.email,
        name: u.name,
        role: u.role,
        password: hashed,
        patientId: u.patientId,
      },
    });
  }
  console.log(`  ✓ ${USERS.length} demo users (password for all: password123)`);

  console.log('✅ Done.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
