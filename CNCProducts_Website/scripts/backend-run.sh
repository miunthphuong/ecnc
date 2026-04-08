#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "$0")/.." && pwd)"
BACKEND_DIR="$ROOT_DIR/backend"

if [[ -f "$ROOT_DIR/.env" ]]; then
  set -a
  # shellcheck disable=SC1091
  source "$ROOT_DIR/.env"
  set +a
fi

if [[ -n "${APP_PROFILE:-}" && -z "${SPRING_PROFILES_ACTIVE:-}" ]]; then
  export SPRING_PROFILES_ACTIVE="$APP_PROFILE"
fi

# Default to local profile if nothing else is set
if [[ -z "${SPRING_PROFILES_ACTIVE:-}" ]]; then
  export SPRING_PROFILES_ACTIVE="local"
fi

# Kill any orphan process holding the H2 file lock before starting
pkill -f "EcncWebsiteApplication" 2>/dev/null || true

cd "$BACKEND_DIR"
exec mvn spring-boot:run
