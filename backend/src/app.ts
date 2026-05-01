import express, { Application, Request, Response, NextFunction } from 'express';
import cors from 'cors';
import path from 'path';
import dotenv from 'dotenv';
import imageRoutes from './routes/imageRoutes';
import { handleUploadError } from './middleware/upload';
import { imageService } from './services/imageService';

dotenv.config();

const app: Application = express();
const PORT = process.env.PORT || 8080;
const NODE_ENV = process.env.NODE_ENV || 'development';

app.use(cors({
  origin: NODE_ENV === 'production' ? false : true,
  credentials: true,
}));

app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));

app.use('/api/images', imageRoutes);

app.get('/api/health', (_req: Request, res: Response) => {
  res.json({
    success: true,
    message: 'AI卡通化服务运行正常',
    timestamp: new Date().toISOString(),
    version: '1.0.0',
  });
});

app.use(handleUploadError);

app.use((err: Error, _req: Request, res: Response, _next: NextFunction) => {
  console.error('Unhandled error:', err);
  res.status(500).json({
    success: false,
    error: '服务器内部错误',
    message: NODE_ENV === 'development' ? err.message : '请稍后重试',
  });
});

app.use(express.static(path.join(__dirname, '../../frontend/dist')));

app.get('*', (_req: Request, res: Response) => {
  res.sendFile(path.join(__dirname, '../../frontend/dist/index.html'));
});

const CLEANUP_INTERVAL = 60 * 60 * 1000;
const MAX_IMAGE_AGE = 24 * 60 * 60 * 1000;

setInterval(() => {
  imageService.cleanupOldImages(MAX_IMAGE_AGE).catch((err) => {
    console.error('Cleanup failed:', err);
  });
}, CLEANUP_INTERVAL);

app.listen(PORT, () => {
  console.log(`============================================`);
  console.log(`  AI卡通化后端服务已启动`);
  console.log(`============================================`);
  console.log(`  环境: ${NODE_ENV}`);
  console.log(`  端口: ${PORT}`);
  console.log(`  API地址: http://localhost:${PORT}/api`);
  console.log(`  健康检查: http://localhost:${PORT}/api/health`);
  console.log(`============================================`);
});
