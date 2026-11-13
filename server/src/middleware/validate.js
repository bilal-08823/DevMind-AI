import { errorResponse } from '../utils/response.js';

/**
 * Zod validation middleware factory
 * @param {import('zod').ZodSchema} schema
 */
export const validate = (schema) => async (req, res, next) => {
  try {
    const parsed = await schema.parseAsync({
      body: req.body,
      query: req.query,
      params: req.params,
    });
    // Replace with parsed/sanitized data
    if (parsed.body) req.body = parsed.body;
    if (parsed.query) req.query = parsed.query;
    if (parsed.params) req.params = parsed.params;
    next();
  } catch (error) {
    if (error.errors) {
      const formattedErrors = error.errors.map((err) => ({
        field: err.path.slice(1).join('.'),
        message: err.message,
      }));
      return errorResponse(res, 400, 'Validation failed', formattedErrors);
    }
    return errorResponse(res, 400, 'Invalid request data');
  }
};
