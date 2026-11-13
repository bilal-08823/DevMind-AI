import { authService } from '../services/authService.js';
import { githubService } from '../services/githubService.js';
import { User } from '../models/User.js';
import {
  signToken,
  generateCsrfToken,
  getAuthCookieOptions,
  getCsrfCookieOptions,
  JWT_COOKIE_NAME,
  CSRF_COOKIE_NAME,
} from '../utils/jwt.js';
import { encrypt } from '../utils/encryption.js';
import { successResponse, errorResponse } from '../utils/response.js';
import { env } from '../config/env.js';

export const authController = {
  /**
   * Register new user
   */
  async register(req, res, next) {
    try {
      const { name, email, password } = req.body;
      const user = await authService.registerUser({ name, email, password });

      const token = signToken({ id: user._id, email: user.email });
      const csrfToken = generateCsrfToken();

      res.cookie(JWT_COOKIE_NAME, token, getAuthCookieOptions());
      res.cookie(CSRF_COOKIE_NAME, csrfToken, getCsrfCookieOptions());

      return successResponse(
        res,
        201,
        'Account created successfully',
        {
          user,
          csrfToken,
          token,
        }
      );
    } catch (error) {
      next(error);
    }
  },

  /**
   * Login user
   */
  async login(req, res, next) {
    try {
      const { email, password } = req.body;
      const user = await authService.loginUser({ email, password });

      const token = signToken({ id: user._id, email: user.email });
      const csrfToken = generateCsrfToken();

      res.cookie(JWT_COOKIE_NAME, token, getAuthCookieOptions());
      res.cookie(CSRF_COOKIE_NAME, csrfToken, getCsrfCookieOptions());

      return successResponse(
        res,
        200,
        'Logged in successfully',
        {
          user,
          csrfToken,
          token,
        }
      );
    } catch (error) {
      next(error);
    }
  },

  /**
   * Logout user
   */
  async logout(req, res) {
    res.clearCookie(JWT_COOKIE_NAME, { ...getAuthCookieOptions(), maxAge: 0 });
    res.clearCookie(CSRF_COOKIE_NAME, { ...getCsrfCookieOptions(), maxAge: 0 });
    return successResponse(res, 200, 'Logged out successfully');
  },

  /**
   * Get current authenticated user
   */
  async getMe(req, res, next) {
    try {
      const user = await authService.getUserProfile(req.user._id);
      const isGitHubConnected = Boolean(user.githubId);

      return successResponse(res, 200, 'User profile retrieved', {
        user,
        isGitHubConnected,
      });
    } catch (error) {
      next(error);
    }
  },

  /**
   * Redirect to GitHub OAuth consent screen
   */
  async getGitHubAuthUrl(req, res) {
    if (!env.GITHUB_CLIENT_ID) {
      return errorResponse(res, 503, 'GitHub OAuth is not configured on the server.');
    }

    const state = generateCsrfToken();
    const scopes = 'repo read:user user:email';
    const githubUrl = `https://github.com/login/oauth/authorize?client_id=${env.GITHUB_CLIENT_ID}&redirect_uri=${encodeURIComponent(
      env.GITHUB_CALLBACK_URL
    )}&scope=${encodeURIComponent(scopes)}&state=${state}`;

    return successResponse(res, 200, 'GitHub OAuth URL generated', { url: githubUrl });
  },

  /**
   * Handle GitHub OAuth callback
   */
  async handleGitHubCallback(req, res, next) {
    try {
      const { code } = req.query;

      if (!code) {
        return errorResponse(res, 400, 'Authorization code is missing from GitHub callback.');
      }

      // 1. Exchange authorization code for GitHub access token
      const { accessToken } = await githubService.exchangeCodeForToken(code);

      // 2. Fetch GitHub profile
      const ghUser = await githubService.getAuthenticatedUserProfile(accessToken);

      // 3. Encrypt the GitHub access token with AES-256-GCM
      const encryptedGitHubToken = encrypt(accessToken);

      // 4. Link or create user in MongoDB
      let user = await User.findOne({ githubId: ghUser.id });

      if (user) {
        // Update credentials & avatar
        user.encryptedGitHubToken = encryptedGitHubToken;
        user.githubUsername = ghUser.login;
        if (ghUser.avatarUrl) user.avatar = ghUser.avatarUrl;
        await user.save();
      } else {
        // Check if an account already exists with the same email
        user = await User.findOne({ email: ghUser.email.toLowerCase() });

        if (user) {
          // Link GitHub to existing account
          user.githubId = ghUser.id;
          user.githubUsername = ghUser.login;
          user.encryptedGitHubToken = encryptedGitHubToken;
          if (!user.avatar && ghUser.avatarUrl) user.avatar = ghUser.avatarUrl;
          await user.save();
        } else {
          // Create new user account via GitHub OAuth
          user = await User.create({
            name: ghUser.name || ghUser.login,
            email: ghUser.email.toLowerCase(),
            githubId: ghUser.id,
            githubUsername: ghUser.login,
            encryptedGitHubToken,
            avatar: ghUser.avatarUrl || '',
          });
        }
      }

      // 5. Generate application JWT and CSRF tokens
      const token = signToken({ id: user._id, email: user.email });
      const csrfToken = generateCsrfToken();

      res.cookie(JWT_COOKIE_NAME, token, getAuthCookieOptions());
      res.cookie(CSRF_COOKIE_NAME, csrfToken, getCsrfCookieOptions());

      // If browser navigation, redirect to frontend dashboard
      if (req.accepts('html')) {
        return res.redirect(`${env.FRONTEND_URL}/dashboard`);
      }

      return successResponse(res, 200, 'GitHub authentication successful', {
        user,
        token,
        csrfToken,
      });
    } catch (error) {
      if (req.accepts('html')) {
        return res.redirect(`${env.FRONTEND_URL}/login?error=${encodeURIComponent(error.message)}`);
      }
      next(error);
    }
  },
};
