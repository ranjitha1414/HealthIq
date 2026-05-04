# HealthIQ — Deployment Guide

Live demo target: **frontend on Vercel + backend on Render (with Postgres)**.
Both have free tiers that work for a portfolio demo.

## Why two services?

- **Vercel** is purpose-built for static + Vite/Next frontends. Free, fast, gives you a `*.vercel.app` URL.
- **Render** runs the Node backend. Free web service tier + free Postgres database. Render's free dyno spins down after 15 min of inactivity (cold start ~30s) — fine for a demo.
- Easy alternatives: **Railway** (~$5/mo, never sleeps) or **Fly.io** (free tier, more setup).

## One-time prep

The local dev setup uses SQLite. For production we use Postgres on Render. The schema is portable — only one line changes.

### 1. Switch the Prisma provider

Edit `backend/prisma/schema.prisma`:

```diff
 datasource db {
-  provider = "sqlite"
+  provider = "postgresql"
   url      = env("DATABASE_URL")
 }
```

(Array fields are JSON-encoded strings — they work on both SQLite and Postgres unchanged.)

### 2. Regenerate migrations

After the provider change, your existing `backend/prisma/migrations/` folder is SQLite-specific. Delete it and let Render generate Postgres-flavored migrations on first deploy:

```bash
rm -rf backend/prisma/migrations
```

(For local development going forward, you'll want to either run a local Postgres in Docker or stay on SQLite for dev and Postgres for prod by keeping two schema files.)

## Backend → Render

### Option A: One-click via render.yaml

The repo includes `render.yaml`. From the Render dashboard:

1. **New +** → **Blueprint**
2. Connect your GitHub repo
3. Render reads `render.yaml`, creates a free Postgres + a free web service
4. After provisioning, go to **healthiq-backend → Environment** and add `ANTHROPIC_API_KEY` (paste your key from <https://console.anthropic.com>)
5. Update `CORS_ORIGIN` to your Vercel URL (you'll get this after step "Frontend → Vercel" below)
6. Click **Manual Deploy** to apply env changes

### Option B: Manual

1. **New +** → **PostgreSQL**, name it `healthiq-db`, plan: Free
2. **New +** → **Web Service**, connect repo, root directory `backend`
3. Build command: `npm install && npx prisma generate && npx prisma migrate deploy && npx tsx prisma/seed.ts`
4. Start command: `npx tsx src/index.ts`
5. Environment variables:
   - `DATABASE_URL` → Internal Database URL of your `healthiq-db`
   - `JWT_SECRET` → click **Generate**
   - `JWT_EXPIRES_IN` → `7d`
   - `NODE_ENV` → `production`
   - `PORT` → `4000`
   - `CORS_ORIGIN` → your Vercel URL (set after frontend deploy)
   - `ANTHROPIC_API_KEY` → your Claude key
   - `ANTHROPIC_MODEL` → `claude-sonnet-4-5`

Backend URL will be something like `https://healthiq-backend-abc123.onrender.com`.

Smoke test: visit `https://YOUR-BACKEND.onrender.com/api/health` — should return `{ ok: true, ... }`.

## Frontend → Vercel

1. Edit `frontend/vercel.json` and replace `YOUR-RENDER-BACKEND.onrender.com` with your actual Render backend URL.
2. Push to GitHub.
3. <https://vercel.com> → **Add New** → **Project** → import the GitHub repo
4. **Root Directory** → `frontend`
5. Vercel auto-detects Vite. Click **Deploy**.

You'll get a URL like `https://healthiq-yourname.vercel.app`.

Now go back to Render → backend service → Environment → set `CORS_ORIGIN` to your Vercel URL (no trailing slash).

## Demo accounts (auto-seeded)

The Render build runs the seed script, so these accounts exist on first deploy:

| Email | Password | Role |
|---|---|---|
| `maya@healthiq.demo` | `password123` | Patient |
| `dr.lena@healthiq.demo` | `password123` | Clinician |

## Costs

| Service | Plan | Cost |
|---|---|---|
| Vercel Hobby | Frontend hosting | Free |
| Render free web service | Backend hosting | Free (sleeps after 15 min idle) |
| Render free Postgres | Database (256MB) | Free for 90 days, then $7/mo |
| Anthropic Claude API | Pay-per-token | Free $5 credit on signup, then ~$0.003 per chat |

If the Render Postgres free trial ends and you don't want to pay $7/mo, easy migrations:
- **Supabase** (free Postgres, generous limits)
- **Neon** (serverless free Postgres, recommended for portfolio)
- **Turso** (libSQL — drop-in SQLite replacement, generous free tier)

## After deploying — what to put on your resume

Once you have a live URL:

1. Update `README.md` with the live demo link at the top
2. Take 2-3 screenshots of the app and put them in `docs/screenshots/`
3. Add the live URL + screenshots to your GitHub repo description
4. Pin the repo to the top of your GitHub profile
