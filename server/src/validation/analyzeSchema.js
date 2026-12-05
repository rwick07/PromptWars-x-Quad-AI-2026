export const MAX_TEXT_LENGTH = 5000;

export const RISK_LEVELS = Object.freeze(['LOW', 'MEDIUM', 'HIGH', 'CRITICAL']);
export const CONFIDENCE_LEVELS = Object.freeze(['LOW', 'MEDIUM', 'HIGH']);
export const ANALYSIS_SOURCES = Object.freeze(['AI', 'Smart Rules']);
export const SIGNAL_SEVERITIES = Object.freeze(['LOW', 'MEDIUM', 'HIGH']);

export const DEFAULT_DISCLAIMER =
  'PauseCheck provides automated guidance to help you spot common scam tactics. It cannot prove whether a message or caller is genuine or fraudulent. Always verify independently using official phone numbers or trusted family members. PauseCheck does not intercept calls or file police/cybercrime reports.';

/**
 * Validate incoming POST /api/analyze payload.
 * Rejects missing fields, non-plain objects, non-strings, empty/whitespace text, and oversized input.
 */
export function validateAnalyzeRequest(body) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return {
      ok: false,
      error: {
        code: 'INVALID_PAYLOAD',
        message: 'Request body must be a JSON object containing a text field.',
      },
    };
  }

  if (!Object.prototype.hasOwnProperty.call(body, 'text') || typeof body.text !== 'string') {
    return {
      ok: false,
      error: {
        code: 'INVALID_TEXT_TYPE',
        message: 'Please provide the message or call description as text.',
      },
    };
  }

  if (body.text.length > MAX_TEXT_LENGTH) {
    return {
      ok: false,
      error: {
        code: 'TEXT_TOO_LONG',
        message: `Input cannot exceed ${MAX_TEXT_LENGTH.toLocaleString('en-US')} characters.`,
      },
    };
  }

  const trimmed = body.text.trim();
  if (trimmed.length === 0) {
    return {
      ok: false,
      error: {
        code: 'EMPTY_TEXT',
        message: 'Please paste a message or describe what the caller said before analysing.',
      },
    };
  }

  return { ok: true, text: trimmed };
}

function clampString(value, maxLength, fallback = '') {
  if (typeof value !== 'string') return fallback;
  const cleaned = value.trim();
  return cleaned.length > maxLength ? `${cleaned.slice(0, maxLength - 1)}…` : cleaned;
}

function validateSignalItem(item, index) {
  if (!item || typeof item !== 'object' || Array.isArray(item)) return null;
  const label = clampString(item.label, 80);
  const explanation = clampString(item.explanation, 320);
  if (!label || !explanation) return null;

  const severity = SIGNAL_SEVERITIES.includes(item.severity) ? item.severity : 'MEDIUM';
  return {
    id: clampString(item.id, 50) || `signal_${index + 1}`,
    label,
    category: clampString(item.category, 40) || 'manipulation',
    severity,
    explanation,
    evidence: clampString(item.evidence, 140),
  };
}

function validateActionItem(item, index) {
  if (!item || typeof item !== 'object' || Array.isArray(item)) return null;
  const title = clampString(item.title, 100);
  const description = clampString(item.description, 320);
  if (!title || !description) return null;

  return {
    step: index + 1,
    title,
    description,
    priority: item.priority === 'IMMEDIATE' ? 'IMMEDIATE' : 'RECOMMENDED',
  };
}

function validateCoreFields(candidate) {
  if (!candidate || typeof candidate !== 'object' || Array.isArray(candidate)) {
    return 'Result must be an object.';
  }
  if (!RISK_LEVELS.includes(candidate.riskLevel)) {
    return 'Invalid riskLevel.';
  }
  const validScore =
    typeof candidate.riskScore === 'number' &&
    Number.isFinite(candidate.riskScore) &&
    candidate.riskScore >= 0 &&
    candidate.riskScore <= 100;
  if (!validScore) {
    return 'Invalid riskScore.';
  }
  if (!clampString(candidate.shortSummary, 400)) {
    return 'Missing shortSummary.';
  }
  if (!Array.isArray(candidate.detectedSignals) || !Array.isArray(candidate.recommendedActions)) {
    return 'detectedSignals and recommendedActions must be arrays.';
  }
  return null;
}

/**
 * Validate and normalise analysis output from either Smart Rules or Gemini AI.
 * Returns { ok: true, value } or { ok: false, reason }.
 */
export function validateAnalysisResult(candidate) {
  const coreError = validateCoreFields(candidate);
  if (coreError) {
    return { ok: false, reason: coreError };
  }

  const detectedSignals = candidate.detectedSignals
    .slice(0, 10)
    .map(validateSignalItem)
    .filter(Boolean);

  const recommendedActions = candidate.recommendedActions
    .slice(0, 8)
    .map(validateActionItem)
    .filter(Boolean);

  if (recommendedActions.length === 0) {
    return { ok: false, reason: 'No valid recommendedActions present.' };
  }

  return {
    ok: true,
    value: {
      riskLevel: candidate.riskLevel,
      riskScore: Math.round(candidate.riskScore),
      shortSummary: clampString(candidate.shortSummary, 400),
      detectedSignals,
      recommendedActions,
      confidence: CONFIDENCE_LEVELS.includes(candidate.confidence)
        ? candidate.confidence
        : 'MEDIUM',
      analysisSource: ANALYSIS_SOURCES.includes(candidate.analysisSource)
        ? candidate.analysisSource
        : 'Smart Rules',
      disclaimer: clampString(candidate.disclaimer, 450) || DEFAULT_DISCLAIMER,
    },
  };
}
