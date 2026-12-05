import { Router } from 'express';
import { validateAnalyzeRequest } from '../validation/analyzeSchema.js';

export function createAnalyzeRouter({ analysisService, analyzeLimiter }) {
  const router = Router();

  router.post('/analyze', analyzeLimiter, async (req, res, next) => {
    try {
      const validation = validateAnalyzeRequest(req.body);
      if (!validation.ok) {
        res.status(400).json({ error: validation.error });
        return;
      }

      const result = await analysisService.analyze(validation.text);
      res.status(200).json(result);
    } catch (err) {
      next(err);
    }
  });

  return router;
}
