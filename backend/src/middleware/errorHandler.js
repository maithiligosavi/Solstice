import { env } from '../config/env.js';

/**
 * Global error handler that prevents leaking stack traces or DB internals.
 */
export function errorHandler(err, _req, res, _next) {
  if (!env.isProduction) {
    console.error('[error]', err);
  } else {
    console.error('[error]', err.message);
  }

  // Handle MySQL duplicate key error safely
  if (err?.code === 'ER_DUP_ENTRY') {
    return res.status(409).json({
      success: false,
      message: 'A record with this value already exists.',
    });
  }

  const statusCode = err?.statusCode && err.statusCode >= 400 ? err.statusCode : 500;
  const message =
    statusCode < 500
      ? err.message
      : 'An unexpected server error occurred. Please try again later.';

  return res.status(statusCode).json({
    success: false,
    message,
  });
}
