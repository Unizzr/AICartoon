import { v4 as uuidv4 } from 'uuid';
import path from 'path';
import fs from 'fs/promises';
import { ImageProcessingResult, ProcessingParams, ArtStyle } from '../types';

interface StyleModel {
  id: ArtStyle;
  name: string;
  description: string;
  modelPath?: string;
  enabled: boolean;
}

class ImageService {
  private processingResults: Map<string, ImageProcessingResult> = new Map();
  private styleModels: Map<ArtStyle, StyleModel> = new Map();

  constructor() {
    this.initStyleModels();
  }

  private initStyleModels(): void {
    const models: StyleModel[] = [
      {
        id: 'anime',
        name: '日系动漫',
        description: '温暖柔和的日系动漫风格，色彩明亮',
        enabled: true,
      },
      {
        id: 'cartoon',
        name: '二次元卡通',
        description: '可爱萌系的卡通风格，线条简洁',
        enabled: true,
      },
      {
        id: 'sketch',
        name: '铅笔素描',
        description: '黑白素描风格，注重线条细节',
        enabled: true,
      },
      {
        id: 'ink',
        name: '水墨手绘',
        description: '东方水墨风格，意境深远',
        enabled: true,
      },
      {
        id: 'oil',
        name: '油画',
        description: '浓郁厚重的油画风格，笔触分明',
        enabled: true,
      },
      {
        id: 'vintage',
        name: '复古版画',
        description: '怀旧复古的版画风格，颗粒感强',
        enabled: true,
      },
    ];

    models.forEach((model) => {
      this.styleModels.set(model.id, model);
    });
  }

  public getAvailableStyles(): StyleModel[] {
    return Array.from(this.styleModels.values()).filter((m) => m.enabled);
  }

  public registerImage(
    originalFilename: string,
    originalPath: string
  ): ImageProcessingResult {
    const id = uuidv4();
    const result: ImageProcessingResult = {
      id,
      originalFilename,
      originalPath,
      status: 'pending',
      createdAt: new Date(),
    };
    this.processingResults.set(id, result);
    return result;
  }

  public getImage(id: string): ImageProcessingResult | undefined {
    return this.processingResults.get(id);
  }

  public async processImage(
    id: string,
    params: ProcessingParams
  ): Promise<ImageProcessingResult> {
    const result = this.processingResults.get(id);
    if (!result) {
      throw new Error('图片不存在');
    }

    result.status = 'processing';
    result.params = params;
    this.processingResults.set(id, result);

    try {
      const styleModel = this.styleModels.get(params.style);
      if (!styleModel || !styleModel.enabled) {
        throw new Error(`不支持的风格: ${params.style}`);
      }

      const processedPath = await this.applyStyle(result.originalPath, params);
      
      result.status = 'completed';
      result.processedPath = processedPath;
      result.completedAt = new Date();
      this.processingResults.set(id, result);

      return result;
    } catch (error) {
      result.status = 'error';
      result.error = error instanceof Error ? error.message : '处理失败';
      this.processingResults.set(id, result);
      throw error;
    }
  }

  private async applyStyle(
    imagePath: string,
    params: ProcessingParams
  ): Promise<string> {
    const outputDir = path.join(__dirname, '..', 'outputs');
    
    try {
      await fs.access(outputDir);
    } catch {
      await fs.mkdir(outputDir, { recursive: true });
    }

    const ext = path.extname(imagePath);
    const baseName = path.basename(imagePath, ext);
    const outputName = `${baseName}_${params.style}${ext}`;
    const outputPath = path.join(outputDir, outputName);

    console.log(`[ImageService] Processing ${imagePath} with style: ${params.style}`);
    console.log(`[ImageService] Params: intensity=${params.intensity}, lineThickness=${params.lineThickness}, saturation=${params.saturation}`);

    try {
      await fs.copyFile(imagePath, outputPath);
      console.log(`[ImageService] Output saved to: ${outputPath}`);
    } catch (error) {
      console.error(`[ImageService] Error copying file:`, error);
      throw error;
    }

    return outputPath;
  }

  public async processBatch(
    imageIds: string[],
    params: ProcessingParams
  ): Promise<ImageProcessingResult[]> {
    const results: ImageProcessingResult[] = [];
    
    for (const id of imageIds) {
      try {
        const result = await this.processImage(id, params);
        results.push(result);
      } catch (error) {
        console.error(`Failed to process image ${id}:`, error);
      }
    }

    return results;
  }

  public async cleanupOldImages(maxAge: number = 24 * 60 * 60 * 1000): Promise<void> {
    const now = Date.now();
    const toRemove: string[] = [];

    this.processingResults.forEach((result, id) => {
      const age = now - result.createdAt.getTime();
      if (age > maxAge) {
        toRemove.push(id);
      }
    });

    for (const id of toRemove) {
      const result = this.processingResults.get(id);
      if (result) {
        try {
          await fs.unlink(result.originalPath);
          if (result.processedPath) {
            await fs.unlink(result.processedPath);
          }
        } catch (error) {
          console.error(`Failed to cleanup image ${id}:`, error);
        }
        this.processingResults.delete(id);
      }
    }

    console.log(`[ImageService] Cleaned up ${toRemove.length} old images`);
  }
}

export const imageService = new ImageService();
