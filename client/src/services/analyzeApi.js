const REQUEST_TIMEOUT_MS = 12_000;

export class ApiError extends Error {
  constructor(message, { status = 0, code = 'NETWORK_ERROR' } = {}) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
  }
}

function buildHttpError(status, data) {
  const fallback =
    status === 429
      ? 'Too many requests right now. Please wait a minute and try again.'
      : 'Unable to check this message right now. Please try again.';
  return new ApiError(data?.error?.message || fallback, {
    status,
    code: data?.error?.code || 'API_ERROR',
  });
}

function normalizeFetchError(err) {
  if (err instanceof ApiError) return err;
  if (err?.name === 'AbortError') {
    return new ApiError('The check took too long. Please try again.', { code: 'TIMEOUT' });
  }
  return new ApiError(
    'Could not reach the PauseCheck service. Please make sure the server is running.',
    { code: 'NETWORK_ERROR' }
  );
}

export async function analyzeMessage(text, { fetchImpl = fetch } = {}) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  try {
    const response = await fetchImpl('/api/analyze', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      signal: controller.signal,
      body: JSON.stringify({ text }),
    });

    const data = await response.json().catch(() => null);
    if (!response.ok) {
      throw buildHttpError(response.status, data);
    }

    if (!data || typeof data.riskLevel !== 'string' || !Array.isArray(data.recommendedActions)) {
      throw new ApiError('Received an unexpected response from the server.', {
        status: response.status,
        code: 'INVALID_RESPONSE',
      });
    }

    return data;
  } catch (err) {
    throw normalizeFetchError(err);
  } finally {
    clearTimeout(timer);
  }
}
