import { Request, Response } from 'express';
import path from 'path';
import { imageService } from '../services/imageService';
import { ProcessingParams, BatchProcessingRequest } from '../types';

export const uploadImage = async (req: Request, res: Response) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        error: '请选择要上传的图片',
      });
    }

    const result = imageService.registerImage(
      req.file.originalname,
      req.file.path
    );

    res.status(201).json({
      success: true,
      data: {
        id: result.id,
        filename: result.originalFilename,
        status: result.status,
        createdAt: result.createdAt,
      },
    });
  } catch (error) {
    console.error('Upload error:', error);
    res.status(500).json({
      success: false,
      error: '上传失败',
      message: error instanceof Error ? error.message : '未知错误',
    });
  }
};

export const uploadMultipleImages = async (req: Request, res: Response) => {
  try {
    if (!req.files || !Array.isArray(req.files) || req.files.length === 0) {
      return res.status(400).json({
        success: false,
        error: '请选择要上传的图片',
      });
    }

    const results = req.files.map((file) =>
      imageService.registerImage(file.originalname, file.path)
    );

    res.status(201).json({
      success: true,
      data: {
        count: results.length,
        images: results.map((r) => ({
          id: r.id,
          filename: r.originalFilename,
          status: r.status,
          createdAt: r.createdAt,
        })),
      },
    });
  } catch (error) {
    console.error('Batch upload error:', error);
    res.status(500).json({
      success: false,
      error: '批量上传失败',
      message: error instanceof Error ? error.message : '未知错误',
    });
  }
};

export const processImage = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const params: ProcessingParams = req.body;

    if (!params.style) {
      return res.status(400).json({
        success: false,
        error: '请选择艺术风格',
      });
    }

    const result = await imageService.processImage(id, params);

    res.json({
      success: true,
      data: {
        id: result.id,
        status: result.status,
        processedPath: result.processedPath,
        completedAt: result.completedAt,
      },
    });
  } catch (error) {
    console.error('Processing error:', error);
    res.status(500).json({
      success: false,
      error: '处理失败',
      message: error instanceof Error ? error.message : '未知错误',
    });
  }
};

export const processBatch = async (req: Request, res: Response) => {
  try {
    const { imageIds, params }: BatchProcessingRequest = req.body;

    if (!imageIds || !Array.isArray(imageIds) || imageIds.length === 0) {
      return res.status(400).json({
        success: false,
        error: '请选择要处理的图片',
      });
    }

    if (!params || !params.style) {
      return res.status(400).json({
        success: false,
        error: '请选择艺术风格',
      });
    }

    const results = await imageService.processBatch(imageIds, params);

    res.json({
      success: true,
      data: {
        total: imageIds.length,
        completed: results.filter((r) => r.status === 'completed').length,
        failed: results.filter((r) => r.status === 'error').length,
        results: results.map((r) => ({
          id: r.id,
          status: r.status,
          processedPath: r.processedPath,
          error: r.error,
        })),
      },
    });
  } catch (error) {
    console.error('Batch processing error:', error);
    res.status(500).json({
      success: false,
      error: '批量处理失败',
      message: error instanceof Error ? error.message : '未知错误',
    });
  }
};

export const getImageStatus = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const result = imageService.getImage(id);

    if (!result) {
      return res.status(404).json({
        success: false,
        error: '图片不存在',
      });
    }

    res.json({
      success: true,
      data: {
        id: result.id,
        filename: result.originalFilename,
        status: result.status,
        params: result.params,
        error: result.error,
        createdAt: result.createdAt,
        completedAt: result.completedAt,
      },
    });
  } catch (error) {
    console.error('Get status error:', error);
    res.status(500).json({
      success: false,
      error: '获取状态失败',
      message: error instanceof Error ? error.message : '未知错误',
    });
  }
};

export const downloadImage = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { format = 'png', type = 'processed' } = req.query;

    const result = imageService.getImage(id);

    if (!result) {
      return res.status(404).json({
        success: false,
        error: '图片不存在',
      });
    }

    let filePath: string;
    if (type === 'original') {
      filePath = result.originalPath;
    } else {
      if (result.status !== 'completed' || !result.processedPath) {
        return res.status(400).json({
          success: false,
          error: '图片尚未处理完成',
        });
      }
      filePath = result.processedPath;
    }

    const ext = path.extname(filePath);
    const baseName = path.basename(result.originalFilename, path.extname(result.originalFilename));
    const downloadName = `${baseName}_${type === 'processed' ? 'cartoon' : 'original'}.${format}`;

    res.download(filePath, downloadName, (err) => {
      if (err) {
        console.error('Download error:', err);
        res.status(500).json({
          success: false,
          error: '下载失败',
        });
      }
    });
  } catch (error) {
    console.error('Download error:', error);
    res.status(500).json({
      success: false,
      error: '下载失败',
      message: error instanceof Error ? error.message : '未知错误',
    });
  }
};

export const getStyles = async (_req: Request, res: Response) => {
  try {
    const styles = imageService.getAvailableStyles();
    res.json({
      success: true,
      data: {
        styles: styles.map((s) => ({
          id: s.id,
          name: s.name,
          description: s.description,
        })),
      },
    });
  } catch (error) {
    console.error('Get styles error:', error);
    res.status(500).json({
      success: false,
      error: '获取风格列表失败',
      message: error instanceof Error ? error.message : '未知错误',
    });
  }
};
