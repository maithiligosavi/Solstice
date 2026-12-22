import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { findSafeUserById } from '../models/userModel.js';

function extractToken(req) {
  const cookieToken = req.cookies?.[env.jwt.cookieName];
  if (cookieToken) {
    return cookieToken;
  }

  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    return authHeader.slice(7).trim();
  }

  return null;
}

/**
 * Requires a valid JWT access token and an active account.
 * Rejects unauthenticated requests with 401 and deactivated accounts with 403.
 */
export async function requireAuth(req, res, next) {
  try {
    const token = extractToken(req);
    if (!token) {
      return res.status(401).json({
        success: false,
        message: 'Authentication required. Please log in.',
      });
    }

    const decoded = jwt.verify(token, env.jwt.secret);
    const user = await findSafeUserById(decoded.sub);

    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Your session is no longer valid. Please log in again.',
      });
    }

    if (!user.is_active) {
      res.clearCookie(env.jwt.cookieName, {
        httpOnly: true,
        secure: env.isProduction,
        sameSite: env.isProduction ? 'strict' : 'lax',
        path: '/',
      });
      return res.status(403).json({
        success: false,
        message:
          'Your account has been deactivated. Please contact an administrator.',
      });
    }

    req.user = user;
    return next();
  } catch (err) {
    if (err.name === 'TokenExpiredError' || err.name === 'JsonWebTokenError') {
      return res.status(401).json({
        success: false,
        message: 'Invalid or expired session. Please log in again.',
      });
    }
    return next(err);
  }
}

/**
 * Attaches req.user if a valid JWT is present for an active user, otherwise sets req.user = null.
 * Used for endpoints that support both authenticated users and guests.
 */
export async function optionalAuth(req, _res, next) {
  try {
    const token = extractToken(req);
    if (!token) {
      req.user = null;
      return next();
    }

    const decoded = jwt.verify(token, env.jwt.secret);
    const user = await findSafeUserById(decoded.sub);
    req.user = user && user.is_active ? user : null;
    return next();
  } catch {
    req.user = null;
    return next();
  }
}

/**
 * Factory middleware that enforces role-based access control.
 * Must be used after requireAuth. Rejects unauthorized roles with 403.
 */
export function requireRole(...allowedRoles) {
  return (req, res, next) => {
    if (!req.user || !allowedRoles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: 'Access denied. You do not have permission to perform this action.',
      });
    }
    return next();
  };
}

/**
 * Requires the authenticated user to have the 'admin' role.
 * Must be used after requireAuth. Rejects non-admins with 403.
 */
export const requireAdmin = requireRole('admin');
