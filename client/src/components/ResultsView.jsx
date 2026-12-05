import { useState } from 'react';
import {
  AlertOctagonIcon,
  AlertTriangleIcon,
  ArrowLeftIcon,
  CheckCircleIcon,
  CopyIcon,
  InfoIcon,
} from './Icons.jsx';

const RISK_META = {
  CRITICAL: {
    label: 'CRITICAL RISK',
    headline: 'Likely scam pressure — stop and hang up now',
    toneClass: 'risk-critical',
    Icon: AlertOctagonIcon,
  },
  HIGH: {
    label: 'HIGH RISK',
    headline: 'Strong scam warning signs detected',
    toneClass: 'risk-high',
    Icon: AlertOctagonIcon,
  },
  MEDIUM: {
    label: 'MEDIUM RISK',
    headline: 'Caution advised — verify before acting',
    toneClass: 'risk-medium',
    Icon: AlertTriangleIcon,
  },
  LOW: {
    label: 'LOW RISK',
    headline: 'No strong scam pressure detected',
    toneClass: 'risk-low',
    Icon: CheckCircleIcon,
  },
};

function formatRecommendationsText(result) {
  const header = `PauseCheck Safety Summary (${result.riskLevel} — Score ${result.riskScore}/100)`;
  const summary = result.shortSummary;
  const steps = result.recommendedActions
    .map((action) => `${action.step}. ${action.title}: ${action.description}`)
    .join('\n');
  return `${header}\n\n${summary}\n\nRecommended Steps:\n${steps}\n\nNote: ${result.disclaimer}`;
}

export default function ResultsView({ result, onReset, headingRef }) {
  const [copyStatus, setCopyStatus] = useState('idle');
  const meta = RISK_META[result.riskLevel] || RISK_META.MEDIUM;
  const RiskIcon = meta.Icon;

  async function handleCopyRecommendations() {
    const formatted = formatRecommendationsText(result);
    try {
      if (navigator?.clipboard?.writeText) {
        await navigator.clipboard.writeText(formatted);
        setCopyStatus('copied');
        setTimeout(() => setCopyStatus('idle'), 2500);
        return;
      }
      setCopyStatus('unavailable');
    } catch {
      setCopyStatus('unavailable');
    }
  }

  return (
    <section className="card results-card" aria-labelledby="results-heading" aria-live="polite">
      <div className={`risk-banner ${meta.toneClass}`}>
        <div className="risk-banner-top">
          <div className="risk-badge-row">
            <RiskIcon className="risk-icon" />
            <span className="risk-level-text">{meta.label}</span>
          </div>
          <div className="risk-score-pill" aria-label={`Risk score ${result.riskScore} out of 100`}>
            <span className="score-number">{result.riskScore}</span>
            <span className="score-denom">/ 100</span>
          </div>
        </div>

        <h2 id="results-heading" ref={headingRef} tabIndex={-1} className="results-headline">
          {meta.headline}
        </h2>
        <p className="results-summary">{result.shortSummary}</p>

        <div className="meta-pills">
          <span className="meta-pill">Confidence: {result.confidence}</span>
          <span className="meta-pill">Analysis source: {result.analysisSource}</span>
        </div>
      </div>

      <div className="results-section">
        <div className="section-header-row">
          <h3 className="section-heading">What to do right now</h3>
          <button type="button" className="btn-outline" onClick={handleCopyRecommendations}>
            <CopyIcon className="btn-icon" />
            <span>
              {copyStatus === 'copied'
                ? 'Copied!'
                : copyStatus === 'unavailable'
                  ? 'Copy unavailable'
                  : 'Copy recommendations'}
            </span>
          </button>
        </div>

        <ol className="actions-list">
          {result.recommendedActions.map((action) => (
            <li key={action.step} className="action-item">
              <span className="step-number action-step-num" aria-hidden="true">
                {action.step}
              </span>
              <div className="action-body">
                <div className="action-title-row">
                  <p className="action-title">{action.title}</p>
                  {action.priority === 'IMMEDIATE' ? (
                    <span className="priority-tag">Do first</span>
                  ) : null}
                </div>
                <p className="action-description">{action.description}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>

      <div className="results-section">
        <h3 className="section-heading">
          Manipulation signals detected ({result.detectedSignals.length})
        </h3>

        {result.detectedSignals.length === 0 ? (
          <div className="empty-signals-box">
            <p>
              No specific urgency, threat, secrecy, or credential-theft patterns were flagged in
              this message. Still, stay cautious if anyone asks you for money, OTPs, or links later.
            </p>
          </div>
        ) : (
          <ul className="signals-list">
            {result.detectedSignals.map((signal) => (
              <li key={signal.id} className="signal-item">
                <div className="signal-header">
                  <span className="signal-label">{signal.label}</span>
                  <span className={`severity-tag severity-${signal.severity.toLowerCase()}`}>
                    {signal.severity}
                  </span>
                </div>
                <p className="signal-explanation">{signal.explanation}</p>
                {signal.evidence ? (
                  <p className="signal-evidence">
                    Matched phrase: <code>{signal.evidence}</code>
                  </p>
                ) : null}
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="disclaimer-box">
        <InfoIcon className="disclaimer-icon" />
        <p>{result.disclaimer}</p>
      </div>

      <div className="results-footer-actions">
        <button type="button" className="btn-primary" onClick={onReset}>
          <ArrowLeftIcon className="btn-icon" />
          <span>Analyse another message</span>
        </button>
      </div>
    </section>
  );
}
