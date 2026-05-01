export type ArtStyle = 
  | 'anime' 
  | 'cartoon' 
  | 'sketch' 
  | 'ink' 
  | 'oil' 
  | 'vintage';

export interface StyleOption {
  id: ArtStyle;
  name: string;
  description: string;
  icon: string;
}

export interface ProcessingParams {
  style: ArtStyle;
  intensity: number;
  lineThickness: number;
  saturation: number;
}

export interface ImageData {
  id: string;
  file: File;
  url: string;
  processedUrl?: string;
  status: 'pending' | 'processing' | 'completed' | 'error';
  params?: ProcessingParams;
  error?: string;
}

export interface DownloadFormat {
  id: 'png' | 'jpg';
  name: string;
  extension: string;
  mimeType: string;
}
