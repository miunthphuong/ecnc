#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "$0")/.." && pwd)"
BACKEND_DIR="$ROOT_DIR/backend"
PORT="${BACKEND_PORT:-8080}"

if [[ -f "$ROOT_DIR/.env" ]]; then
  set -a
  # shellcheck disable=SC1091
  source "$ROOT_DIR/.env"
  set +a
fi

# Keep startup deterministic: use APP_PROFILE when provided, otherwise local.
# This avoids stale shell-level SPRING_PROFILES_ACTIVE values (e.g. dev) causing startup failures.
export SPRING_PROFILES_ACTIVE="${APP_PROFILE:-local}"

# Avoid restart loops: if backend is already healthy on target port, exit successfully.
if curl -fsS "http://localhost:${PORT}/actuator/health" >/dev/null 2>&1; then
  echo "[backend-run] Backend is already running at http://localhost:${PORT}"
  exit 0
fi

# Kill any orphan process holding the H2 file lock before starting
pkill -f "EcncWebsiteApplication" 2>/dev/null || true

cd "$BACKEND_DIR"
exec mvn spring-boot:run
