import { EmotionSchema } from './detection.schema.js';

const DEFAULT_TIMEOUT_MS = 2000;

export function isEmotionServiceConfigured() {
  return Boolean(process.env.EMOTION_SERVICE_URL && process.env.EMOTION_SERVICE_URL.trim());
}

/**
 * Calls the FastAPI GoEmotions microservice and validates the response against EmotionSchema.
 * Returns null if unconfigured, timed out, or invalid so callers can fall back cleanly.
 */
export async function predictEmotionWithModel(message) {
  const baseUrl = process.env.EMOTION_SERVICE_URL?.trim().replace(/\/+$/, '');
  if (!baseUrl) return null;

  const timeoutMs = Number(process.env.EMOTION_SERVICE_TIMEOUT_MS) || DEFAULT_TIMEOUT_MS;

  try {
    const res = await fetch(`${baseUrl}/predict`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text: message }),
      signal: AbortSignal.timeout(timeoutMs),
    });

    if (!res.ok) return null;

    const raw = await res.json();
    const parsed = EmotionSchema.safeParse(raw);
    return parsed.success ? parsed.data : null;
  } catch {
    return null;
  }
}
