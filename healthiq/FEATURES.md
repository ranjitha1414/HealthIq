# HealthIQ Advanced Features

This document describes the advanced AI and monitoring features added to HealthIQ.

## 🌙 Dark Mode

**Location**: Global UI toggle in top bar

- Click the Moon/Sun icon in the TopBar to toggle dark mode
- Preference is saved to localStorage
- All components support dark mode with Tailwind's `dark:` classes

**Usage**:
```tsx
import { useTheme } from '../stores/themeStore';

const { isDark, toggle, setDark } = useTheme();
```

---

## 🧠 Multi-Provider LLM Support

**Location**: `/backend/src/lib/llm.ts`

Supports both **Claude** and **OpenAI** models:

```bash
# Set in .env
ANTHROPIC_API_KEY=your_claude_key
ANTHROPIC_MODEL=claude-3-5-sonnet-20241022

OPENAI_API_KEY=your_openai_key
OPENAI_MODEL=gpt-4
```

**API Usage**:
```typescript
import { ask, hasLLMKey } from '../lib/llm.js';

// Ask Claude
const response = await ask({
  system: 'You are a health assistant',
  user: 'What is my glucose level?',
  provider: 'claude' // or 'openai'
});
```

---

## 📚 Medical Knowledge Base RAG

**Location**: `/backend/src/lib/medicalKB.ts`, `/backend/src/lib/rag.ts`

Integrated medical knowledge base covering:
- Hypertension management
- Diabetes mellitus
- Cholesterol guidelines
- Exercise recommendations
- Nutrition and diet patterns
- Sleep and recovery
- Medication adherence
- Stress management

**Features**:
- Semantic search across patient data + medical knowledge
- Vector embeddings for similarity matching
- Automatic context retrieval for AI responses

**Usage**:
```typescript
// Search medical knowledge base
import { searchMedicalKnowledge } from '../lib/medicalKB.js';
const results = searchMedicalKnowledge('hypertension treatment');

// Add patient documents to RAG
import { addDocument, searchRelevantContent } from '../lib/rag.js';
await addDocument({
  id: 'patient-123',
  content: 'Patient vitals and history...',
  metadata: { patientId: '123', type: 'patient_context' }
});

// Search combined patient + medical KB
const docs = await searchRelevantContent('glucose management', 5);
```

---

## 🤖 AI-Powered Endpoints

### 1. Chat with Context
**POST** `/api/ai/chat`

Enhanced with RAG to include relevant patient data and medical knowledge.

```json
Request:
{
  "message": "How is my glucose doing?",
  "patientId": "patient-123",
  "provider": "claude"
}

Response:
{
  "reply": "Your fasting glucose has been ~162 mg/dL this week...",
  "mode": "claude",
  "ragUsed": true,
  "generatedAt": "2026-05-05T12:00:00Z"
}
```

### 2. Health Insights
**POST** `/api/ai/insights`

AI-generated actionable insights based on patient data.

```json
Request:
{
  "patientId": "patient-123"
}

Response:
{
  "insights": [
    {
      "title": "Glucose Trending High",
      "insight": "Consider increasing daily activity",
      "priority": "high"
    },
    {
      "title": "Medication Adherence",
      "insight": "Lisinopril adherence at 86% — aim for daily consistency",
      "priority": "medium"
    }
  ],
  "mode": "claude",
  "generatedAt": "2026-05-05T12:00:00Z"
}
```

### 3. Risk Assessment
**POST** `/api/ai/risk-assessment`

AI-powered cardiovascular and metabolic risk evaluation.

```json
Request:
{
  "patientId": "patient-123"
}

Response:
{
  "assessment": {
    "riskLevel": "moderate",
    "cardiovascularRisk": 12,
    "metabolicRisk": 8,
    "topRiskFactors": [
      "Elevated glucose",
      "Suboptimal BP control",
      "Sedentary lifestyle"
    ],
    "recommendations": [
      "Increase daily activity to 150 min/week",
      "Optimize medication adherence",
      "Dietary adjustment to DASH"
    ]
  },
  "generatedAt": "2026-05-05T12:00:00Z"
}
```

### 4. Medication Interactions
**POST** `/api/ai/medication-interactions`

Check for drug-drug interactions and clinical significance.

```json
Request:
{
  "patientId": "patient-123"
}

Response:
{
  "interactions": [
    {
      "drugs": "Atorvastatin + Clarithromycin",
      "interaction": "Increased statin levels, risk of myopathy",
      "severity": "moderate",
      "recommendation": "Monitor for muscle pain; consider switching antibiotic"
    }
  ],
  "mode": "claude",
  "generatedAt": "2026-05-05T12:00:00Z"
}
```

### 5. Lab Interpretation
**POST** `/api/ai/interpret-labs`

Plain-English summaries of lab results.

```json
Request:
{
  "patientId": "patient-123"
}

Response:
{
  "summary": "Out of 12 lab values, 2 are abnormal...",
  "highlights": [
    {
      "name": "HbA1c",
      "value": "7.8%",
      "flag": "high",
      "note": "HbA1c is above the reference range (4.5-5.7%)."
    }
  ],
  "mode": "claude",
  "generatedAt": "2026-05-05T12:00:00Z"
}
```

---

## 📊 Monitoring & Observability

**Location**: `/backend/src/middleware/monitoring.ts`, `/backend/src/routes/health.ts`

### Metrics Endpoint
**GET** `/api/health/metrics` (Admin only)

Returns application health metrics.

```json
{
  "timestamp": "2026-05-05T12:00:00Z",
  "uptime": 3600,
  "memory": {
    "used": 125,
    "total": 512
  },
  "requests": {
    "totalRequests": 1250,
    "avgDuration": 45,
    "errorCount": 12,
    "slowCount": 3,
    "lastRequests": [...]
  },
  "environment": "production"
}
```

### Health Check
**GET** `/api/health/status`

Simple health check endpoint.

```json
{
  "status": "healthy",
  "timestamp": "2026-05-05T12:00:00Z"
}
```

### Features
- Request latency tracking
- Error rate monitoring
- Memory usage tracking
- Slow query detection (>1s)
- Audit trail integration
- Last 1000 requests retained in memory

---

## 🎨 Frontend Components

### HealthInsights Component
Location: `/frontend/src/components/HealthInsights.tsx`

Displays AI-generated health insights with priority indicators.

```tsx
import HealthInsights from './components/HealthInsights';

export default function Dashboard() {
  return <HealthInsights patientId="patient-123" />;
}
```

---

## 🔧 Configuration

### Environment Variables

```bash
# LLM Configuration
ANTHROPIC_API_KEY=sk-ant-...
ANTHROPIC_MODEL=claude-3-5-sonnet-20241022
OPENAI_API_KEY=sk-...
OPENAI_MODEL=gpt-4

# Database
DATABASE_URL=file:./dev.db

# Auth
JWT_SECRET=your-secret-key-min-16-chars
JWT_EXPIRES_IN=7d

# Server
PORT=4000
NODE_ENV=development
CORS_ORIGIN=http://localhost:5173
```

---

## 🚀 Running with Features Enabled

### Development
```bash
# Install dependencies
npm install

# Set API keys (optional, app works without them)
cp .env.example .env
# Edit .env and add ANTHROPIC_API_KEY and/or OPENAI_API_KEY

# Reset and seed database
./reset-and-seed.sh

# Start dev servers
npm run dev
```

The app will run on:
- Frontend: http://localhost:5173
- Backend: http://localhost:4000
- API Docs: http://localhost:4000/api/docs

### Production
```bash
npm run build
npm start
```

---

## 📈 Features Summary

| Feature | Status | Notes |
|---------|--------|-------|
| Dark Mode | ✅ Complete | Zustand store, localStorage persistence |
| Multi-LLM | ✅ Complete | Claude + OpenAI, with fallback stubs |
| Medical KB | ✅ Complete | 8 knowledge domains with semantic search |
| RAG | ✅ Complete | Patient data + medical knowledge integration |
| Health Insights | ✅ Complete | AI-powered personalized recommendations |
| Risk Assessment | ✅ Complete | CV + metabolic risk scoring |
| Med Interactions | ✅ Complete | Drug-drug interaction checking |
| Monitoring | ✅ Complete | Metrics, health checks, audit logs |
| Linting | ✅ Complete | ESLint + Prettier with TypeScript |

---

## 🎯 Next Steps

Potential enhancements:
- [ ] Real-time alerts for abnormal readings
- [ ] Integration with wearable devices (Fitbit, Apple Health)
- [ ] Multi-language support for AI responses
- [ ] Advanced predictive modeling (hospitalization risk)
- [ ] Telemedicine integration
- [ ] Mobile app version
- [ ] HIPAA compliance certifications
- [ ] Advanced RAG with Pinecone/Weaviate vector DB
