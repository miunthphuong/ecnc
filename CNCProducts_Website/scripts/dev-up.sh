#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "$0")/.." && pwd)"

cat <<'EOF'
Starting E-CNC in local development mode:
- Backend will load variables from .env (if present)
- Frontend will run on Vite dev server
EOF

"$ROOT_DIR/scripts/backend-run.sh" &
BACKEND_PID=$!

"$ROOT_DIR/scripts/frontend-run.sh" &
FRONTEND_PID=$!

trap 'kill $BACKEND_PID $FRONTEND_PID 2>/dev/null || true' EXIT INT TERM
wait
