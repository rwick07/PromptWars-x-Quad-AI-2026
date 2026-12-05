import dotenv from 'dotenv';

dotenv.config({ quiet: true });

const DEFAULT_PORT = 3001;
const DEFAULT_RATE_WINDOW_MS = 60_000;
const DEFAULT_RATE_MAX = 30;
const DEFAULT_GEMINI_TIMEOUT_MS = 8_000;
const DEFAULT_GEMINI_MODEL = 'gemini-3.5-flash-lite';

function parsePositiveInt(rawValue, fallback) {
  const parsed = Number.parseInt(rawValue ?? '', 10);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : fallback;
}

function parseCorsOrigins(rawValue) {
  if (!rawValue || typeof rawValue !== 'string') {
    return ['http://localhost:5173'];
  }
  return rawValue
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean);
}

/**
 * Load runtime configuration from environment variables.
 * Secrets stay exclusively on the server.
 */
export function loadConfig(env = process.env) {
  const nodeEnv = env.NODE_ENV || 'development';
  const geminiApiKey = typeof env.GEMINI_API_KEY === 'string' ? env.GEMINI_API_KEY.trim() : '';

  return {
    nodeEnv,
    isProduction: nodeEnv === 'production',
    port: parsePositiveInt(env.PORT, DEFAULT_PORT),
    corsOrigins: parseCorsOrigins(env.CORS_ORIGIN),
    rateLimitWindowMs: parsePositiveInt(env.RATE_LIMIT_WINDOW_MS, DEFAULT_RATE_WINDOW_MS),
    rateLimitMax: parsePositiveInt(env.RATE_LIMIT_MAX, DEFAULT_RATE_MAX),
    geminiApiKey,
    geminiModel: (env.GEMINI_MODEL || DEFAULT_GEMINI_MODEL).trim(),
    geminiTimeoutMs: parsePositiveInt(env.GEMINI_TIMEOUT_MS, DEFAULT_GEMINI_TIMEOUT_MS),
  };
}
