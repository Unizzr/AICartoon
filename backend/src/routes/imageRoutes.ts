import { Router } from 'express';
import {
  uploadImage,
  uploadMultipleImages,
  processImage,
  processBatch,
  getImageStatus,
  downloadImage,
  getStyles,
} from '../controllers/imageController';
import { uploadSingle, uploadMultiple } from '../middleware/upload';

const router = Router();

router.get('/styles', getStyles);

router.post('/upload', uploadSingle, uploadImage);

router.post('/upload/batch', uploadMultiple, uploadMultipleImages);

router.post('/process/:id', processImage);

router.post('/process/batch', processBatch);

router.get('/status/:id', getImageStatus);

router.get('/download/:id', downloadImage);

export default router;
