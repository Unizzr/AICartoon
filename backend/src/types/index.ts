export type ArtStyle = 
  | 'anime' 
  | 'cartoon' 
  | 'sketch' 
  | 'ink' 
  | 'oil' 
  | 'vintage';

export interface ProcessingParams {
  style: ArtStyle;
  intensity: number;
  lineThickness: number;
  saturation: number;
}

export interface ImageProcessingResult {
  id: string;
  originalFilename: string;
  originalPath: string;
  processedPath?: string;
  status: 'pending' | 'processing' | 'completed' | 'error';
  params?: ProcessingParams;
  error?: string;
  createdAt: Date;
  completedAt?: Date;
}

export interface BatchProcessingRequest {
  imageIds: string[];
  params: ProcessingParams;
}

export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}
