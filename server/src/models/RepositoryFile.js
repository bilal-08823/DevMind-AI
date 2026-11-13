import mongoose from 'mongoose';

const repositoryFileSchema = new mongoose.Schema(
  {
    repositoryId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Repository',
      required: true,
      index: true,
    },
    path: {
      type: String,
      required: true,
      trim: true,
    },
    language: {
      type: String,
      default: 'plaintext',
    },
    sha: {
      type: String,
      required: true,
    },
    contentHash: {
      type: String,
      required: true,
    },
    size: {
      type: Number,
      default: 0,
    },
    lineCount: {
      type: Number,
      default: 0,
    },
  },
  {
    timestamps: true,
  }
);

repositoryFileSchema.index({ repositoryId: 1, path: 1 }, { unique: true });

export const RepositoryFile = mongoose.model('RepositoryFile', repositoryFileSchema);
