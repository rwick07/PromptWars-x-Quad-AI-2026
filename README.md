# PauseCheck — Stop. Verify. Then act.

**Live Application:** [https://promptwars-x-quad-ai-2026.onrender.com/](https://promptwars-x-quad-ai-2026.onrender.com/)

PauseCheck is an AI-powered scam urgency and impersonation intervention assistant built to help elderly users, first-time smartphone users, students, job seekers, and non-technical people spot manipulative **HOOK-stage** scam tactics before sending money or sharing sensitive codes.

## Problem & Target Users

Modern scams rely on sudden psychological pressure rather than technical exploits—fake "digital arrest" video calls by supposed CBI or police officers, urgent bank KYC freeze threats, courier/customs seizure claims, and family emergencies from an unfamiliar number. Frightened or rushed victims are told not to hang up and not to tell anyone.

PauseCheck is intentionally calm, uncluttered, and written in plain English so someone under stress can pause, check the message or call description, and follow clear safety steps immediately.

## Key Features

- **Calm Intervention Landing Screen**: PauseCheck shield identity, plain-English headline (_"Think it's urgent? Pause before you act."_), 5,000-character message/call description input, one-click realistic sample scenarios (Digital Arrest/CBI, Bank KYC SMS, Courier/Customs, Family "New Number", and a Legitimate Bank OTP example), and an explicit privacy notice.
- **Live-Call Quick-Action Panel**: Immediately visible guidance for users currently on a suspicious call—refuse transfers, never share OTPs/PINs/passwords/Aadhaar, hang up on secrecy/urgency, verify via official numbers, ask a trusted person, and contact their bank or report financial cyber fraud via `cybercrime.gov.in` or national helpline `1930`.
- **Structured Safety Report**: Displays risk level (`LOW`, `MEDIUM`, `HIGH`, `CRITICAL`), numerical score (`0–100`), plain-English summary, confidence level, honest analysis source badge (`AI` or `Smart Rules`), ordered recommended actions with **Copy recommendations**, detected manipulation signals with explanations and matched snippets, and an explicit automated-analysis disclaimer.
- **Zero Persistence & Zero Login**: No database, no authentication, no message logging, and no user tracking.

## Architecture & Technology

- **Frontend**: React 19 + Vite (JavaScript), responsive mobile-first CSS, lazy-loaded `ResultsView` chunk, zero external font/icon dependencies.
- **Backend**: Node.js + Express (`server/src/app.js` composition root, configured with `app.set('trust proxy', 1)` for Render's single reverse-proxy hop), serving `/api/health`, `/api/analyze`, and the built Vite bundle (`client/dist`) as a single deployable web application.
- **Directory Structure**:
  - `server/src/config/env.js` — environment configuration loader (server-side secrets only).
  - `server/src/validation/analyzeSchema.js` — request payload and analysis output schema validators.
  - `server/src/engine/signals.js` — weighted HOOK-stage signal rules, synergy rules, and legitimate-context dampeners.
  - `server/src/engine/recommendations.js` — ordered category-aware safety steps and helpline 1930 guidance.
  - `server/src/engine/deterministicAnalyzer.js` — offline deterministic analysis engine (`Smart Rules`).
  - `server/src/providers/geminiProvider.js` — optional server-side Gemini REST provider with prompt-injection delimiting and timeout/quota handling.
  - `server/src/services/analysisService.js` — orchestrates AI + schema validation + automatic Smart Rules fallback.
  - `server/src/middleware/` — Helmet CSP/security headers, strict CORS, rate limiting, and centralized error handling.
  - `client/src/` — accessible React UI components (`Header`, `ScamInputForm`, `QuickActionPanel`, lazy `ResultsView`, `Footer`).

## Analysis Methodology & AI / Fallback Design

1. **Deterministic Engine (`Smart Rules`, mandatory & offline-capable)**:
   - Evaluates 9 HOOK-stage manipulation categories: authority impersonation, AI/video identity pressure, artificial urgency/deadlines, threats/intimidation, secrecy/isolation, financial pressure/verification transfers, OTP/PIN/KYC/Aadhaar credential requests, suspicious links/remote-access apps (e.g., AnyDesk, `.apk`, shortened URLs), and family impersonation.
   - Combines weighted indicators with contextual **synergy bonuses** (e.g., Authority + Secrecy, Authority + Threats, Family Impersonation + Financial Pressure) rather than isolated keywords.
   - Applies **legitimate-context dampeners** and exclusion rules (e.g., genuine bank OTP messages saying _"NEVER share this OTP with anyone, including bank officials"_) to reduce false positives.
   - Maps scores to four risk bands: `LOW` (`0–24`), `MEDIUM` (`25–49`), `HIGH` (`50–74`), and `CRITICAL` (`75–100`).
2. **Optional Server-Side Gemini Integration (`AI`)**:
   - Reads `GEMINI_API_KEY` only from backend environment variables (`x-goog-api-key` header, never exposed to browser code or URLs), defaulting to `gemini-3.5-flash-lite`.
   - Wraps untrusted user text in `<UNTRUSTED_MESSAGE>` delimiters with delimiter sanitization and explicit system instructions against prompt injection.
   - Requests strict structured JSON (`responseSchema`), enforces an `8000 ms` default timeout (`GEMINI_TIMEOUT_MS`, kept below the frontend's `12000 ms` request timeout), and validates every AI response with `validateAnalysisResult`.
   - Automatically falls back to `Smart Rules` on missing key, timeout, HTTP errors (`400`, `403`, `404`, `429`, `503`), network failure, or invalid schema—logging only safe HTTP status/error codes and sanitized messages without exposing keys or submitted user text, while preserving the exact same API contract and honest source labeling.

## Privacy & Data Handling

- PauseCheck does not persist, store, or log user-submitted messages.
- When Gemini AI is enabled via `GEMINI_API_KEY`, submitted text is sent server-side to Google's Gemini API for analysis. Under Google's free API tier, submitted content may be used by Google to improve its products.
- Users should never enter real OTPs, PINs, passwords, complete card or account numbers, or other sensitive personal details.

## Mapping to Evaluation Criteria

| Criterion             | Implementation Highlights                                                                                                                                                                                                                                                                                                                                                                          |
| --------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Code Quality**      | Modular separation across routes, validation, services, engine, and UI; ESLint enforces cyclomatic complexity `<= 12` and nesting depth `<= 4`; Prettier formatting across all workspaces.                                                                                                                                                                                                         |
| **Security**          | Helmet with strict CSP (`default-src 'self'`, `script-src 'self'`, `style-src 'self'`, `frame-ancestors 'none'`), `16kb` JSON limit, `/api/analyze` rate limiting, strict input/output schema validation, CORS restriction, prompt-injection delimiting, zero message logging/persistence, plain-text React JSX rendering (no `dangerouslySetInnerHTML`), `npm audit` clean (`0 vulnerabilities`). |
| **Efficiency**        | Zero bloated runtime libraries; native `fetch` on backend; inline SVG icons; lazy-loaded `ResultsView` chunk (`4.45 kB` / `1.63 kB` gzip); total client JS entry `240.97 kB` (`75.53 kB` gzip) and CSS `12.40 kB` (`3.01 kB` gzip); duplicate request guard; request timeouts.                                                                                                                     |
| **Testing**           | 44 automated tests across 4 Vitest suites (`deterministicAnalyzer`, `validation`, `apiAndAiFallback`, and `App` UI/accessibility) covering individual signals, synergies, legitimate alerts, input bounds, malformed JSON, CORS, rate limits, AI success, HTTP `400`/`403`/`404`/`429`/`503` diagnostics, timeout/schema fallback, XSS-safe rendering, and `axe-core` scans.                       |
| **Accessibility**     | Semantic landmarks (`header`, `main`, `aside`, `footer`), skip-to-content link, visible `:focus-visible` outlines, accessible labels & `role="alert"` validation, `aria-live="polite"` status updates, risk communicated via text + icons + colour, `prefers-reduced-motion` support, mobile-first layout, and `axe-core` verification.                                                            |
| **Problem Alignment** | Built specifically for HOOK-stage scams with Indian & global scenarios (digital arrest/CBI, bank KYC, courier/customs, family new-number, legitimate bank OTP), immediate non-panic guidance, `cybercrime.gov.in` & helpline `1930` details, and honest automated-analysis disclaimers.                                                                                                            |

## Verification & Observed Results

- **Linting (`npm run lint`)**: Passed with 0 errors and 0 warnings (`eslint .`).
- **Formatting (`npm run format:check`)**: Passed (`prettier --check .`).
- **Tests (`npm test`)**: 4 test files passed, **44 / 44 tests passed** (`validation.test.js`: 7, `deterministicAnalyzer.test.js`: 18, `apiAndAiFallback.test.js`: 15, `App.test.jsx`: 4).
- **Production Build (`npm run build`)**: Built in `658ms` (`dist/index.html` `0.70 kB`, `dist/assets/index-*.css` `12.40 kB`, `dist/assets/ResultsView-*.js` `4.45 kB`, `dist/assets/index-*.js` `240.97 kB`).
- **Security Audit (`npm audit`)**: `0 vulnerabilities` across 465 audited packages (verified prior to the final logging/docs updates; no runtime dependencies were added afterward).

## Local Setup & Commands

### Prerequisites

- Node.js 20+ (verified on Node v24.19.0) and npm.

### Install & Run

```bash
npm install
cp .env.example .env   # Optional: set GEMINI_API_KEY in .env for server-side Gemini AI
```

**Development mode (Vite frontend + Express backend):**

```bash
npm run dev
```

**Single-app production mode:**

```bash
npm run build
npm start
```

**Quality checks:**

```bash
npm run lint
npm run format:check
npm run test:coverage
npm audit
```

### Environment Variables (`.env.example`)

- `PORT` (default `3001`; Render sets this automatically in production)
- `NODE_ENV` (`development` or `production`)
- `CORS_ORIGIN` (comma-separated allowed origins, default `http://localhost:5173`; set to your deployment URL such as `https://promptwars-x-quad-ai-2026.onrender.com` if needed)
- `RATE_LIMIT_WINDOW_MS` (default `60000`)
- `RATE_LIMIT_MAX` (default `30`)
- `GEMINI_API_KEY` (optional, server-side only; omitted uses `Smart Rules`)
- `GEMINI_MODEL` (default `gemini-3.5-flash-lite`)
- `GEMINI_TIMEOUT_MS` (default `8000`, kept below the frontend's `12000 ms` request timeout)

## Render Deployment

PauseCheck deploys as a single Node.js Web Service on Render (Express serves both `/api/*` and the built `client/dist` frontend):

- **Build Command**: `npm install && npm run build`
- **Start Command**: `npm start`
- **Environment Variables**:
  - `NODE_ENV=production`
  - `CORS_ORIGIN=https://promptwars-x-quad-ai-2026.onrender.com`
  - Optional AI mode: `GEMINI_API_KEY` (your server-side key), `GEMINI_MODEL=gemini-3.5-flash-lite`, `GEMINI_TIMEOUT_MS=8000`
- **Reverse Proxy**: Express sets `app.set('trust proxy', 1)` so `express-rate-limit` accurately handles Render's `X-Forwarded-For` header.

Live deployment: [https://promptwars-x-quad-ai-2026.onrender.com/](https://promptwars-x-quad-ai-2026.onrender.com/)

## Known Limitations

- Automated analysis (both Smart Rules and optional Gemini AI) cannot prove whether a message or caller is genuine or fraudulent; users must always verify independently.
- PauseCheck checks pasted text or user-typed call descriptions—it does not intercept live phone calls, inspect audio streams, or perform deepfake voice/video authentication.
- PauseCheck does not file complaints with banks or law enforcement; users must contact their bank directly and report financial cyber fraud via `cybercrime.gov.in` or helpline `1930`.
- `axe-core` automated checks run in jsdom with `color-contrast` disabled due to jsdom canvas limitations; contrast was designed into the CSS palette and verified visually in the browser.
