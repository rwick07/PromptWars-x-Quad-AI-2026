import { DEFAULT_DISCLAIMER } from '../validation/analyzeSchema.js';
import { buildRecommendations } from './recommendations.js';
import { LEGITIMATE_DAMPENERS, SCAM_SIGNALS, SYNERGY_RULES } from './signals.js';

function findEvidenceSnippet(text, patterns, excludePatterns = []) {
  for (const excludeRegex of excludePatterns) {
    if (excludeRegex.test(text)) {
      return null;
    }
  }

  for (const regex of patterns) {
    const match = text.match(regex);
    if (match) {
      return match[0].replace(/\s+/g, ' ').trim();
    }
  }
  return null;
}

function detectAllSignals(text) {
  const matched = [];

  for (const rule of SCAM_SIGNALS) {
    const evidence = findEvidenceSnippet(text, rule.patterns, rule.excludeMatchIf);
    if (evidence) {
      matched.push({
        id: rule.id,
        label: rule.label,
        category: rule.category,
        severity: rule.severity,
        weight: rule.weight,
        explanation: rule.explanation,
        evidence,
      });
    }
  }

  return matched;
}

function computeSynergyBonus(matchedIds) {
  let bonus = 0;
  const notes = [];

  for (const synergy of SYNERGY_RULES) {
    const allPresent = synergy.requires.every((id) => matchedIds.has(id));
    if (allPresent) {
      bonus += synergy.bonus;
      notes.push(synergy.note);
    }
  }

  return { bonus, notes };
}

function computeDampener(text, matchedSignals) {
  const hasSevereIntent = matchedSignals.some((signal) =>
    ['financial', 'credentials', 'threat', 'secrecy', 'link_app', 'family'].includes(
      signal.category
    )
  );
  if (hasSevereIntent) {
    return 0;
  }

  let reduction = 0;
  for (const dampener of LEGITIMATE_DAMPENERS) {
    if (dampener.pattern.test(text)) {
      reduction += dampener.reduction;
    }
  }
  return reduction;
}

export function scoreToRiskLevel(score) {
  if (score >= 75) return 'CRITICAL';
  if (score >= 50) return 'HIGH';
  if (score >= 25) return 'MEDIUM';
  return 'LOW';
}

function computeConfidence(text, matchedSignals, riskScore) {
  if (matchedSignals.length >= 3 || riskScore >= 70) {
    return 'HIGH';
  }
  if (matchedSignals.length >= 1 || text.length >= 80) {
    return 'MEDIUM';
  }
  return 'LOW';
}

function buildSummary(riskLevel, detectedSignals, synergyNotes) {
  if (riskLevel === 'CRITICAL') {
    const note = synergyNotes[0] ? ` ${synergyNotes[0]}` : '';
    return `High danger of a manipulative scam.${note} Pause right now—do not pay, share codes, or stay isolated on the call.`;
  }
  if (riskLevel === 'HIGH') {
    const topLabels = detectedSignals
      .slice(0, 2)
      .map((s) => s.label.toLowerCase())
      .join(' and ');
    return `Strong scam warning signs detected (${topLabels}). Stop and verify through an official channel before taking any action.`;
  }
  if (riskLevel === 'MEDIUM') {
    return 'Some pressure or suspicious patterns were found. Take a moment to double-check who sent this before clicking links, replying, or paying.';
  }
  return 'No strong scam pressure tactics were detected in this text. Still, never share OTPs, PINs, or passwords, and verify independently if anything feels off.';
}

/**
 * Deterministic rule-based HOOK-stage scam analyser.
 * Operates completely offline without any external API or network call.
 */
export function analyzeDeterministic(text) {
  const cleanText = String(text ?? '').trim();
  const matchedSignals = detectAllSignals(cleanText);
  const matchedIds = new Set(matchedSignals.map((signal) => signal.id));

  const baseScore = matchedSignals.reduce((sum, signal) => sum + signal.weight, 0);
  const { bonus, notes } = computeSynergyBonus(matchedIds);
  const reduction = computeDampener(cleanText, matchedSignals);

  const riskScore = Math.max(0, Math.min(100, Math.round(baseScore + bonus - reduction)));
  const riskLevel = scoreToRiskLevel(riskScore);

  const detectedSignals = matchedSignals
    .sort((a, b) => b.weight - a.weight)
    .map(({ weight: _weight, ...rest }) => rest);

  const recommendedActions = buildRecommendations(riskLevel, detectedSignals);
  const confidence = computeConfidence(cleanText, detectedSignals, riskScore);
  const shortSummary = buildSummary(riskLevel, detectedSignals, notes);

  return {
    riskLevel,
    riskScore,
    shortSummary,
    detectedSignals,
    recommendedActions,
    confidence,
    analysisSource: 'Smart Rules',
    disclaimer: DEFAULT_DISCLAIMER,
  };
}
