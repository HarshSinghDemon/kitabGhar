import ApiError from '../utils/ApiError.js';

/**
 * Role-based access control middleware.
 * Accepts one or more allowed role slugs (e.g., 'admin', 'librarian', 'author').
 */
export function authorizeRoles(...allowedRoles) {
  return (req, _res, next) => {
    if (!req.user) {
      return next(ApiError.unauthorized('Authentication required'));
    }

    const userRole = req.user.role;
    if (!userRole || !allowedRoles.includes(userRole)) {
      return next(ApiError.forbidden('Access Denied'));
    }

    return next();
  };
}

/**
 * Permission-based access control middleware.
 * Accepts one or more required permission keys (e.g., 'library.issue', 'ebook.upload').
 */
export function authorizePermissions(...requiredPermissions) {
  return (req, _res, next) => {
    if (!req.user) {
      return next(ApiError.unauthorized('Authentication required'));
    }

    const permissions = Array.isArray(req.user.permissions) ? req.user.permissions : [];
    const hasAll = requiredPermissions.every((perm) => permissions.includes(perm));
    if (!hasAll) {
      return next(ApiError.forbidden('Access Denied'));
    }

    return next();
  };
}

export default authorizeRoles;
