import env from '../config/env.js';
import ApiError from '../utils/ApiError.js';

export function notFoundHandler(req, _res, next) {
  next(ApiError.notFound(`Route not found: ${req.method} ${req.originalUrl}`));
}

export function errorHandler(err, _req, res, _next) {
  let statusCode = err.statusCode || 500;
  let message = err.message || 'Internal server error';
  let details = err.details || null;

  if (err.name === 'SequelizeValidationError') {
    statusCode = 400;
    message = 'Database validation error';
    details = err.errors?.map((e) => ({ field: e.path, message: e.message })) || null;
  } else if (err.name === 'SequelizeUniqueConstraintError') {
    statusCode = 409;
    message = 'Duplicate entry violates unique constraint';
    details = err.errors?.map((e) => ({ field: e.path, message: e.message })) || null;
  } else if (err.name === 'SequelizeForeignKeyConstraintError') {
    statusCode = 400;
    message = 'Invalid reference to related resource';
  } else if (err.name === 'JsonWebTokenError' || err.name === 'TokenExpiredError') {
    statusCode = 401;
    message = 'Invalid or expired authentication token';
  } else if (err.name === 'MulterError') {
    statusCode = 400;
    message = err.code === 'LIMIT_FILE_SIZE' ? 'Uploaded file exceeds maximum allowed size' : err.message;
  }

  if (!env.isProduction && statusCode >= 500) {
    console.error('[ErrorHandler]', err);
  }

  const payload = {
    success: false,
    error: {
      code: statusCode,
      message,
      ...(details ? { details } : {}),
      ...(!env.isProduction && err.stack ? { stack: err.stack } : {}),
    },
  };

  res.status(statusCode).json(payload);
}
