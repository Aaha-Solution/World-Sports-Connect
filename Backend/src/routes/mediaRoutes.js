import { Router } from 'express';
import multer from 'multer';
import { getMedia, getMediaFile, uploadMedia, deleteMedia } from '../controllers/mediaController.js';

const fileFilter = (_req, file, cb) => {
  if (file.mimetype.startsWith('image/') || file.mimetype.startsWith('video/')) {
    cb(null, true);
  } else {
    cb(new Error('Only image and video files are allowed.'));
  }
};

const upload = multer({
  storage: multer.memoryStorage(),
  fileFilter,
  limits: {
    fileSize: 100 * 1024 * 1024, // 100 MB max
  },
});

const router = Router();

router.get('/', getMedia);
router.get('/:id/file', getMediaFile);
router.post(
  '/',
  upload.fields([
    { name: 'file', maxCount: 1 },
    { name: 'files', maxCount: 20 },
  ]),
  uploadMedia
);
router.delete('/:id', deleteMedia);

export default router;
