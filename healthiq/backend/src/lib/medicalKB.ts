/**
 * Medical knowledge base with common conditions, treatments, and health information.
 * Used with RAG for enhanced AI responses.
 */

export const MEDICAL_KNOWLEDGE_BASE = [
  {
    id: 'hypertension-overview',
    title: 'Hypertension (High Blood Pressure)',
    content: `Hypertension is when blood pressure is consistently 130/80 mmHg or higher. 
Risk factors: age, family history, obesity, high sodium intake, stress, alcohol.
Management: DASH diet, regular exercise, limit sodium, maintain healthy weight, reduce stress, medications if needed.
Normal BP: < 120/80 mmHg. Elevated: 120-129/<80. Stage 1: 130-139/80-89. Stage 2: ≥140/≥90.`,
    category: 'cardiovascular',
  },
  {
    id: 'diabetes-management',
    title: 'Diabetes Mellitus Management',
    content: `Type 1: Autoimmune, requires insulin. Type 2: Insulin resistance, managed with lifestyle + medications.
Target glucose: Fasting 80-130 mg/dL, Post-meal < 180 mg/dL. HbA1c target: < 7% for most adults.
Prevention: Regular exercise, weight management, healthy diet, monitor glucose levels.
Complications: Cardiovascular disease, kidney disease, neuropathy, retinopathy. Annual eye and foot exams recommended.`,
    category: 'metabolic',
  },
  {
    id: 'cholesterol-guidelines',
    title: 'Cholesterol and Lipid Management',
    content: `Total cholesterol: < 200 mg/dL is desirable. LDL (bad): < 100 is optimal. HDL (good): > 40 men, > 50 women.
Triglycerides: < 150 mg/dL is normal. 
10-year CVD risk assessment guides treatment. High risk: LDL target < 70 mg/dL.
Statins are first-line. Other options: ezetimibe, PCSK9 inhibitors, bempedoic acid.`,
    category: 'cardiovascular',
  },
  {
    id: 'exercise-guidelines',
    title: 'Physical Activity Guidelines',
    content: `Adults: 150 min moderate-intensity aerobic (e.g. brisk walking) or 75 min vigorous (e.g. running) per week.
Strength training: 2+ days per week, all major muscle groups.
Flexibility: Regular stretching, yoga improves range of motion.
Benefits: Improves BP, glucose, cholesterol, mood, sleep quality, reduces disease risk.
Start slowly, increase gradually. Consult doctor before new programs, especially with existing conditions.`,
    category: 'lifestyle',
  },
  {
    id: 'nutrition-basics',
    title: 'Healthy Eating Patterns',
    content: `DASH Diet: Vegetables, fruits, whole grains, lean proteins, low-fat dairy, limited saturated fat, sodium.
Mediterranean: Olive oil, fish, vegetables, whole grains, nuts, moderate wine with meals.
Reduce: Added sugars, processed foods, salt, saturated fats, alcohol (>2 drinks/day men, >1 women).
Sodium: < 2300 mg/day, ideally < 1500 mg/day. Potassium: 3500-4700 mg/day supports BP control.`,
    category: 'nutrition',
  },
  {
    id: 'sleep-health',
    title: 'Sleep and Recovery',
    content: `Adults need 7-9 hours quality sleep. Poor sleep linked to HTN, obesity, diabetes, depression.
Sleep hygiene: Consistent schedule, dark cool room, no screens 1 hour before bed, limit caffeine after 2pm.
Sleep disorders: Insomnia, sleep apnea, restless legs require evaluation and treatment.
Sleep apnea: Repeated breathing pauses during sleep, increases cardiovascular risk. CPAP is standard treatment.`,
    category: 'wellness',
  },
  {
    id: 'medication-adherence',
    title: 'Medication Adherence',
    content: `Taking medications as prescribed improves outcomes. Common barriers: cost, side effects, forgetting, complexity.
Tips: Use pill organizers, set reminders, understand why taking medication, discuss side effects with doctor.
Never skip doses or stop without consulting doctor, even if feeling better.
Regular medication reviews ensure still needed and optimized doses.`,
    category: 'treatment',
  },
  {
    id: 'stress-management',
    title: 'Stress Management Techniques',
    content: `Chronic stress increases BP, glucose, inflammatory markers. 
Techniques: Meditation (10-20 min daily), deep breathing, exercise, progressive muscle relaxation, yoga, journaling.
Mindfulness-Based Stress Reduction (MBSR) proven effective for chronic disease management.
Professional support: Consider therapy, support groups, counseling if struggling with stress or depression.`,
    category: 'mental-health',
  },
];

export function searchMedicalKnowledge(query: string): typeof MEDICAL_KNOWLEDGE_BASE {
  const lowerQuery = query.toLowerCase();
  return MEDICAL_KNOWLEDGE_BASE.filter(
    (doc) =>
      doc.title.toLowerCase().includes(lowerQuery) ||
      doc.content.toLowerCase().includes(lowerQuery) ||
      doc.category.toLowerCase().includes(lowerQuery)
  );
}
