
import multer from 'multer';
import path from 'node:path';

const allowedExtensions = new Set([
  '.csv',
  '.json',
  '.txt'
]);

const upload = multer({
  storage: multer.memoryStorage(),

  limits: {
    fileSize: 5 * 1024 * 1024, // 5 MB
    files: 1,
    fields: 0,
    parts: 1
  },

  fileFilter: (req, file, callback) => {
    const extension = path.extname(file.originalname)
      .toLowerCase();

    if (!allowedExtensions.has(extension)) {
      return callback(
        new Error('Only CSV, JSON and TXT files are allowed.')
      );
    }

    callback(null, true);
  }
});

export default upload;
