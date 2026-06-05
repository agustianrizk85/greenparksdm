#!/usr/bin/env bash
# Deploy frontend SDM: tarik kode terbaru, build, sajikan via PM2 (static SPA).
set -euo pipefail
cd "$(dirname "$0")"

echo "==> git pull"
git pull --ff-only

echo "==> npm ci + build"
npm ci
npm run build   # .env.production → VITE_API_BASE kosong (pakai /api relatif)

echo "==> (re)serve PM2: sdm-fe (port 8095)"
pm2 restart sdm-fe 2>/dev/null || pm2 serve dist 8095 --spa --name sdm-fe
pm2 save
echo "==> selesai. status:"
pm2 status sdm-fe
