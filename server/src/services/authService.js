import bcrypt from 'bcryptjs';
import { User } from '../models/User.js';
import { encrypt } from '../utils/encryption.js';

export const authService = {
  /**
   * Register a new user with password
   */
  async registerUser({ name, email, password }) {
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      const error = new Error('An account with this email already exists.');
      error.statusCode = 409;
      throw error;
    }

    const salt = await bcrypt.genSalt(12);
    const passwordHash = await bcrypt.hash(password, salt);

    const user = await User.create({
      name,
      email,
      passwordHash,
    });

    return user;
  },

  /**
   * Login user with email & password
   */
  async loginUser({ email, password }) {
    const user = await User.findOne({ email }).select('+passwordHash');
    if (!user) {
      const error = new Error('Invalid email or password.');
      error.statusCode = 401;
      throw error;
    }

    if (!user.passwordHash) {
      const error = new Error('Please log in with GitHub for this account.');
      error.statusCode = 400;
      throw error;
    }

    const isMatch = await bcrypt.compare(password, user.passwordHash);
    if (!isMatch) {
      const error = new Error('Invalid email or password.');
      error.statusCode = 401;
      throw error;
    }

    return user;
  },

  /**
   * Get user profile by ID
   */
  async getUserProfile(userId) {
    const user = await User.findById(userId);
    if (!user) {
      const error = new Error('User not found.');
      error.statusCode = 404;
      throw error;
    }
    return user;
  },

  /**
   * Link or update GitHub profile and encrypted token
   */
  async linkGitHubProfile(userId, { githubId, githubUsername, avatar, accessToken }) {
    const encryptedGitHubToken = accessToken ? encrypt(accessToken) : undefined;

    const user = await User.findByIdAndUpdate(
      userId,
      {
        githubId,
        githubUsername,
        avatar: avatar || undefined,
        ...(encryptedGitHubToken && { encryptedGitHubToken }),
      },
      { new: true }
    );

    return user;
  },
};
