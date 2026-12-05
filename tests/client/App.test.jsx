// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import axe from 'axe-core';
import { afterEach, describe, expect, it, vi } from 'vitest';
import App from '../../client/src/App.jsx';

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

describe('PauseCheck UI user journey, security, and accessibility', () => {
  it('renders landing view with headline, privacy notice, and quick-action panel', async () => {
    const { container } = render(<App />);

    expect(
      screen.getByRole('heading', { level: 1, name: /think it’s urgent\? pause before you act\./i })
    ).toBeInTheDocument();
    expect(screen.getByText(/privacy notice:/i)).toBeInTheDocument();
    expect(screen.getByText(/free api tier/i)).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { level: 2, name: /if you are on a suspicious call right now/i })
    ).toBeInTheDocument();

    const axeResults = await axe.run(container, {
      rules: { 'color-contrast': { enabled: false } },
    });
    expect(axeResults.violations).toEqual([]);
  });

  it('shows validation error when submitting empty or whitespace-only text', async () => {
    render(<App />);
    const textarea = screen.getByLabelText(/message text or description of the call/i);
    fireEvent.change(textarea, { target: { value: '    ' } });
    fireEvent.click(screen.getByRole('button', { name: /analyse for scams/i }));

    expect(await screen.findByRole('alert')).toHaveTextContent(
      /please paste a message or describe what the caller said/i
    );
  });

  it('completes full analysis flow from sample selection to results, copy, and reset', async () => {
    const mockResult = {
      riskLevel: 'CRITICAL',
      riskScore: 92,
      shortSummary: 'High danger of a manipulative scam.',
      confidence: 'HIGH',
      analysisSource: 'Smart Rules',
      detectedSignals: [
        {
          id: 'authority_impersonation',
          label: 'Authority Impersonation',
          category: 'authority',
          severity: 'HIGH',
          explanation: 'Pretends to be police or CBI.',
          evidence: 'CBI officer <script>alert(1)</script>',
        },
      ],
      recommendedActions: [
        {
          step: 1,
          title: 'Hang up immediately',
          description: 'Real officers never conduct digital arrests.',
          priority: 'IMMEDIATE',
        },
      ],
      disclaimer: 'Automated guidance only.',
    };

    const fetchSpy = vi.spyOn(globalThis, 'fetch').mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => mockResult,
    });

    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, 'clipboard', {
      value: { writeText },
      configurable: true,
    });

    const { container } = render(<App />);

    fireEvent.click(screen.getByRole('button', { name: /digital arrest/i }));
    fireEvent.click(screen.getByRole('button', { name: /analyse for scams/i }));

    expect(await screen.findByText(/critical risk/i)).toBeInTheDocument();
    expect(screen.getByText('92')).toBeInTheDocument();
    expect(screen.getByText(/analysis source: smart rules/i)).toBeInTheDocument();
    expect(screen.getByText(/CBI officer <script>alert\(1\)<\/script>/i)).toBeInTheDocument();
    expect(container.querySelector('script')).toBeNull();
    expect(fetchSpy).toHaveBeenCalledTimes(1);

    fireEvent.click(screen.getByRole('button', { name: /copy recommendations/i }));
    await waitFor(() => expect(writeText).toHaveBeenCalledTimes(1));
    expect(await screen.findByText(/copied!/i)).toBeInTheDocument();

    const axeResults = await axe.run(container, {
      rules: { 'color-contrast': { enabled: false } },
    });
    expect(axeResults.violations).toEqual([]);

    fireEvent.click(screen.getByRole('button', { name: /analyse another message/i }));
    expect(
      await screen.findByLabelText(/message text or description of the call/i)
    ).toBeInTheDocument();
  });

  it('displays accessible error message when API fails', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue({
      ok: false,
      status: 500,
      json: async () => ({ error: { message: 'Server temporarily unavailable.' } }),
    });

    render(<App />);
    fireEvent.change(screen.getByLabelText(/message text or description of the call/i), {
      target: { value: 'Urgent bank KYC update' },
    });
    fireEvent.click(screen.getByRole('button', { name: /analyse for scams/i }));

    expect(await screen.findByRole('alert')).toHaveTextContent(/server temporarily unavailable/i);
  });
});
