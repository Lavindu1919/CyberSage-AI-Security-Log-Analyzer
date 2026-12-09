
import express from 'express';

import {
  createLog,
  getLogs,
  getLogById,
  updateLogStatus
} from '../controllers/logController.js';

import upload from '../middleware/uploadMiddleware.js';
import { uploadLogs } from '../controllers/uploadController.js';

const router = express.Router();

router.post('/upload', upload.single('file'), uploadLogs);

router.post('/', createLog);
router.get('/', getLogs);
router.get('/:id', getLogById);
router.patch('/:id/status', updateLogStatus);

export default router;
