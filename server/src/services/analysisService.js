import { analyzeDeterministic } from '../engine/deterministicAnalyzer.js';
import { validateAnalysisResult } from '../validation/analyzeSchema.js';

function formatAiErrorLog(err) {
  const code = err?.code || 'UNKNOWN';
  if (!err?.httpStatus) {
    return `[analysis] AI unavailable (${code}); falling back to Smart Rules.`;
  }

  const parts = [code, `http=${err.httpStatus}`];
  if (err.providerStatus) {
    parts.push(`status=${err.providerStatus}`);
  }
  if (err.providerMessage) {
    parts.push(`message="${err.providerMessage}"`);
  }
  return `[analysis] AI unavailable (${parts.join(', ')}); falling back to Smart Rules.`;
}

/**
 * Orchestrates scam analysis: uses optional Gemini provider when configured,
 * validates every response against the strict output schema, and automatically
 * falls back to the deterministic Smart Rules engine on any error or invalid schema.
 */
export function createAnalysisService({ aiProvider = null, logger = console } = {}) {
  return {
    async analyze(text) {
      if (aiProvider && aiProvider.isConfigured()) {
        try {
          const aiRawResult = await aiProvider.analyze(text);
          const validated = validateAnalysisResult({
            ...aiRawResult,
            analysisSource: 'AI',
          });

          if (validated.ok) {
            return validated.value;
          }

          logger.warn(
            `[analysis] AI output failed schema validation (${validated.reason}); falling back to Smart Rules.`
          );
        } catch (err) {
          logger.warn(formatAiErrorLog(err));
        }
      }

      const rulesResult = analyzeDeterministic(text);
      const validatedRules = validateAnalysisResult(rulesResult);
      if (!validatedRules.ok) {
        throw new Error(`Deterministic engine returned invalid schema: ${validatedRules.reason}`);
      }
      return validatedRules.value;
    },
  };
}
