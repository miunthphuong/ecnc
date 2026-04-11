#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "$0")/.." && pwd)"
BACKEND_RUN="$ROOT_DIR/scripts/backend-run.sh"
PORT="${BACKEND_PORT:-8080}"

echo "[backend-restart] Stopping backend processes..."
pkill -f "EcncWebsiteApplication" 2>/dev/null || true

if command -v lsof >/dev/null 2>&1; then
  PIDS="$(lsof -ti tcp:"$PORT" -sTCP:LISTEN 2>/dev/null || true)"
  if [[ -n "$PIDS" ]]; then
    echo "[backend-restart] Releasing port $PORT from pid(s): $PIDS"
    kill $PIDS 2>/dev/null || true
    sleep 1
  fi
fi

echo "[backend-restart] Starting backend..."
"$BACKEND_RUN" &
PID=$!

echo "[backend-restart] Waiting for health endpoint..."
for _ in $(seq 1 120); do
  if curl -sS "http://localhost:${PORT}/actuator/health" >/dev/null 2>&1; then
    echo "[backend-restart] Backend is UP at http://localhost:${PORT}"
    disown "$PID" 2>/dev/null || true
    exit 0
  fi
  if ! kill -0 "$PID" 2>/dev/null; then
    echo "[backend-restart] Backend process exited unexpectedly."
    exit 1
  fi
  sleep 1
done

echo "[backend-restart] Timeout waiting for backend health on port $PORT"
exit 1
