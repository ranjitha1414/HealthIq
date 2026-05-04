#!/usr/bin/env bash
# One-shot reset for HealthIQ (SQLite — no Docker, no Postgres):
#   - kills any leftover backend process on :4000
#   - deletes the SQLite file + old migrations
#   - re-applies Prisma migrations (creates fresh dev.db)
#   - seeds demo data + demo user accounts
#
# After this script finishes, run:  npm run dev

set -euo pipefail

cd "$(dirname "$0")"

echo "==> Making sure env files exist…"
[ -f .env ]            || cp .env.example .env
[ -f backend/.env ]    || cp backend/.env.example backend/.env

# kill any leftover backend on :4000 (from a previous failed run)
if command -v lsof >/dev/null 2>&1; then
  PIDS="$(lsof -ti :4000 || true)"
  if [ -n "$PIDS" ]; then
    echo "==> Killing leftover process on :4000 (PIDs: $PIDS)"
    kill -9 $PIDS 2>/dev/null || true
  fi
fi

# tear down any leftover Postgres container from previous attempts (best-effort)
if command -v docker >/dev/null 2>&1; then
  docker rm -f healthiq-postgres >/dev/null 2>&1 || true
fi

echo "==> Wiping old SQLite database + migrations…"
rm -f  backend/prisma/dev.db backend/prisma/dev.db-journal
rm -rf backend/prisma/migrations

echo "==> Installing dependencies (if not already)…"
[ -d node_modules ]          || npm install
[ -d backend/node_modules ]  || npm --prefix backend install
[ -d frontend/node_modules ] || npm --prefix frontend install

echo "==> Generating Prisma client…"
npm --prefix backend run db:generate

echo "==> Creating fresh schema…"
npm run db:migrate

echo "==> Seeding demo data…"
npm run db:seed

echo
echo "✅ Database is ready (file: backend/prisma/dev.db)"
echo
echo "Now start the app:"
echo "    npm run dev"
echo
echo "Then open http://localhost:5173 and sign in with:"
echo "    Patient:   maya@healthiq.demo / password123"
echo "    Clinician: dr.lena@healthiq.demo / password123"
