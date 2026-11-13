import mongoose from 'mongoose';

const codeChunkSchema = new mongoose.Schema(
  {
    repositoryId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Repository',
      required: true,
      index: true,
    },
    fileId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'RepositoryFile',
      required: true,
      index: true,
    },
    filePath: {
      type: String,
      required: true,
      index: true,
    },
    language: {
      type: String,
      default: 'plaintext',
    },
    content: {
      type: String,
      required: true,
    },
    startLine: {
      type: Number,
      required: true,
    },
    endLine: {
      type: Number,
      required: true,
    },
    embedding: {
      type: [Number],
      default: [],
    },
    chunkHash: {
      type: String,
      required: true,
      index: true,
    },
  },
  {
    timestamps: true,
  }
);

codeChunkSchema.index({ repositoryId: 1, chunkHash: 1 });

export const CodeChunk = mongoose.model('CodeChunk', codeChunkSchema);
