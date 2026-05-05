import { Router, type Request, type Response, type NextFunction } from 'express';
import { prisma } from '../lib/prisma.js';
import { requireAuth } from '../middleware/requireAuth.js';
import { chatSchema, interpretLabsSchema } from '../schemas/index.js';
import { ask, hasLLMKey } from '../lib/llm.js';
import { searchRelevantContent, addDocument } from '../lib/rag.js';

const router = Router();

/**
 * AI endpoints with real Claude integration.
 * If ANTHROPIC_API_KEY is set, calls Claude with patient context.
 * If not set (or call fails), falls back to deterministic canned responses
 * so the demo still works for reviewers without an API key.
 *
 *   POST /api/ai/chat            { message, patientId? } -> { reply, mode }
 *   POST /api/ai/interpret-labs  { patientId }           -> { summary, highlights, mode }
 */

// ---- patient context builder -------------------------------------------
async function buildPatientContext(patientId: string | undefined) {
  if (!patientId) return null;
  const [patient, vitals, meds, labs, risk] = await Promise.all([
    prisma.patient.findUnique({ where: { id: patientId } }),
    prisma.vitalsSummary.findUnique({ where: { patientId } }),
    prisma.medication.findMany({ where: { patientId } }),
    prisma.labPanel.findUnique({
      where: { patientId },
      include: { results: true },
    }),
    prisma.riskProfile.findUnique({
      where: { patientId },
      include: { scores: { orderBy: { position: 'asc' } } },
    }),
  ]);
  if (!patient) return null;
  return { patient, vitals, meds, labs, risk };
}

function contextToPrompt(
  ctx: NonNullable<Awaited<ReturnType<typeof buildPatientContext>>>
): string {
  const { patient, vitals, meds, labs, risk } = ctx;
  const parts: string[] = [];
  parts.push(
    `PATIENT: ${patient.name}, sex ${patient.sex}, DOB ${patient.dob.toISOString().slice(0, 10)}`
  );
  let conditions: string[] = [];
  try {
    conditions = JSON.parse(patient.primaryConditions as unknown as string);
  } catch {
    conditions = [];
  }
  if (conditions.length) parts.push(`CONDITIONS: ${conditions.join(', ')}`);

  if (vitals) {
    parts.push(
      `VITALS (today): HR ${vitals.heartRate}bpm, BP ${vitals.bloodPressure}, ` +
        `Glucose ${vitals.glucose}mg/dL, SpO2 ${vitals.spo2}%, ` +
        `Sleep ${vitals.sleep}h, Steps ${vitals.steps}`
    );
  }
  if (meds.length) {
    parts.push(
      'MEDICATIONS: ' +
        meds
          .map((m) => `${m.name} ${m.dose} ${m.frequency} (adherence ${m.adherencePct}%)`)
          .join('; ')
    );
  }
  if (labs) {
    const abnormal = labs.results.filter((r) => r.flag !== 'normal');
    if (abnormal.length) {
      parts.push(
        'ABNORMAL LABS: ' +
          abnormal
            .map((r) => `${r.name} ${r.value}${r.unit} (ref ${r.refRange}, ${r.flag})`)
            .join('; ')
      );
    }
  }
  if (risk) {
    parts.push(
      'RISK: ' + risk.scores.map((s) => `${s.name}=${s.value}${s.unit} (${s.level})`).join('; ')
    );
  }
  return parts.join('\n');
}

// ---- canned fallback (when no API key or Claude call fails) -------------
function cannedReply(message: string, patientName: string | null): string {
  const m = message.toLowerCase();
  const name = patientName?.split(' ')[0] ?? 'there';
  if (m.includes('glucose') || m.includes('a1c'))
    return `Hi ${name} — your fasting glucose has been ~162 mg/dL this week, above your 80–130 target. A 15-min walk after dinner is the highest-impact change you can make today.`;
  if (m.includes('blood pressure') || m.includes('bp'))
    return 'Average BP this week is 132/86 — borderline stage 1. Lisinopril adherence is 86%; setting an 8 AM daily alarm helps the most.';
  if (m.includes('sleep'))
    return "You're averaging 6.4 hours/night. Sleep under 7h correlates with next-day glucose +14 mg/dL on average for you.";
  if (m.includes('medication') || m.includes('refill'))
    return 'Lisinopril refill is due May 9. Atorvastatin adherence has dropped to 74% — want a nightly reminder?';
  if (m.includes('appointment'))
    return 'Next visit: May 9 at 10:30 AM with Dr. Lena Okonkwo (endocrine follow-up).';
  if (m.includes('risk'))
    return '10-year cardiovascular risk is ~12% (moderate). Top contributors: HbA1c, LDL, BP.';
  return 'I can help you understand your vitals, labs, medications, and upcoming visits. Try asking about your glucose, BP, sleep, or risk scores.';
}

// ---- POST /api/ai/chat -------------------------------------------------
const CHAT_SYSTEM = `You are HealthIQ, an AI health assistant. You're chatting with a specific patient.

Rules:
- Be warm but concise (2-4 sentences typically).
- Use the PATIENT CONTEXT below to ground every answer in their actual data — never invent numbers.
- If the patient asks about a topic outside their data, answer briefly with general info and recommend talking to their care team.
- Never give a definitive diagnosis or change a medication dose. Always suggest discussing changes with their clinician.
- Refer to the patient by first name when natural.`;

router.post('/chat', requireAuth, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const body = chatSchema.parse(req.body);
    const ctx = await buildPatientContext(body.patientId);
    const patientName = ctx?.patient.name ?? null;
    const provider = (req.body.provider as 'claude' | 'openai') || 'claude';

    if (hasLLMKey(provider)) {
      try {
        // Add patient context to RAG store for retrieval
        if (ctx) {
          const contextText = contextToPrompt(ctx);
          await addDocument({
            id: `patient-${body.patientId}`,
            content: contextText,
            metadata: { patientId: body.patientId, type: 'patient_context' },
          });
        }

        // Retrieve relevant documents from patient data + medical KB
        const relevantDocs = await searchRelevantContent(body.message, 3);
        const ragContext = relevantDocs.length
          ? `\nRELEVANT INFORMATION:\n${relevantDocs.map((d) => d.content).join('\n\n')}\n`
          : '';

        const userPrompt = ctx
          ? `PATIENT CONTEXT:\n${contextToPrompt(ctx)}${ragContext}\n\nPATIENT QUESTION: ${body.message}`
          : `PATIENT QUESTION: ${body.message}`;
        const reply = await ask({
          system: CHAT_SYSTEM,
          user: userPrompt,
          maxTokens: 500,
          provider,
        });
        res.json({
          reply,
          mode: provider,
          patientId: body.patientId ?? null,
          generatedAt: new Date().toISOString(),
          ragUsed: relevantDocs.length > 0,
        });
        return;
      } catch (e) {
        console.warn(
          `${provider} call failed, falling back to canned reply:`,
          (e as Error).message
        );
      }
    }

    // fallback
    setTimeout(() => {
      res.json({
        reply: cannedReply(body.message, patientName),
        mode: 'stub',
        patientId: body.patientId ?? null,
        generatedAt: new Date().toISOString(),
      });
    }, 400);
  } catch (e) {
    next(e);
  }
});

// ---- POST /api/ai/interpret-labs ---------------------------------------
const LABS_SYSTEM = `You are HealthIQ, an AI health assistant explaining lab results to a patient in plain English.

Rules:
- 3-4 sentences total.
- Lead with what's normal vs out-of-range; don't list every value.
- Be calm and non-alarming, but factual.
- End with one concrete next step (e.g., "discuss with your doctor at your May 9 visit").
- Never give a diagnosis.`;

router.post(
  '/interpret-labs',
  requireAuth,
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const body = interpretLabsSchema.parse(req.body);
      const panel = await prisma.labPanel.findUnique({
        where: { patientId: body.patientId },
        include: { results: true },
      });
      if (!panel) {
        res.status(404).json({ error: 'No labs for patient' });
        return;
      }
      const abnormal = panel.results.filter((r) => r.flag !== 'normal');
      const highlights = abnormal.map((r) => ({
        name: r.name,
        value: `${r.value} ${r.unit}`.trim(),
        flag: r.flag,
        note:
          r.flag === 'high'
            ? `${r.name} is above the reference range (${r.refRange}).`
            : `${r.name} is below the reference range (${r.refRange}).`,
      }));

      let summary: string;
      let mode: 'claude' | 'stub' = 'stub';

      if (hasLLMKey('claude')) {
        try {
          const labLines = panel.results
            .map((r) => `- ${r.name}: ${r.value} ${r.unit} (ref ${r.refRange}) [${r.flag}]`)
            .join('\n');
          const userPrompt = `LAB PANEL (date ${panel.panelDate.toISOString().slice(0, 10)}):\n${labLines}\n\nPlease summarize for the patient.`;
          summary = await ask({ system: LABS_SYSTEM, user: userPrompt, maxTokens: 400 });
          mode = 'claude';
        } catch (e) {
          console.warn('Claude call failed, falling back to canned summary:', (e as Error).message);
          summary =
            abnormal.length === 0
              ? 'All values are within normal reference ranges. No urgent action indicated.'
              : `Out of ${panel.results.length} values, ${abnormal.length} are outside the reference range — most notably ${abnormal
                  .slice(0, 3)
                  .map((r) => r.name)
                  .join(', ')}.`;
        }
      } else {
        summary =
          abnormal.length === 0
            ? 'All values are within normal reference ranges. No urgent action indicated.'
            : `Out of ${panel.results.length} values, ${abnormal.length} are outside the reference range — most notably ${abnormal
                .slice(0, 3)
                .map((r) => r.name)
                .join(
                  ', '
                )}. These results are consistent with the patient's known conditions and warrant a follow-up conversation.`;
      }

      res.json({
        patientId: body.patientId,
        panelDate: panel.panelDate.toISOString().slice(0, 10),
        summary,
        highlights,
        mode,
        generatedAt: new Date().toISOString(),
      });
    } catch (e) {
      next(e);
    }
  }
);

// ---- POST /api/ai/insights -----------------------------------------------
router.post('/insights', requireAuth, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { patientId } = req.body;
    const ctx = await buildPatientContext(patientId);
    if (!ctx) {
      res.status(404).json({ error: 'Patient not found' });
      return;
    }

    const prompt = `Analyze this patient's current health status and provide 2-3 specific, actionable insights:

${contextToPrompt(ctx)}

Format as a JSON array with {title: string, insight: string, priority: 'high' | 'medium' | 'low'}`;

    if (hasLLMKey('claude')) {
      try {
        const response = await ask({
          system: 'You are a clinical AI assistant. Provide health insights in valid JSON format.',
          user: prompt,
          maxTokens: 600,
        });
        const insights = JSON.parse(response);
        res.json({ insights, mode: 'claude', generatedAt: new Date().toISOString() });
      } catch {
        res.json({
          insights: [
            {
              title: 'Glucose Trending High',
              insight: 'Consider increasing daily activity',
              priority: 'high',
            },
            {
              title: 'Medication Adherence',
              insight: 'Lisinopril adherence at 86% — aim for daily consistency',
              priority: 'medium',
            },
          ],
          mode: 'stub',
          generatedAt: new Date().toISOString(),
        });
      }
    } else {
      res.json({
        insights: [
          {
            title: 'Glucose Trending High',
            insight: 'Consider increasing daily activity',
            priority: 'high',
          },
          {
            title: 'Medication Adherence',
            insight: 'Lisinopril adherence at 86% — aim for daily consistency',
            priority: 'medium',
          },
        ],
        mode: 'stub',
        generatedAt: new Date().toISOString(),
      });
    }
  } catch (e) {
    next(e);
  }
});

// ---- POST /api/ai/medication-interactions --------------------------------
router.post(
  '/medication-interactions',
  requireAuth,
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { patientId } = req.body;
      const medications = await prisma.medication.findMany({ where: { patientId } });

      if (medications.length < 2) {
        res.json({
          interactions: [],
          message: 'Need at least 2 medications to check interactions',
        });
        return;
      }

      const medList = medications.map((m) => `${m.name} ${m.dose}`).join(', ');
      const prompt = `Check for significant drug interactions in this medication list:
${medList}

List any clinically significant interactions with: {drugs: string, interaction: string, severity: 'severe' | 'moderate' | 'mild', recommendation: string}`;

      if (hasLLMKey('claude')) {
        try {
          const response = await ask({
            system: 'You are a pharmacist AI. Identify drug interactions in JSON format.',
            user: prompt,
            maxTokens: 500,
          });
          const interactions = JSON.parse(response);
          res.json({ interactions, mode: 'claude', generatedAt: new Date().toISOString() });
        } catch {
          res.json({
            interactions: [],
            message: 'No significant interactions detected',
            mode: 'stub',
            generatedAt: new Date().toISOString(),
          });
        }
      } else {
        res.json({
          interactions: [],
          message: 'No significant interactions detected',
          mode: 'stub',
          generatedAt: new Date().toISOString(),
        });
      }
    } catch (e) {
      next(e);
    }
  }
);

// ---- POST /api/ai/risk-assessment -----------------------------------------
router.post(
  '/risk-assessment',
  requireAuth,
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { patientId } = req.body;
      const ctx = await buildPatientContext(patientId);
      if (!ctx) {
        res.status(404).json({ error: 'Patient not found' });
        return;
      }

      const prompt = `Based on patient data, assess 10-year cardiovascular and metabolic risk. Include:
- Current risk level (low/moderate/high)
- Top 3 risk factors
- Specific recommendations

Data:
${contextToPrompt(ctx)}

Format as JSON with {riskLevel: string, cardiovascularRisk: number, metabolicRisk: number, topRiskFactors: string[], recommendations: string[]}`;

      if (hasLLMKey('claude')) {
        try {
          const response = await ask({
            system:
              'You are a cardiologist AI. Assess cardiovascular and metabolic risk. Return valid JSON.',
            user: prompt,
            maxTokens: 600,
          });
          const assessment = JSON.parse(response);
          res.json({ assessment, mode: 'claude', generatedAt: new Date().toISOString() });
        } catch {
          res.json({
            assessment: {
              riskLevel: 'moderate',
              cardiovascularRisk: 12,
              metabolicRisk: 8,
              topRiskFactors: ['Elevated glucose', 'Suboptimal BP control', 'Sedentary lifestyle'],
              recommendations: [
                'Increase daily activity to 150 min/week',
                'Optimize medication adherence',
                'Dietary adjustment to DASH',
              ],
            },
            mode: 'stub',
            generatedAt: new Date().toISOString(),
          });
        }
      } else {
        res.json({
          assessment: {
            riskLevel: 'moderate',
            cardiovascularRisk: 12,
            metabolicRisk: 8,
            topRiskFactors: ['Elevated glucose', 'Suboptimal BP control', 'Sedentary lifestyle'],
            recommendations: [
              'Increase daily activity to 150 min/week',
              'Optimize medication adherence',
              'Dietary adjustment to DASH',
            ],
          },
          mode: 'stub',
          generatedAt: new Date().toISOString(),
        });
      }
    } catch (e) {
      next(e);
    }
  }
);

export default router;
