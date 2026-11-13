import mongoose from 'mongoose';

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Name is required'],
      trim: true,
      maxlength: [100, 'Name cannot exceed 100 characters'],
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, 'Please provide a valid email address'],
      index: true,
    },
    passwordHash: {
      type: String,
      select: false, // Do not return password by default in queries
    },
    githubId: {
      type: String,
      sparse: true,
      unique: true,
      index: true,
    },
    githubUsername: {
      type: String,
      trim: true,
    },
    encryptedGitHubToken: {
      type: String,
      select: false, // Never return to frontend or unprivileged query
    },
    avatar: {
      type: String,
      default: '',
    },
  },
  {
    timestamps: true,
    toJSON: {
      transform: (doc, ret) => {
        delete ret.passwordHash;
        delete ret.encryptedGitHubToken;
        delete ret.__v;
        ret.id = ret._id;
        return ret;
      },
    },
  }
);

export const User = mongoose.model('User', userSchema);
