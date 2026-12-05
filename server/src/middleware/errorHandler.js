function mapKnownError(err) {
  if (err?.type === 'entity.parse.failed' || err instanceof SyntaxError) {
    return {
      status: 400,
      code: 'INVALID_JSON',
      message: 'Request body must be valid JSON.',
    };
  }
  if (err?.type === 'entity.too.large' || err?.status === 413) {
    return {
      status: 413,
      code: 'PAYLOAD_TOO_LARGE',
      message: 'Submitted request is too large.',
    };
  }
  if (err?.message === 'CORS_NOT_ALLOWED') {
    return {
      status: 403,
      code: 'CORS_FORBIDDEN',
      message: 'Origin is not allowed.',
    };
  }
  return null;
}

/**
 * Centralized Express error handler.
 * Never logs user-submitted message contents or leaks internal stack traces.
 */
export function errorHandler(err, _req, res, _next) {
  const mapped = mapKnownError(err);
  if (mapped) {
    res.status(mapped.status).json({
      error: { code: mapped.code, message: mapped.message },
    });
    return;
  }

  console.error(`[server] Unhandled error: ${err?.code || err?.message || 'Unknown error'}`);
  res.status(500).json({
    error: {
      code: 'INTERNAL_ERROR',
      message: 'Something went wrong while checking this message. Please try again.',
    },
  });
}
