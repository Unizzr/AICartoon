import { StyleOption, ArtStyle, DownloadFormat } from '../types';

export const STYLE_OPTIONS: StyleOption[] = [
  {
    id: 'anime',
    name: '日系动漫',
    description: '温暖柔和的日系动漫风格，色彩明亮',
    icon: '🎨',
  },
  {
    id: 'cartoon',
    name: '二次元卡通',
    description: '可爱萌系的卡通风格，线条简洁',
    icon: '😊',
  },
  {
    id: 'sketch',
    name: '铅笔素描',
    description: '黑白素描风格，注重线条细节',
    icon: '✏️',
  },
  {
    id: 'ink',
    name: '水墨手绘',
    description: '东方水墨风格，意境深远',
    icon: '🖌️',
  },
  {
    id: 'oil',
    name: '油画',
    description: '浓郁厚重的油画风格，笔触分明',
    icon: '🖼️',
  },
  {
    id: 'vintage',
    name: '复古版画',
    description: '怀旧复古的版画风格，颗粒感强',
    icon: '📜',
  },
];

export const DEFAULT_PARAMS = {
  style: 'anime' as ArtStyle,
  intensity: 70,
  lineThickness: 50,
  saturation: 100,
};

export const DOWNLOAD_FORMATS: DownloadFormat[] = [
  { id: 'png', name: 'PNG (无损)', extension: 'png', mimeType: 'image/png' },
  { id: 'jpg', name: 'JPG (压缩)', extension: 'jpg', mimeType: 'image/jpeg' },
];

export const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB
export const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
export const MAX_BATCH_SIZE = 20;
