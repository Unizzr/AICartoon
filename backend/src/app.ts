import express, { Application, Request, Response, NextFunction } from 'express';
import cors from 'cors';
import path from 'path';
import fs from 'fs';
import dotenv from 'dotenv';
import imageRoutes from './routes/imageRoutes';
import { handleUploadError } from './middleware/upload';
import { imageService } from './services/imageService';

dotenv.config();

const ensureDirExists = (dirPath: string): void => {
  if (!fs.existsSync(dirPath)) {
    fs.mkdirSync(dirPath, { recursive: true });
    console.log(`[Server] 创建目录: ${dirPath}`);
  }
};

const app: Application = express();
const PORT = process.env.PORT || 8080;
const NODE_ENV = process.env.NODE_ENV || 'development';

const projectRoot = path.join(__dirname, '../../..');
const uploadsDir = path.join(projectRoot, 'backend/src/uploads');
const outputsDir = path.join(projectRoot, 'backend/src/outputs');

ensureDirExists(uploadsDir);
ensureDirExists(outputsDir);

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

const frontendDistPath = path.join(__dirname, '../../frontend/dist');
const frontendIndexPath = path.join(frontendDistPath, 'index.html');

if (fs.existsSync(frontendDistPath) && fs.existsSync(frontendIndexPath)) {
  console.log(`[Server] 检测到前端构建目录: ${frontendDistPath}`);
  app.use(express.static(frontendDistPath));
  
  app.get('*', (_req: Request, res: Response) => {
    res.sendFile(frontendIndexPath);
  });
} else {
  console.log(`[Server] 前端构建目录不存在: ${frontendDistPath}`);
  console.log(`[Server] 开发模式: 请分别启动前端 (npm run dev) 和后端服务`);
  console.log(`[Server] 生产模式: 请先构建前端 (cd frontend && npm run build)`);
  
  app.get('/', (_req: Request, res: Response) => {
    res.json({
      success: true,
      message: 'AI卡通化后端服务运行中',
      endpoints: {
        health: 'GET /api/health',
        styles: 'GET /api/images/styles',
        upload: 'POST /api/images/upload',
        uploadBatch: 'POST /api/images/upload/batch',
        process: 'POST /api/images/process/:id',
        processBatch: 'POST /api/images/process/batch',
        status: 'GET /api/images/status/:id',
        download: 'GET /api/images/download/:id',
      },
      frontend: {
        development: '请访问 http://localhost:3000',
        production: '请先构建前端: cd frontend && npm run build',
      },
    });
  });
}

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
