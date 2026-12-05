import { Router } from 'express';

export function createHealthRouter({ aiConfigured }) {
  const router = Router();

  router.get('/health', (_req, res) => {
    res.status(200).json({
      status: 'ok',
      service: 'pausecheck-api',
      aiEnabled: Boolean(aiConfigured),
    });
  });

  return router;
}
