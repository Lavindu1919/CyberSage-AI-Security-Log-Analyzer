
import mongoose from 'mongoose';

const analysisResultSchema = new mongoose.Schema(
  {
    logId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Log',
      required: true
    },
    source: String,
    hostname: String,
    level: String,
    eventType: String,
    message: String,
    sourceIp: String,

    riskScore: {
      type: Number,
      min: 0,
      max: 100,
      required: true
    },

    riskLevel: {
      type: String,
      enum: ['low', 'medium', 'high', 'critical'],
      required: true
    },

    isAnomaly: {
      type: Boolean,
      default: false
    },

    reasons: {
      type: [String],
      default: []
    },

    anomalyDecisionValue: Number
  },
  { _id: false }
);

const analysisSchema = new mongoose.Schema(
  {
    totalLogs: {
      type: Number,
      required: true
    },

    suspiciousLogs: {
      type: Number,
      required: true
    },

    results: {
      type: [analysisResultSchema],
      default: []
    },

    modelName: {
      type: String,
      default: 'IsolationForest + RuleBasedDetection'
    },

    status: {
      type: String,
      enum: ['completed'],
      default: 'completed'
    }
  },
  {
    timestamps: true,
    versionKey: false
  }
);

analysisSchema.index({ createdAt: -1 });

const Analysis = mongoose.model('Analysis', analysisSchema);

export default Analysis;
