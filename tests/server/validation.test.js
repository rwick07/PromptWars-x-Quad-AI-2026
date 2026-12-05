import { describe, expect, it } from 'vitest';
import {
  DEFAULT_DISCLAIMER,
  MAX_TEXT_LENGTH,
  validateAnalysisResult,
  validateAnalyzeRequest,
} from '../../server/src/validation/analyzeSchema.js';

describe('validateAnalyzeRequest', () => {
  it('rejects null, arrays, and non-object payloads', () => {
    expect(validateAnalyzeRequest(null).ok).toBe(false);
    expect(validateAnalyzeRequest([]).ok).toBe(false);
    expect(validateAnalyzeRequest('hello').ok).toBe(false);
  });

  it('rejects missing or non-string text field', () => {
    expect(validateAnalyzeRequest({}).error.code).toBe('INVALID_TEXT_TYPE');
    expect(validateAnalyzeRequest({ text: 12345 }).error.code).toBe('INVALID_TEXT_TYPE');
    expect(validateAnalyzeRequest({ text: null }).error.code).toBe('INVALID_TEXT_TYPE');
  });

  it('rejects empty and whitespace-only strings', () => {
    expect(validateAnalyzeRequest({ text: '' }).error.code).toBe('EMPTY_TEXT');
    expect(validateAnalyzeRequest({ text: '   \n\t   ' }).error.code).toBe('EMPTY_TEXT');
  });

  it('rejects text exceeding 5,000 characters and accepts 5,000 characters', () => {
    const exactLimit = 'a'.repeat(MAX_TEXT_LENGTH);
    expect(validateAnalyzeRequest({ text: exactLimit }).ok).toBe(true);

    const overLimit = 'a'.repeat(MAX_TEXT_LENGTH + 1);
    expect(validateAnalyzeRequest({ text: overLimit }).error.code).toBe('TEXT_TOO_LONG');
  });
});

describe('validateAnalysisResult', () => {
  const validCandidate = {
    riskLevel: 'HIGH',
    riskScore: 68,
    shortSummary: 'Strong scam pressure detected.',
    detectedSignals: [
      {
        id: 'urgency_deadline',
        label: 'Artificial Urgency',
        category: 'urgency',
        severity: 'HIGH',
        explanation: 'Pressures you to act quickly.',
        evidence: 'within 1 hour',
      },
    ],
    recommendedActions: [
      {
        title: 'Pause and hang up',
        description: 'Call the official number directly.',
        priority: 'IMMEDIATE',
      },
    ],
    confidence: 'HIGH',
    analysisSource: 'AI',
    disclaimer: DEFAULT_DISCLAIMER,
  };

  it('accepts a valid structured analysis result', () => {
    const outcome = validateAnalysisResult(validCandidate);
    expect(outcome.ok).toBe(true);
    expect(outcome.value.recommendedActions[0].step).toBe(1);
  });

  it('rejects invalid riskLevel, out-of-bounds riskScore, or missing recommendations', () => {
    expect(validateAnalysisResult(null).ok).toBe(false);
    expect(validateAnalysisResult([]).ok).toBe(false);
    expect(validateAnalysisResult({ ...validCandidate, riskLevel: 'EXTREME' }).ok).toBe(false);
    expect(validateAnalysisResult({ ...validCandidate, riskScore: 150 }).ok).toBe(false);
    expect(validateAnalysisResult({ ...validCandidate, riskScore: -1 }).ok).toBe(false);
    expect(validateAnalysisResult({ ...validCandidate, shortSummary: '   ' }).ok).toBe(false);
    expect(validateAnalysisResult({ ...validCandidate, detectedSignals: null }).ok).toBe(false);
    expect(validateAnalysisResult({ ...validCandidate, recommendedActions: [] }).ok).toBe(false);
    expect(validateAnalysisResult({ ...validCandidate, recommendedActions: [{}] }).ok).toBe(false);
  });

  it('sanitizes invalid signal items, clamps long strings, and defaults optional fields safely', () => {
    const outcome = validateAnalysisResult({
      ...validCandidate,
      shortSummary: 'a'.repeat(450),
      confidence: 'UNKNOWN',
      analysisSource: 'UNKNOWN_SOURCE',
      disclaimer: '',
      detectedSignals: [
        null,
        { label: '', explanation: 'missing label' },
        {
          id: '',
          label: 'Urgency',
          category: '',
          severity: 'UNKNOWN',
          explanation: 'Pressures you.',
          evidence: 'now',
        },
      ],
      recommendedActions: [
        null,
        {
          title: 'Verify via bank card',
          description: 'Call the official number.',
          priority: 'OTHER',
        },
      ],
    });

    expect(outcome.ok).toBe(true);
    expect(outcome.value.shortSummary.length).toBe(400);
    expect(outcome.value.confidence).toBe('MEDIUM');
    expect(outcome.value.analysisSource).toBe('Smart Rules');
    expect(outcome.value.disclaimer).toBe(DEFAULT_DISCLAIMER);
    expect(outcome.value.detectedSignals).toHaveLength(1);
    expect(outcome.value.detectedSignals[0].id).toBe('signal_3');
    expect(outcome.value.detectedSignals[0].severity).toBe('MEDIUM');
    expect(outcome.value.detectedSignals[0].category).toBe('manipulation');
    expect(outcome.value.recommendedActions).toHaveLength(1);
    expect(outcome.value.recommendedActions[0].priority).toBe('RECOMMENDED');
  });
});
