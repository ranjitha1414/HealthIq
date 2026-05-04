<div align="center">

# HealthIQ

**AI-powered personal health & clinical dashboard SaaS**

A dual-mode (patient + clinician) health platform with real Claude AI, JWT auth,
audit logging, and a typed TypeScript stack end-to-end.

[![CI](https://github.com/YOUR-USERNAME/healthiq/actions/workflows/ci.yml/badge.svg)](https://github.com/YOUR-USERNAME/healthiq/actions/workflows/ci.yml)
![TypeScript](https://img.shields.io/badge/TypeScript-strict-3178C6?logo=typescript&logoColor=white)
![React](https://img.shields.io/badge/React-18-61DAFB?logo=react&logoColor=white)
![Prisma](https://img.shields.io/badge/Prisma-5-2D3748?logo=prisma&logoColor=white)
![Claude](https://img.shields.io/badge/Anthropic-Claude-D97757?logo=anthropic&logoColor=white)

**[Live Demo](https://YOUR-VERCEL-URL.vercel.app)** ·
**[API Docs](https://YOUR-RENDER-URL.onrender.com/api/docs)** ·
**[Deployment Guide](DEPLOYMENT.md)**

</div>

---

## What it does

**For patients** — connect a wearable (or log manually), see your vitals trend,
labs with plain-English AI interpretation, medications + adherence, predicted
risk scores, upcoming visits, and chat with an AI assistant grounded in your
own data.

**For clinicians** — see a patient panel sorted by risk, drill into any chart,
review labs, and audit who-accessed-what for compliance.

| Patient view | Clinician view |
|:---:|:---:|
| ![patient dashboard](docs/screenshots/patient-dashboard.png) | ![clinician panel](docs/screenshots/clinician-panel.png) |

> Add screenshots to `docs/screenshots/` after first deploy.

## Try it

### Live (recommended)
1. Visit the [live demo](https://YOUR-VERCEL-URL.vercel.app).
2. Click **Patient — Maya** or **Clinician — Dr. Lena** chip on the login page.
3. The chips auto-fill credentials. Click **Sign in**.

### Locally (30 seconds, no Docker)
```bash
git clone https://github.com/YOUR-USERNAME/healthiq.git
cd healthiq
./reset-and-seed.sh        # installs deps, creates SQLite db, seeds accounts
npm run dev                # backend :4000 + frontend :5173
```

Open <http://localhost:5173> and sign in.

### Demo accounts (seeded)

| Email | Password | Role |
|---|---|---|
| `maya@healthiq.demo` | `password123` | PATIENT |
| `james@healthiq.demo` | `password123` | PATIENT |
| `dr.lena@healthiq.demo` | `password123` | CLINICIAN |
| `dr.marcus@healthiq.demo` | `password123` | CLINICIAN |

You can also register a new clinician account via `/register`.

## Stack

| Layer | Tech | Why |
|---|---|---|
| **Frontend** | React 18, TypeScript, Vite, TailwindCSS | Fastest modern dev loop; strict typing end-to-end |
| **State** | TanStack Query | Cache, dedupe, refetch — no Redux needed |
| **Forms** | React Hook Form + Zod | Same Zod schema validates client + server |
| **Charts** | Recharts | Time-series for vitals trends |
| **Backend** | Node 18, TypeScript, Express | Familiar, deployable anywhere |
| **ORM** | Prisma | Type-safe queries, painless migrations |
| **Database** | SQLite (dev) → PostgreSQL (prod) | Zero-infra dev, swap providers in one line |
| **Auth** | JWT (access tokens) + bcryptjs | Standard, stateless, easy to scope by role |
| **AI** | Anthropic Claude (Sonnet 4.5) | Real LLM with patient context grounding |
| **Validation** | Zod | Single source of truth for input shapes |
| **API Docs** | swagger-jsdoc + swagger-ui | OpenAPI at `/api/docs` |
| **Security** | Helmet, CORS, rate limiting | Production-aware defaults |
| **Tests** | Vitest, React Testing Library | Fast, ESM-native |
| **CI** | GitHub Actions | Typecheck + tests on every push |
| **Deploy** | Vercel (frontend) + Render (backend + Postgres) | Free tiers; one click via `render.yaml` |

## Architecture

```
                                              ┌──────────────────────┐
                                              │  Anthropic Claude    │
                                              │  (Sonnet 4.5)        │
                                              └──────────┬───────────┘
                                                         │
┌─────────────────┐    HTTPS    ┌──────────────────────┐│
│  React + Vite   │ ──────────▶ │  Express + TS        ├┘
│  Vercel         │ ◀────────── │  JWT + Zod + Prisma  │
│                 │   JSON      │  Render              │
└─────────────────┘             └──────────┬───────────┘
        │                                  │
        │                                  │
        │                       ┌──────────▼───────────┐
        ▼                       │  PostgreSQL (Render) │
   localStorage                 │  11 tables           │
   (JWT only)                   │  + AuditLog          │
                                └──────────────────────┘
```

## Features

### Real AI integration (not stubs)
- `POST /api/ai/chat` — Claude Sonnet 4.5, with the patient's vitals, labs, meds, and risk scores assembled into the system prompt so answers are grounded in their actual data.
- `POST /api/ai/interpret-labs` — plain-English summary of lab results.
- Falls back to deterministic canned responses if `ANTHROPIC_API_KEY` is missing — so the demo runs even for reviewers without a key.

### Auth + role-based access
- Email + password (bcrypt) → JWT (jsonwebtoken).
- Three roles: `PATIENT`, `CLINICIAN`, `ADMIN`.
- `requirePatientAccess` middleware enforces row-level security: patients can only access their own record; clinicians can access any.
- Frontend `AuthContext` + `ProtectedRoute` + axios interceptor auto-redirects on 401.
- Rate limiting on `/api/auth/*` (20 attempts / 15 min / IP).

### Audit log (HIPAA-aware)
- Every authenticated request hitting a patient resource is recorded in `AuditLog`: who, what, when, status, IP.
- Viewable by clinicians at `GET /api/audit`.
- This is the trail HIPAA-regulated systems are required to keep.

### Patient self-logging
- `POST /api/patients/:id/vitals/log` — patient enters BP, heart rate, glucose, sleep, steps.
- Frontend `<QuickAddReading />` uses React Hook Form + Zod for client-side validation; same Zod schema runs server-side.
- TanStack Query invalidates the vitals cache on success — chart updates instantly.

### Patient chart
- 6 stat cards (HR, BP, glucose, SpO2, sleep, steps) with color-coded trends.
- 7-day vitals trend chart (Recharts).
- Lab panel with reference ranges + AI interpretation button.
- Medication list with adherence bars + interaction warnings.
- Risk scores with progress rings + driver chips.
- Upcoming appointments + care team.

### Clinician panel
- All patients sorted by highest risk.
- Summary tiles (total / high-risk / elevated / adherence concerns).
- Click any row → full patient chart.

### Other niceties
- OpenAPI / Swagger docs at `/api/docs`.
- Strict TypeScript on both sides (`noUncheckedIndexedAccess`, `strict`).
- Prisma's typed client end-to-end — query mistakes caught at compile time.

## Security note (the HIPAA conversation)

This is **demo software with fake data**. To run it with real patient data in
the United States, you would need at minimum:

- A signed Business Associate Agreement (BAA) with your hosting provider
- Encryption at rest (Postgres + filesystem) and in transit (HTTPS — already
  configured)
- Centralized log aggregation with retention controls
- Stronger auth: MFA, session timeouts, refresh tokens
- Penetration testing + a security incident response plan
- Data residency controls
- Annual SOC 2 / HITRUST audit, depending on customer

The audit log table in `prisma/schema.prisma` is the foundation for the kind of
access record HIPAA requires (45 CFR § 164.312(b)). It records every patient
data access with who/what/when/IP.

## Project structure

```
healthiq/
├── README.md
├── DEPLOYMENT.md                  # step-by-step Vercel + Render
├── render.yaml                    # one-click backend deploy blueprint
├── reset-and-seed.sh              # local one-shot setup
├── .github/
│   └── workflows/ci.yml           # typecheck + tests on every push
├── backend/
│   ├── prisma/
│   │   ├── schema.prisma          # 12 models incl. User, Patient, AuditLog
│   │   └── seed.ts                # demo data + 4 demo accounts
│   ├── src/
│   │   ├── index.ts               # Express bootstrap
│   │   ├── lib/
│   │   │   ├── claude.ts          # Anthropic SDK wrapper
│   │   │   ├── prisma.ts
│   │   │   ├── auth.ts            # bcrypt + JWT helpers
│   │   │   └── env.ts             # Zod-validated env
│   │   ├── middleware/
│   │   │   ├── requireAuth.ts     # JWT verify + role/RBAC
│   │   │   ├── auditLog.ts        # writes to AuditLog
│   │   │   └── errorHandler.ts
│   │   ├── schemas/index.ts       # Zod request bodies
│   │   └── routes/                # auth, patients, vitals, labs, meds, risk,
│   │                              # appointments, ai, audit
│   └── tests/
│       ├── auth.test.ts
│       └── schemas.test.ts
└── frontend/
    ├── vercel.json                # frontend deploy config
    ├── src/
    │   ├── auth/                  # AuthContext + ProtectedRoute
    │   ├── hooks/useHealth.ts     # all TanStack Query hooks
    │   ├── lib/                   # axios + JWT interceptor
    │   ├── components/            # 13 reusable UI components
    │   └── pages/                 # Login, Register, Patient + Clinician dashboards
    └── src/test/setup.ts
```

## Resume bullet ideas

Copy-paste candidates for the **Projects** section of your resume:

> **HealthIQ** — AI-powered patient & clinician dashboard SaaS · TypeScript, React, Node, Prisma, Postgres, Anthropic Claude API · [github.com/YOUR-USERNAME/healthiq](https://github.com/YOUR-USERNAME/healthiq) · [live demo](https://YOUR-VERCEL-URL.vercel.app)
>
> - Built a full-stack health dashboard with role-based access (patient vs. clinician), JWT auth, and per-row authorization across 11 Prisma models on PostgreSQL.
> - Integrated Anthropic Claude (Sonnet 4.5) for AI lab interpretation and chat, grounding each response in the patient's own vitals, labs, and risk scores.
> - Implemented HIPAA-style audit logging (every patient data access recorded with user, action, IP, timestamp), rate limiting, Helmet, and OpenAPI docs.
> - Shipped CI on GitHub Actions (typecheck + Vitest tests on push) and a free-tier production deploy on Vercel + Render.

## License

MIT

## Disclaimer

Demo software. Fake data, no PHI, not HIPAA-compliant or clinically validated. Don't put real patient data near it.
