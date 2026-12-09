
import mongoose from 'mongoose';
import Log from '../models/Log.js';

const allowedLevels = [
  'debug',
  'info',
  'warning',
  'error',
  'critical'
];

const allowedStatuses = [
  'new',
  'under_review',
  'resolved'
];

// POST /api/logs
// Create a new security log.
export const createLog = async (req, res) => {
  try {
    const {
      source,
      hostname,
      level,
      eventType,
      message,
      sourceIp,
      rawLog,
      occurredAt,
      metadata
    } = req.body;

    if (
      typeof source !== 'string' ||
      !source.trim() ||
      typeof message !== 'string' ||
      !message.trim() ||
      typeof level !== 'string' ||
      !allowedLevels.includes(level.toLowerCase())
    ) {
      return res.status(400).json({
        success: false,
        message: 'Valid source, message and level are required.'
      });
    }

    if (
      rawLog !== undefined &&
      rawLog !== null &&
      typeof rawLog !== 'string'
    ) {
      return res.status(400).json({
        success: false,
        message: 'rawLog must be a string.'
      });
    }

    if (
      metadata !== undefined &&
      (
        metadata === null ||
        typeof metadata !== 'object' ||
        Array.isArray(metadata)
      )
    ) {
      return res.status(400).json({
        success: false,
        message: 'metadata must be an object.'
      });
    }

    const log = await Log.create({
      source: source.trim(),
      hostname,
      level: level.toLowerCase(),
      eventType,
      message: message.trim(),
      sourceIp,
      rawLog,
      occurredAt: occurredAt || new Date(),
      metadata: metadata || {}
    });

    return res.status(201).json({
      success: true,
      message: 'Security log created successfully.',
      data: log
    });

  } catch (error) {
    if (error.name === 'ValidationError' || error.name === 'CastError') {
      return res.status(400).json({
        success: false,
        message: 'Invalid log data.',
        error: error.message
      });
    }

    console.error('Create log error:', error.message);

    return res.status(500).json({
      success: false,
      message: 'Failed to create security log.'
    });
  }
};

// GET /api/logs
// Retrieve logs with pagination and filters.
export const getLogs = async (req, res) => {
  try {
    const page = Number(req.query.page || 1);
    const limit = Number(req.query.limit || 20);

    if (
      !Number.isInteger(page) ||
      !Number.isInteger(limit) ||
      page < 1 ||
      limit < 1 ||
      limit > 100
    ) {
      return res.status(400).json({
        success: false,
        message: 'Invalid pagination values. Limit must be 1–100.'
      });
    }

    const filter = {};

    if (req.query.level !== undefined) {
      const level = String(req.query.level).toLowerCase();

      if (!allowedLevels.includes(level)) {
        return res.status(400).json({
          success: false,
          message: 'Invalid log level.'
        });
      }

      filter.level = level;
    }

    if (req.query.status !== undefined) {
      const status = String(req.query.status);

      if (!allowedStatuses.includes(status)) {
        return res.status(400).json({
          success: false,
          message: 'Invalid log status.'
        });
      }

      filter.status = status;
    }

    if (req.query.sourceIp !== undefined) {
      filter.sourceIp = String(req.query.sourceIp);
    }

    if (req.query.search !== undefined) {
      const search = String(req.query.search).trim();

      if (!search || search.length > 100) {
        return res.status(400).json({
          success: false,
          message: 'Search must contain 1–100 characters.'
        });
      }

      const escaped = search.replace(
        /[.*+?^${}()|[\]\\]/g,
        '\\$&'
      );

      filter.message = {
        $regex: escaped,
        $options: 'i'
      };
    }

    const skip = (page - 1) * limit;

    const [logs, total] = await Promise.all([
      Log.find(filter)
        .sort({ occurredAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),

      Log.countDocuments(filter)
    ]);

    return res.status(200).json({
      success: true,
      count: logs.length,
      total,
      page,
      pages: Math.ceil(total / limit),
      data: logs
    });

  } catch (error) {
    console.error('Get logs error:', error.message);

    return res.status(500).json({
      success: false,
      message: 'Failed to retrieve security logs.'
    });
  }
};

// GET /api/logs/:id
// Retrieve one log.
export const getLogById = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid log ID.'
      });
    }

    const log = await Log.findById(req.params.id).lean();

    if (!log) {
      return res.status(404).json({
        success: false,
        message: 'Security log not found.'
      });
    }

    return res.status(200).json({
      success: true,
      data: log
    });

  } catch (error) {
    console.error('Get log error:', error.message);

    return res.status(500).json({
      success: false,
      message: 'Failed to retrieve security log.'
    });
  }
};

// PATCH /api/logs/:id/status
// Update investigation status.
export const updateLogStatus = async (req, res) => {
  try {
    const { status } = req.body;

    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid log ID.'
      });
    }

    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid investigation status.'
      });
    }

    const log = await Log.findByIdAndUpdate(
      req.params.id,
      { $set: { status } },
      { new: true, runValidators: true }
    );

    if (!log) {
      return res.status(404).json({
        success: false,
        message: 'Security log not found.'
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Log status updated successfully.',
      data: log
    });

  } catch (error) {
    console.error('Update log error:', error.message);

    return res.status(500).json({
      success: false,
      message: 'Failed to update log status.'
    });
  }
};
