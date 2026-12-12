#!/usr/bin/env bash
# Builds the frontend and packs the repo (without node_modules, venvs, model weights) into himind-deploy.tgz.
set -euo pipefail
cd "$(dirname "$0")/.."
(cd frontend && npx vite build)
tar --force-local --exclude='./himind-vercel' --exclude='*/node_modules' --exclude='./.git' --exclude='*/.venv' \
    --exclude='./emotion-service/model' --exclude='*/__pycache__' --exclude='./presentation' \
    --exclude='./ml-training' --exclude='./hf-space' --exclude='./.claude' --exclude='*.pdf' --exclude='./docs' --exclude='./evaluation' \
    -czf "${1:-himind-deploy.tgz}" .
ls -lh "${1:-himind-deploy.tgz}"
