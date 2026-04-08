#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "$0")/.." && pwd)"
FRONTEND_DIR="$ROOT_DIR/frontend"

if [[ -f "$FRONTEND_DIR/.env" ]]; then
  set -a
  # shellcheck disable=SC1091
  source "$FRONTEND_DIR/.env"
  set +a
fi

cd "$FRONTEND_DIR"
if [[ ! -d node_modules ]]; then
  npm install
fi

exec npm run dev
