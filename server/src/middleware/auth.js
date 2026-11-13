import { User } from '../models/User.js';
import { verifyToken, JWT_COOKIE_NAME, CSRF_COOKIE_NAME } from '../utils/jwt.js';
import { errorResponse } from '../utils/response.js';

/**
 * Middleware to require authentication via JWT cookie or Bearer token
 */
export const requireAuth = async (req, res, next) => {
  try {
    // 1. Extract token from HTTP-only cookie or Authorization header
    let token = req.cookies?.[JWT_COOKIE_NAME];
    const isCookieAuth = !!token;

    if (!token && req.headers.authorization?.startsWith('Bearer ')) {
      token = req.headers.authorization.split(' ')[1];
    }

    if (!token) {
      return errorResponse(res, 401, 'Authentication required. Please log in.');
    }

    // 2. CSRF verification for state-changing requests when using cookie authentication
    const stateChangingMethods = ['POST', 'PUT', 'PATCH', 'DELETE'];
    if (isCookieAuth && stateChangingMethods.includes(req.method)) {
      // Exclude public login/register/logout endpoints from strict CSRF token header check
      const isAuthExempt = req.originalUrl.includes('/api/auth/login') ||
                           req.originalUrl.includes('/api/auth/register') ||
                           req.originalUrl.includes('/api/auth/logout');

      if (!isAuthExempt) {
        const clientCsrfToken = req.headers['x-csrf-token'] || req.headers['x-xsrf-token'];
        const cookieCsrfToken = req.cookies?.[CSRF_COOKIE_NAME];

        if (!clientCsrfToken || !cookieCsrfToken || clientCsrfToken !== cookieCsrfToken) {
          return errorResponse(res, 403, 'Invalid or missing CSRF token.');
        }
      }
    }

    // 3. Verify token payload
    const decoded = verifyToken(token);
    if (!decoded || !decoded.id) {
      return errorResponse(res, 401, 'Invalid or expired session. Please log in again.');
    }

    // 4. Attach active user record
    const user = await User.findById(decoded.id);
    if (!user) {
      return errorResponse(res, 401, 'User account no longer exists.');
    }

    req.user = user;
    next();
  } catch (error) {
    return errorResponse(res, 500, 'Authentication error: ' + error.message);
  }
};

/**
 * Middleware factory to verify repository ownership
 */
export const requireRepoOwnership = (repoModel) => async (req, res, next) => {
  try {
    const repoId = req.params.id || req.params.repoId;
    if (!repoId) {
      return errorResponse(res, 400, 'Repository ID is required.');
    }

    const repo = await repoModel.findById(repoId);
    if (!repo) {
      return errorResponse(res, 404, 'Repository not found.');
    }

    if (repo.owner.toString() !== req.user._id.toString()) {
      return errorResponse(res, 403, 'Access denied. You do not own this repository.');
    }

    req.repository = repo;
    next();
  } catch (error) {
    return errorResponse(res, 500, 'Error verifying repository ownership.');
  }
};
