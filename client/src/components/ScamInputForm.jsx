import { SAMPLE_SCENARIOS } from '../data/samples.js';
import { LockIcon, ShieldCheckIcon } from './Icons.jsx';

export const MAX_INPUT_CHARS = 5000;

export function ScamInputForm({
  text,
  onTextChange,
  onSelectSample,
  onSubmit,
  onClear,
  validationError,
  apiError,
  isLoading,
  textareaRef,
}) {
  const charCount = text.length;
  const isOverLimit = charCount > MAX_INPUT_CHARS;
  const activeError = validationError || apiError;

  return (
    <section className="card analyzer-card" aria-labelledby="hero-heading">
      <div className="hero-intro">
        <h1 id="hero-heading" className="hero-title">
          Think it’s urgent? Pause before you act.
        </h1>
        <p className="hero-description">
          Paste a suspicious SMS, WhatsApp message, email, or describe what a caller just told you.
          PauseCheck checks for fake authority pressure, threats, secrecy, and payment traps.
        </p>
      </div>

      <div className="samples-section">
        <p className="samples-label" id="samples-group-label">
          Try a common example:
        </p>
        <div className="samples-list" role="group" aria-labelledby="samples-group-label">
          {SAMPLE_SCENARIOS.map((sample) => (
            <button
              key={sample.id}
              type="button"
              className="sample-btn"
              onClick={() => onSelectSample(sample)}
              disabled={isLoading}
            >
              <span className="sample-btn-title">{sample.label}</span>
              <span className="sample-btn-tag">{sample.categoryTag}</span>
            </button>
          ))}
        </div>
      </div>

      <form onSubmit={onSubmit} noValidate className="analyzer-form">
        <div className="field-header">
          <label htmlFor="scam-input" className="field-label">
            Message text or description of the call
          </label>
          <span
            id="char-counter"
            className={`char-counter ${isOverLimit ? 'char-counter-over' : ''}`}
            aria-live="off"
          >
            {charCount.toLocaleString('en-US')} / {MAX_INPUT_CHARS.toLocaleString('en-US')}
          </span>
        </div>

        <textarea
          id="scam-input"
          ref={textareaRef}
          className={`message-textarea ${activeError ? 'textarea-error' : ''}`}
          rows={6}
          value={text}
          onChange={(e) => onTextChange(e.target.value)}
          placeholder="Example: Someone called claiming to be from CBI and said my Aadhaar is in an illegal parcel. They told me not to tell my family and transfer money to verify..."
          aria-describedby={activeError ? 'input-helper input-error' : 'input-helper'}
          aria-invalid={Boolean(activeError)}
          disabled={isLoading}
        />

        <p id="input-helper" className="input-helper">
          Important: Never enter your real OTPs, bank PINs, passwords, or full card numbers.
        </p>

        {activeError ? (
          <div id="input-error" className="form-error" role="alert">
            {activeError}
          </div>
        ) : null}

        <div className="form-actions">
          <button type="submit" className="btn-primary" disabled={isLoading}>
            <ShieldCheckIcon className="btn-icon" />
            <span>{isLoading ? 'Checking for scam signs…' : 'Analyse for scams'}</span>
          </button>

          {text.length > 0 ? (
            <button type="button" className="btn-secondary" onClick={onClear} disabled={isLoading}>
              Clear text
            </button>
          ) : null}
        </div>
      </form>

      <div className="privacy-notice" aria-label="Privacy and safety notice">
        <LockIcon className="privacy-icon" />
        <p>
          <strong>Privacy notice:</strong> PauseCheck checks your text in memory and does not save
          or store submitted messages. When optional Gemini AI is enabled, submitted text is sent to
          Google’s Gemini API for analysis—under Google’s free API tier, Google may use submitted
          content to improve its products. Never enter real OTPs, PINs, passwords, complete card or
          account numbers, or other sensitive details. Automated checks cannot prove whether a
          message is genuine or fraudulent—always verify through official channels.
        </p>
      </div>
    </section>
  );
}
