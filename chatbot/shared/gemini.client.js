import { GoogleGenAI, Type } from '@google/genai';

let client;
let cachedApiKey;

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const isRateLimit = (e) => /429|RESOURCE_EXHAUSTED|rate limit|quota|503|UNAVAILABLE|overloaded/i.test(String(e?.message ?? e));

/** One retry after a short back-off on rate-limit / overload errors. */
async function withRetry(fn) {
  try {
    return await fn();
  } catch (e) {
    if (!isRateLimit(e)) throw e;
    await sleep(1500);
    return fn();
  }
}

export const isGeminiConfigured = () => Boolean(process.env.GEMINI_API_KEY?.trim());
export { Type as GeminiType };

/**
 * Calls Gemini and returns parsed JSON. Uses structured responseSchema when provided.
 * Throws on timeout or invalid JSON so callers fall back safely.
 */
export async function generateJSON({
  systemInstruction,
  prompt,
  responseSchema,
  timeoutMs = 10000,
}) {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) throw new Error('GEMINI_API_KEY is not set');

  if (!client || cachedApiKey !== apiKey) {
    client = new GoogleGenAI({ apiKey });
    cachedApiKey = apiKey;
  }

  let timer;
  const timeout = new Promise((_, reject) => {
    timer = setTimeout(() => reject(new Error('Gemini request timed out')), timeoutMs);
  });

  const config = {
    systemInstruction,
    responseMimeType: 'application/json',
    temperature: 0,
    ...(responseSchema ? { responseSchema } : {}),
  };

  try {
    const response = await Promise.race([
      withRetry(() =>
        client.models.generateContent({
          model: process.env.GEMINI_MODEL?.trim() || 'gemini-3.5-flash-lite',
          contents: prompt,
          config,
        })
      ),
      timeout,
    ]);
    const raw = String(response.text ?? '').replace(/^```json\s*|```\s*$/g, '').trim();
    return JSON.parse(raw);
  } finally {
    clearTimeout(timer);
  }
}

/**
 * Calls Gemini for free-text output (used by Member 2 response generation and the report summary).
 * Throws on timeout or empty output so callers fall back safely.
 */
export async function generateText({ systemInstruction, prompt, timeoutMs = 12000, temperature = 0.7 }) {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) throw new Error('GEMINI_API_KEY is not set');

  if (!client || cachedApiKey !== apiKey) {
    client = new GoogleGenAI({ apiKey });
    cachedApiKey = apiKey;
  }

  let timer;
  const timeout = new Promise((_, reject) => {
    timer = setTimeout(() => reject(new Error('Gemini request timed out')), timeoutMs);
  });

  try {
    const response = await Promise.race([
      withRetry(() => client.models.generateContent({
        model: process.env.GEMINI_MODEL?.trim() || 'gemini-3.5-flash-lite',
        contents: prompt,
        config: {
          systemInstruction,
          temperature,
          maxOutputTokens: 1024,
        },
      })),
      timeout,
    ]);
    const text = String(response.text ?? '').trim();
    if (!text) throw new Error('Empty Gemini response');
    return text;
  } finally {
    clearTimeout(timer);
  }
}
