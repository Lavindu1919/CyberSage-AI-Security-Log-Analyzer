
import express from 'express';

import {
  runAnalysis,
  getAnalyses,
  getAnalysisById
} from '../controllers/analysisController.js';

const router = express.Router();

router.post('/run', runAnalysis);
router.get('/', getAnalyses);
router.get('/:id', getAnalysisById);

export default router;
