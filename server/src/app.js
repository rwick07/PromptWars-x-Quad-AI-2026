import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express from 'express';
import { loadConfig } from './config/env.js';
import { errorHandler } from './middleware/errorHandler.js';
import {
  createAnalyzeRateLimiter,
  createCorsMiddleware,
  createSecurityMiddleware,
} from './middleware/security.js';
import { createGeminiProvider } from './providers/geminiProvider.js';
import { createAnalyzeRouter } from './routes/analyzeRoutes.js';
import { createHealthRouter } from './routes/healthRoutes.js';
import { createAnalysisService } from './services/analysisService.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DEFAULT_CLIENT_DIST = path.resolve(__dirname, '../../client/dist');

/**
 * Composition root for the PauseCheck Express application.
 * Dependencies can be overridden in tests without binding a network socket.
 */
export function createApp({
  config = loadConfig(),
  aiProvider = null,
  analysisService = null,
  clientDistPath = DEFAULT_CLIENT_DIST,
} = {}) {
  const app = express();
  app.set('trust proxy', 1);
  app.disable('x-powered-by');

  const resolvedProvider =
    aiProvider ??
    createGeminiProvider({
      apiKey: config.geminiApiKey,
      model: config.geminiModel,
      timeoutMs: config.geminiTimeoutMs,
    });

  const resolvedService =
    analysisService ?? createAnalysisService({ aiProvider: resolvedProvider });

  const analyzeLimiter = createAnalyzeRateLimiter(config);

  app.use(createSecurityMiddleware(config));
  app.use('/api', createCorsMiddleware(config));
  app.use(express.json({ limit: '16kb' }));

  app.use('/api', createHealthRouter({ aiConfigured: resolvedProvider.isConfigured() }));
  app.use('/api', createAnalyzeRouter({ analysisService: resolvedService, analyzeLimiter }));

  app.use('/api', (_req, res) => {
    res.status(404).json({
      error: {
        code: 'NOT_FOUND',
        message: 'API endpoint not found.',
      },
    });
  });

  if (fs.existsSync(clientDistPath)) {
    app.use(express.static(clientDistPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(clientDistPath, 'index.html'));
    });
  }

  app.use(errorHandler);

  return app;
}
