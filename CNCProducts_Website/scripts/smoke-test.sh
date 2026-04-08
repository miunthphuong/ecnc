#!/usr/bin/env bash
set -euo pipefail

BASE_URL="${1:-http://localhost:8080}"
USERNAME="${2:-admin}"
PASSWORD="${3:-Admin@12345}"

echo "[1/5] Checking health endpoint..."
HEALTH_JSON=$(curl -sS "${BASE_URL}/actuator/health")
if [[ "$HEALTH_JSON" != *'"status":"UP"'* ]]; then
  echo "Health check failed: $HEALTH_JSON"
  exit 1
fi

echo "[2/5] Logging in with admin credentials..."
LOGIN_PAYLOAD=$(printf '{"username":"%s","password":"%s"}' "$USERNAME" "$PASSWORD")
LOGIN_JSON=$(curl -sS -X POST "${BASE_URL}/api/admin/auth/login" -H "Content-Type: application/json" -d "$LOGIN_PAYLOAD")
TOKEN=$(echo "$LOGIN_JSON" | sed -n 's/.*"token"[[:space:]]*:[[:space:]]*"\([^"]*\)".*/\1/p')
if [[ -z "$TOKEN" ]]; then
  echo "Login failed: $LOGIN_JSON"
  exit 1
fi

echo "[3/5] Verifying public services API..."
SERVICES_JSON=$(curl -sS "${BASE_URL}/api/public/services")
if [[ "$SERVICES_JSON" != *'"success":true'* ]]; then
  echo "Public services API failed: $SERVICES_JSON"
  exit 1
fi

echo "[4/5] Verifying admin dashboard API..."
DASHBOARD_JSON=$(curl -sS "${BASE_URL}/api/admin/dashboard" -H "Authorization: Bearer ${TOKEN}")
if [[ "$DASHBOARD_JSON" != *'"success":true'* ]]; then
  echo "Admin dashboard API failed: $DASHBOARD_JSON"
  exit 1
fi

echo "[5/5] Creating and reading a test page..."
SLUG="smoke-test-$(date +%s)"
PAGE_PAYLOAD=$(printf '{"title":"Smoke Test","slug":"%s","content":"Smoke test page","metaTitle":"Smoke Test","metaDescription":"Smoke test description","heroImageUrl":"https://example.com/image.jpg"}' "$SLUG")
CREATE_JSON=$(curl -sS -X POST "${BASE_URL}/api/admin/pages" -H "Authorization: Bearer ${TOKEN}" -H "Content-Type: application/json" -d "$PAGE_PAYLOAD")
if [[ "$CREATE_JSON" != *'"success":true'* ]]; then
  echo "Create page failed: $CREATE_JSON"
  exit 1
fi
READ_JSON=$(curl -sS "${BASE_URL}/api/public/pages/${SLUG}")
if [[ "$READ_JSON" != *'"success":true'* ]]; then
  echo "Read page failed: $READ_JSON"
  exit 1
fi

echo "Smoke test passed for ${BASE_URL}"
