import mongoose from 'mongoose';

const findingSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    description: { type: String, required: true },
    severity: {
      type: String,
      enum: ['critical', 'high', 'medium', 'low', 'info'],
      default: 'medium',
    },
    filePath: { type: String, required: true },
    startLine: { type: Number, default: 1 },
    endLine: { type: Number, default: 1 },
    whyItMatters: { type: String, default: '' },
    recommendedFix: { type: String, default: '' },
  },
  { _id: true }
);

const analysisSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    repositoryId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Repository',
      required: true,
      index: true,
    },
    type: {
      type: String,
      enum: ['quality', 'security'],
      required: true,
    },
    score: {
      type: Number,
      min: 0,
      max: 100,
      default: 100,
    },
    summary: {
      type: String,
      default: '',
    },
    findings: {
      type: [findingSchema],
      default: [],
    },
  },
  {
    timestamps: true,
  }
);

export const Analysis = mongoose.model('Analysis', analysisSchema);
