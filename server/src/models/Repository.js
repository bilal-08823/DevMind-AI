import mongoose from 'mongoose';

const repositorySchema = new mongoose.Schema(
  {
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    githubRepoId: {
      type: Number,
      required: true,
      index: true,
    },
    name: {
      type: String,
      required: true,
      trim: true,
    },
    fullName: {
      type: String,
      required: true,
      trim: true,
    },
    repoUrl: {
      type: String,
      required: true,
    },
    description: {
      type: String,
      default: '',
    },
    defaultBranch: {
      type: String,
      default: 'main',
    },
    primaryLanguage: {
      type: String,
      default: 'Unknown',
    },
    status: {
      type: String,
      enum: ['pending', 'indexing', 'indexed', 'failed'],
      default: 'pending',
      index: true,
    },
    indexingProgress: {
      type: Number,
      default: 0,
      min: 0,
      max: 100,
    },
    indexingError: {
      type: String,
      default: null,
    },
    totalFiles: {
      type: Number,
      default: 0,
    },
    totalChunks: {
      type: Number,
      default: 0,
    },
    lastIndexedAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
    toJSON: {
      transform: (doc, ret) => {
        ret.id = ret._id;
        delete ret.__v;
        return ret;
      },
    },
  }
);

// Compound index to guarantee one owner has unique githubRepoId
repositorySchema.index({ owner: 1, githubRepoId: 1 }, { unique: true });

export const Repository = mongoose.model('Repository', repositorySchema);
