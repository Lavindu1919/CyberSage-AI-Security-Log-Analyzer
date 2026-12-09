
import mongoose from 'mongoose';
import Log from '../models/Log.js';
import Analysis from '../models/Analysis.js';

const MAX_ANALYSIS_LOGS = 100;

export const runAnalysis = async (req, res) => {
  try {
    const { logIds } = req.body ?? {};

    let logs;

    // Analyze selected logs if IDs are provided.
    if (logIds !== undefined) {
      if (
        !Array.isArray(logIds) ||
        logIds.length === 0 ||
        logIds.length > MAX_ANALYSIS_LOGS
      ) {
        return res.status(400).json({
          success: false,
          message: `Provide between 1 and ${MAX_ANALYSIS_LOGS} log IDs.`
        });
      }

      if (
        !logIds.every(
          id =>
            typeof id === 'string' &&
            mongoose.isValidObjectId(id)
        )
      ) {
        return res.status(400).json({
          success: false,
          message: 'One or more log IDs are invalid.'
        });
      }

      const uniqueIds = [...new Set(logIds)];

      logs = await Log.find({
        _id: { $in: uniqueIds }
      }).lean();

      if (logs.length !== uniqueIds.length) {
        return res.status(404).json({
          success: false,
          message: 'One or more selected logs were not found.'
        });
      }
    } else {
      // Otherwise, analyze the latest 100 logs.
      logs = await Log.find()
        .sort({ occurredAt: -1 })
        .limit(MAX_ANALYSIS_LOGS)
        .lean();
    }

    if (logs.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'No logs available for analysis.'
      });
    }

    // Convert MongoDB documents into the FastAPI request format.
    const mlPayload = {
      logs: logs.map(log => ({
        source: log.source,
        hostname: log.hostname || 'unknown',
        level: log.level,
        eventType: log.eventType || 'general',
        message: log.message,
        sourceIp: log.sourceIp || null,
        occurredAt: new Date(log.occurredAt).toISOString()
      }))
    };

    const mlServiceUrl = process.env.ML_SERVICE_URL;

    if (!mlServiceUrl) {
      throw new Error('ML_SERVICE_URL is not configured.');
    }

    // Call the Python ML service.
    const mlResponse = await fetch(
      `${mlServiceUrl}/analyze`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(mlPayload),
        signal: AbortSignal.timeout(30000)
      }
    );

    if (!mlResponse.ok) {
      const errorText = await mlResponse.text();
      console.error('ML service error:', errorText);

      return res.status(502).json({
        success: false,
        message: 'The ML service could not analyze the logs.'
      });
    }

    const mlData = await mlResponse.json();

    if (
      !mlData.success ||
      !Array.isArray(mlData.results) ||
      mlData.results.length !== logs.length
    ) {
      return res.status(502).json({
        success: false,
        message: 'The ML service returned an invalid response.'
      });
    }

    // Match each ML result with its original MongoDB log.
    const savedResults = mlData.results.map((result, index) => ({
      logId: logs[index]._id,
      source: result.source,
      hostname: result.hostname,
      level: result.level,
      eventType: result.eventType,
      message: result.message,
      sourceIp: result.sourceIp,
      riskScore: result.riskScore,
      riskLevel: result.riskLevel,
      isAnomaly: result.isAnomaly,
      reasons: result.reasons || [],
      anomalyDecisionValue: result.anomalyDecisionValue
    }));

    // Save analysis history in MongoDB Atlas.
    const analysis = await Analysis.create({
      totalLogs: mlData.totalLogs,
      suspiciousLogs: mlData.suspiciousLogs,
      results: savedResults
    });

    return res.status(201).json({
      success: true,
      message: 'Security log analysis completed and saved.',
      analysis
    });

  } catch (error) {
    console.error('Analysis controller error:', error.message);

    if (error.name === 'TimeoutError' || error.name === 'AbortError') {
      return res.status(504).json({
        success: false,
        message: 'The ML service timed out.'
      });
    }

    return res.status(500).json({
      success: false,
      message: 'Failed to run security log analysis.'
    });
  }
};

// Get recent analysis history.
export const getAnalyses = async (req, res) => {
  try {
    const analyses = await Analysis.find()
      .sort({ createdAt: -1 })
      .limit(50)
      .lean();

    return res.json({
      success: true,
      count: analyses.length,
      analyses
    });
  } catch (error) {
    console.error('Get analyses error:', error.message);

    return res.status(500).json({
      success: false,
      message: 'Failed to retrieve analysis history.'
    });
  }
};

// Get one analysis by ID.
export const getAnalysisById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid analysis ID.'
      });
    }

    const analysis = await Analysis.findById(id).lean();

    if (!analysis) {
      return res.status(404).json({
        success: false,
        message: 'Analysis not found.'
      });
    }

    return res.json({
      success: true,
      analysis
    });
  } catch (error) {
    console.error('Get analysis error:', error.message);

    return res.status(500).json({
      success: false,
      message: 'Failed to retrieve analysis.'
    });
  }
};
