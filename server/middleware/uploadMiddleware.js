
import multer from 'multer';
import { fileTypeFromBuffer } from 'file-type';

const storage = multer.memoryStorage();

const createUploader = (allowedTypes, maxSize) => {
  const upload = multer({
    storage,
    limits: {
      fileSize: maxSize,
      files: 1,
    },
    fileFilter: (req, file, callback) => {
      if (!allowedTypes.includes(file.mimetype)) {
        return callback(new Error('Unsupported file type'));
      }

      callback(null, true);
    },
  });

  return (req, res, next) => {
    upload.single('file')(req, res, (error) => {
      if (!error) {
        return next();
      }

      if (error instanceof multer.MulterError) {
        if (error.code === 'LIMIT_FILE_SIZE') {
          return res.status(413).json({
            success: false,
            message: 'File exceeds the allowed size limit',
          });
        }

        return res.status(400).json({
          success: false,
          message: 'Invalid file upload',
        });
      }

      return res.status(400).json({
        success: false,
        message: error.message,
      });
    });
  };
};

export const uploadImage = createUploader(
  ['image/jpeg', 'image/png', 'image/webp'],
  5 * 1024 * 1024
);

export const uploadResume = createUploader(
  ['application/pdf'],
  10 * 1024 * 1024
);

const verifyFileSignature = (allowedTypes) => {
  return async (req, res, next) => {
    try {
      if (!req.file) {
        return res.status(400).json({
          success: false,
          message: 'Please select a file to upload',
        });
      }

      const detectedType = await fileTypeFromBuffer(req.file.buffer);

      if (
        !detectedType ||
        !allowedTypes.includes(detectedType.mime) ||
        detectedType.mime !== req.file.mimetype
      ) {
        return res.status(400).json({
          success: false,
          message: 'File contents do not match an allowed file type',
        });
      }

      req.detectedFileType = detectedType;
      next();
    } catch (error) {
      next(error);
    }
  };
};

export const verifyImageSignature = verifyFileSignature([
  'image/jpeg',
  'image/png',
  'image/webp',
]);

export const verifyResumeSignature = verifyFileSignature([
  'application/pdf',
]);
