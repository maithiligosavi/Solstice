import { validationResult } from 'express-validator';

/**
 * Collects express-validator errors and returns a consistent 400 JSON payload.
 */
export function validateRequest(req, res, next) {
  const result = validationResult(req);
  if (result.isEmpty()) {
    return next();
  }

  const fieldErrors = {};
  for (const err of result.array({ onlyFirstError: true })) {
    if (err.type === 'field' && !fieldErrors[err.path]) {
      fieldErrors[err.path] = err.msg;
    }
  }

  const firstError = result.array({ onlyFirstError: true })[0];

  return res.status(400).json({
    success: false,
    message: firstError?.msg || 'Validation failed. Please check your input.',
    errors: fieldErrors,
  });
}
