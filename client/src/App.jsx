import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { Footer } from './components/Footer.jsx';
import { Header } from './components/Header.jsx';
import { QuickActionPanel } from './components/QuickActionPanel.jsx';
import { MAX_INPUT_CHARS, ScamInputForm } from './components/ScamInputForm.jsx';
import { analyzeMessage } from './services/analyzeApi.js';

const ResultsView = lazy(() => import('./components/ResultsView.jsx'));

function validateClientInput(rawText) {
  if (typeof rawText !== 'string' || rawText.trim().length === 0) {
    return 'Please paste a message or describe what the caller said before analysing.';
  }
  if (rawText.length > MAX_INPUT_CHARS) {
    return `Input cannot exceed ${MAX_INPUT_CHARS.toLocaleString('en-US')} characters.`;
  }
  return '';
}

export default function App() {
  const [text, setText] = useState('');
  const [validationError, setValidationError] = useState('');
  const [apiError, setApiError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [statusMessage, setStatusMessage] = useState('');

  const textareaRef = useRef(null);
  const resultsHeadingRef = useRef(null);
  const quickActionRef = useRef(null);

  useEffect(() => {
    if (result && resultsHeadingRef.current) {
      resultsHeadingRef.current.focus();
    }
  }, [result]);

  function handleTextChange(nextText) {
    setText(nextText);
    if (validationError) setValidationError('');
    if (apiError) setApiError('');
  }

  function handleSelectSample(sample) {
    setText(sample.text);
    setValidationError('');
    setApiError('');
    setResult(null);
    setStatusMessage(`Loaded sample scenario: ${sample.label}.`);
    textareaRef.current?.focus();
  }

  function handleClear() {
    setText('');
    setValidationError('');
    setApiError('');
    setStatusMessage('Message input cleared.');
    textareaRef.current?.focus();
  }

  async function handleSubmit(event) {
    event.preventDefault();
    if (isLoading) return;

    const clientError = validateClientInput(text);
    if (clientError) {
      setValidationError(clientError);
      setApiError('');
      textareaRef.current?.focus();
      return;
    }

    setValidationError('');
    setApiError('');
    setIsLoading(true);
    setStatusMessage('Checking message for scam warning signs.');

    try {
      const analysis = await analyzeMessage(text);
      setResult(analysis);
      setStatusMessage(
        `Analysis complete. Risk level: ${analysis.riskLevel}, score ${analysis.riskScore} out of 100.`
      );
    } catch (err) {
      setApiError(err.message || 'Unable to check this message right now.');
      setStatusMessage('Analysis failed. See error message.');
      textareaRef.current?.focus();
    } finally {
      setIsLoading(false);
    }
  }

  function handleReset() {
    setResult(null);
    setValidationError('');
    setApiError('');
    setStatusMessage('Ready to analyse another message.');
    requestAnimationFrame(() => {
      textareaRef.current?.focus();
    });
  }

  function handleJumpToQuickAction(event) {
    if (quickActionRef.current) {
      event.preventDefault();
      quickActionRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
      quickActionRef.current.focus();
    }
  }

  return (
    <div className="app-shell">
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>

      <Header onJumpToQuickAction={handleJumpToQuickAction} />

      <div className="sr-only" aria-live="polite" aria-atomic="true">
        {statusMessage}
      </div>

      <main id="main-content" className="container main-layout">
        <div className="primary-column">
          {result ? (
            <Suspense
              fallback={
                <div className="card loading-card" role="status">
                  Loading safety report…
                </div>
              }
            >
              <ResultsView result={result} onReset={handleReset} headingRef={resultsHeadingRef} />
            </Suspense>
          ) : (
            <ScamInputForm
              text={text}
              onTextChange={handleTextChange}
              onSelectSample={handleSelectSample}
              onSubmit={handleSubmit}
              onClear={handleClear}
              validationError={validationError}
              apiError={apiError}
              isLoading={isLoading}
              textareaRef={textareaRef}
            />
          )}
        </div>

        <div className="secondary-column">
          <QuickActionPanel panelRef={quickActionRef} />
        </div>
      </main>

      <Footer />
    </div>
  );
}
