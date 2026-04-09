#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "$0")/.." && pwd)"

# Enable synthetic timeline data for dashboard statistics testing.
export SPRING_APPLICATION_JSON='{"app":{"seed":{"dashboard-test-data":true}}}'

exec "$ROOT_DIR/scripts/backend-run.sh"
