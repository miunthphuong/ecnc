const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080').replace(/\/+$/, '');

function isAbsoluteUrl(value) {
  return /^https?:\/\//i.test(value) || value.startsWith('data:') || value.startsWith('blob:');
}

export function resolveMediaUrl(value) {
  if (!value || typeof value !== 'string' || isAbsoluteUrl(value)) {
    return value;
  }

  if (value.startsWith('/uploads/')) {
    return `${API_BASE_URL}${value}`;
  }

  return value;
}

function shouldNormalizeMediaField(fieldName) {
  return /url$/i.test(fieldName) && /(image|logo)/i.test(fieldName);
}

export function normalizeMediaUrls(payload) {
  if (Array.isArray(payload)) {
    return payload.map(normalizeMediaUrls);
  }

  if (!payload || typeof payload !== 'object') {
    return payload;
  }

  const normalized = {};
  Object.entries(payload).forEach(([key, value]) => {
    if (typeof value === 'string' && shouldNormalizeMediaField(key)) {
      normalized[key] = resolveMediaUrl(value);
      return;
    }
    normalized[key] = normalizeMediaUrls(value);
  });

  return normalized;
}