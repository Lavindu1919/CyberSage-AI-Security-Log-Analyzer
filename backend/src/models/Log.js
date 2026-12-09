
import mongoose from 'mongoose';

const logSchema = new mongoose.Schema(
  {
    source: {
      type: String,
      required: true,
      trim: true,
      maxlength: 100
    },

    hostname: {
      type: String,
      trim: true,
      maxlength: 150,
      default: 'unknown'
    },

    level: {
      type: String,
      required: true,
      enum: ['debug', 'info', 'warning', 'error', 'critical'],
      lowercase: true
    },

    eventType: {
      type: String,
      trim: true,
      maxlength: 100,
      default: 'general'
    },

    message: {
      type: String,
      required: true,
      trim: true,
      maxlength: 5000
    },

    sourceIp: {
      type: String,
      trim: true,
      maxlength: 45,
      default: null
    },

    rawLog: {
      type: String,
      maxlength: 10000,
      default: null
    },

    occurredAt: {
      type: Date,
      required: true,
      default: Date.now
    },

    status: {
      type: String,
      enum: ['new', 'under_review', 'resolved'],
      default: 'new'
    },

    metadata: {
      type: mongoose.Schema.Types.Mixed,
      default: {}
    }
  },
  {
    timestamps: true,
    versionKey: false
  }
);

// Indexes improve common log searches.
logSchema.index({ occurredAt: -1 });
logSchema.index({ level: 1, occurredAt: -1 });
logSchema.index({ sourceIp: 1 });
logSchema.index({ status: 1 });

const Log = mongoose.model('Log', logSchema);

export default Log;

import { parse as parseCsv } from 'csv-parse/sync';

const VALID_LEVELS = [
  'debug',
  'info',
  'warning',
  'error',
  'critical'
];

const MAX_RECORDS = 1000;

const normalizeLevel = (value) => {
  const level = String(value || 'info').toLowerCase();

  if (level === 'warn') return 'warning';

  return VALID_LEVELS.includes(level) ? level : null;
};

const normalizeRecord = (record, index, defaultSource) => {
  if (
    !record ||
    typeof record !== 'object' ||
    Array.isArray(record)
  ) {
    throw new Error(`Invalid record at row ${index + 1}.`);
  }

  const source = record.source || defaultSource;
  const message = record.message;
  const level = normalizeLevel(record.level);

  if (
    typeof source !== 'string' ||
    !source.trim() ||
    source.length > 100
  ) {
    throw new Error(`Invalid source at row ${index + 1}.`);
  }

  if (
    typeof message !== 'string' ||
    !message.trim() ||
    message.length > 5000
  ) {
    throw new Error(`Invalid message at row ${index + 1}.`);
  }

  if (!level) {
    throw new Error(`Invalid log level at row ${index + 1}.`);
  }

  const occurredAt = record.occurredAt
    ? new Date(record.occurredAt)
    : new Date();

  if (Number.isNaN(occurredAt.getTime())) {
    throw new Error(`Invalid occurredAt at row ${index + 1}.`);
  }

  const metadata = record.metadata || {};

  if (
    typeof metadata !== 'object' ||
    metadata === null ||
    Array.isArray(metadata)
  ) {
    throw new Error(`Invalid metadata at row ${index + 1}.`);
  }

  return {
    source: source.trim(),
    hostname: String(record.hostname || 'unknown').slice(0, 150),
    level,
    eventType: String(record.eventType || 'general').slice(0, 100),
    message: message.trim(),
    sourceIp: record.sourceIp
      ? String(record.sourceIp).slice(0, 45)
      : null,
    rawLog: record.rawLog
      ? String(record.rawLog).slice(0, 10000)
      : null,
    occurredAt,
    status: 'new',
    metadata
  };
};

const inferLevel = (message) => {
  if (/critical|emergency|fatal/i.test(message)) {
    return 'critical';
  }

  if (/error|failed|failure|denied/i.test(message)) {
    return 'error';
  }

  if (/warning|suspicious|unauthorized/i.test(message)) {
    return 'warning';
  }

  if (/debug/i.test(message)) {
    return 'debug';
  }

  return 'info';
};

// Parse CSV files.
const parseCsvLogs = (content) => {
  const rows = parseCsv(content, {
    columns: true,
    skip_empty_lines: true,
    trim: true,
    bom: true,
    max_record_size: 20000
  });

  return rows;
};

// Parse JSON files.
const parseJsonLogs = (content) => {
  const parsed = JSON.parse(content);

  if (Array.isArray(parsed)) {
    return parsed;
  }

  if (parsed && typeof parsed === 'object') {
    return [parsed];
  }

  throw new Error('JSON must contain an object or array of objects.');
};

// Parse simple syslog-style TXT files.
const parseTxtLogs = (content) => {
  const lines = content
    .split(/\r?\n/)
    .map(line => line.trim())
    .filter(Boolean);

  return lines.map(line => {
    const match = line.match(
      /^([A-Z][a-z]{2}\s+\d{1,2}\s+\d{2}:\d{2}:\d{2})\s+(\S+)\s+([^:]+):\s*(.*)$/
    );

    if (match) {
      const [, timestamp, hostname, application, message] = match;

      const year = new Date().getFullYear();
      const occurredAt = new Date(
        `${timestamp} ${year}`
      );

      return {
        source: 'Syslog',
        hostname,
        level: inferLevel(message),
        eventType: application.split('[')[0],
        message,
        sourceIp: message.match(
          /\b(?:\d{1,3}\.){3}\d{1,3}\b/
        )?.[0] || null,
        rawLog: line,
        occurredAt: Number.isNaN(occurredAt.getTime())
          ? new Date()
          : occurredAt
      };
    }

    return {
      source: 'Text Log',
      hostname: 'unknown',
      level: inferLevel(line),
      eventType: 'general',
      message: line,
      rawLog: line,
      occurredAt: new Date()
    };
  });
};

// Main parser entry point.
export const parseLogFile = (file) => {
  if (!file || !file.buffer || !file.originalname) {
    throw new Error('No valid file was provided.');
  }

  const extension = file.originalname
    .split('.')
    .pop()
    .toLowerCase();

  const content = file.buffer.toString('utf8');

  if (!content.trim()) {
    throw new Error('Uploaded file is empty.');
  }

  if (content.includes('\u0000')) {
    throw new Error('Binary files are not supported.');
  }

  let records;

  switch (extension) {
    case 'csv':
      records = parseCsvLogs(content);
      break;

    case 'json':
      records = parseJsonLogs(content);
      break;

    case 'txt':
      records = parseTxtLogs(content);
      break;

    default:
      throw new Error('Unsupported file format.');
  }

  if (!Array.isArray(records) || records.length === 0) {
    throw new Error('No log records were found.');
  }

  if (records.length > MAX_RECORDS) {
    throw new Error(`Maximum ${MAX_RECORDS} records allowed per upload.`);
  }

  return records.map((record, index) =>
    normalizeRecord(record, index, file.originalname)
  );
};
