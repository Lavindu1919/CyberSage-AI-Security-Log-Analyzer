
import Log from '../models/Log.js';
import { parseLogFile } from '../services/logParserService.js';

export const uploadLogs = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'Please upload a CSV, JSON or TXT file.'
      });
    }

    const logs = parseLogFile(req.file);

    try {
      const savedLogs = await Log.insertMany(logs, {
        ordered: true
      });

      return res.status(201).json({
        success: true,
        message: 'Security logs uploaded successfully.',
        fileName: req.file.originalname,
        totalRecords: logs.length,
        importedRecords: savedLogs.length,
        failedRecords: 0
      });

    } catch (databaseError) {
      console.error('Log bulk insert failed:', databaseError.message);

      return res.status(500).json({
        success: false,
        message: 'Database insertion failed. Check the log data and try again.'
      });
    }

  } catch (error) {
    console.error('Log upload failed:', error.message);

    return res.status(400).json({
      success: false,
      message: error.message || 'Unable to process uploaded file.'
    });
  }
};
