import jwt from 'jsonwebtoken';
import env from '../config/env.js';
import ApiError from '../utils/ApiError.js';

function extractToken(req) {
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    const bearer = authHeader.slice(7).trim();
    if (bearer) return bearer;
  }
  if (req.cookies?.accessToken) {
    return req.cookies.accessToken;
  }
  return null;
}

/**
 * Verifies access token from HTTP-only cookie or Bearer header and attaches req.user.
 */
export function authenticate(req, _res, next) {
  const token = extractToken(req);
  if (!token) {
    return next(ApiError.unauthorized('Authentication required'));
  }

  if (!env.jwt.accessSecret) {
    return next(ApiError.internal('JWT access secret is not configured'));
  }

  try {
    const decoded = jwt.verify(token, env.jwt.accessSecret);
    req.user = decoded;
    return next();
  } catch {
    return next(ApiError.unauthorized('Invalid or expired authentication token'));
  }
}

/**
 * Attaches req.user when a valid token is present; proceeds as Guest otherwise.
 */
export function optionalAuthenticate(req, _res, next) {
  const token = extractToken(req);
  if (!token || !env.jwt.accessSecret) {
    req.user = null;
    return next();
  }

  try {
    req.user = jwt.verify(token, env.jwt.accessSecret);
  } catch {
    req.user = null;
  }
  return next();
}

export default authenticate;
