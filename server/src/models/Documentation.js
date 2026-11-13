import mongoose from 'mongoose';

const documentationSchema = new mongoose.Schema(
  {
    repositoryId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Repository',
      required: true,
      index: true,
    },
    type: {
      type: String,
      enum: ['readme', 'api', 'architecture'],
      required: true,
    },
    content: {
      type: String,
      required: true,
    },
    generatedAt: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: true,
  }
);

documentationSchema.index({ repositoryId: 1, type: 1 });

export const Documentation = mongoose.model('Documentation', documentationSchema);
