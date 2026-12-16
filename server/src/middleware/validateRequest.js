import ApiError from '../utils/ApiError.js';

/**
 * Validates req.body, req.query, and/or req.params using Joi schemas.
 * @param {{ body?: object, query?: object, params?: object }} schemas
 */
export function validateRequest(schemas = {}) {
  return (req, _res, next) => {
    const errors = [];
    const targets = ['params', 'query', 'body'];

    for (const target of targets) {
      const schema = schemas[target];
      if (!schema) continue;

      const { error, value } = schema.validate(req[target], {
        abortEarly: false,
        stripUnknown: true,
        convert: true,
      });

      if (error) {
        for (const detail of error.details) {
          errors.push({
            location: target,
            field: detail.path.join('.'),
            message: detail.message.replace(/"/g, ''),
          });
        }
      } else {
        req[target] = value;
      }
    }

    if (errors.length > 0) {
      return next(ApiError.badRequest('Validation failed', errors));
    }

    return next();
  };
}

export default validateRequest;
