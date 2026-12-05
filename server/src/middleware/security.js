import cors from 'cors';
import rateLimit from 'express-rate-limit';
import helmet from 'helmet';

export function createSecurityMiddleware(_config) {
  return helmet({
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        scriptSrc: ["'self'"],
        styleSrc: ["'self'"],
        imgSrc: ["'self'", 'data:'],
        connectSrc: ["'self'"],
        fontSrc: ["'self'"],
        objectSrc: ["'none'"],
        frameAncestors: ["'none'"],
        baseUri: ["'self'"],
        formAction: ["'self'"],
        upgradeInsecureRequests: null,
      },
    },
    crossOriginEmbedderPolicy: false,
    referrerPolicy: { policy: 'no-referrer' },
  });
}

export function createCorsMiddleware(config) {
  const allowed = new Set(config.corsOrigins);

  return cors((req, callback) => {
    const origin = req.headers.origin;
    if (!origin) {
      callback(null, { origin: false });
      return;
    }

    const host = req.get('host');
    const sameOrigin = host ? `${req.protocol}://${host}` : '';
    if (origin === sameOrigin || allowed.has(origin)) {
      callback(null, {
        origin: true,
        methods: ['GET', 'POST'],
        allowedHeaders: ['Content-Type'],
        maxAge: 600,
      });
      return;
    }

    callback(new Error('CORS_NOT_ALLOWED'));
  });
}

export function createAnalyzeRateLimiter(config) {
  return rateLimit({
    windowMs: config.rateLimitWindowMs,
    max: config.rateLimitMax,
    standardHeaders: true,
    legacyHeaders: false,
    message: {
      error: {
        code: 'RATE_LIMIT_EXCEEDED',
        message: 'Too many analysis requests. Please wait a minute and try again.',
      },
    },
  });
}
