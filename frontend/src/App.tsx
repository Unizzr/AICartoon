import React, { useState, useCallback, useRef } from 'react';
import ImageUploader from './components/ImageUploader';
import StyleSelector from './components/StyleSelector';
import ParameterSlider from './components/ParameterSlider';
import ImageComparator from './components/ImageComparator';
import ZoomViewer from './components/ZoomViewer';
import BatchGallery from './components/BatchGallery';
import { ImageData, ProcessingParams, ArtStyle, DownloadFormat } from './types';
import { DEFAULT_PARAMS, DOWNLOAD_FORMATS } from './constants';
import { applyStyle } from './utils/imageFilters';

const App: React.FC = () => {
  const [images, setImages] = useState<ImageData[]>([]);
  const [selectedImageId, setSelectedImageId] = useState<string | null>(null);
  const [isBatchMode, setIsBatchMode] = useState(false);
  const [params, setParams] = useState<ProcessingParams>(DEFAULT_PARAMS);
  const [isProcessing, setIsProcessing] = useState(false);
  const [downloadFormat, setDownloadFormat] = useState<DownloadFormat>(DOWNLOAD_FORMATS[0]);
  const [zoomPosition, setZoomPosition] = useState({ x: 0.5, y: 0.5 });
  const [showZoom, setShowZoom] = useState(false);
  
  const processingCanvasRef = useRef<HTMLCanvasElement | null>(null);

  const selectedImage = images.find((img) => img.id === selectedImageId) || null;

  const generateId = () => Math.random().toString(36).substring(2, 11);

  const handleImagesSelected = useCallback((files: File[]) => {
    const newImages: ImageData[] = files.map((file) => ({
      id: generateId(),
      file,
      url: URL.createObjectURL(file),
      status: 'pending',
    }));

    setImages((prev) => [...prev, ...newImages]);
    
    if (!selectedImageId || !isBatchMode) {
      setSelectedImageId(newImages[0].id);
    }
  }, [selectedImageId, isBatchMode]);

  const handleRemoveImage = useCallback((id: string) => {
    setImages((prev) => {
      const remaining = prev.filter((img) => img.id !== id);
      if (selectedImageId === id) {
        setSelectedImageId(remaining.length > 0 ? remaining[0].id : null);
      }
      return remaining;
    });
  }, [selectedImageId]);

  const loadImageToCanvas = useCallback((imageUrl: string): Promise<HTMLCanvasElement> => {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.crossOrigin = 'anonymous';
      
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const maxSize = 2048;
        let width = img.width;
        let height = img.height;

        if (width > maxSize || height > maxSize) {
          const ratio = Math.min(maxSize / width, maxSize / height);
          width = Math.round(width * ratio);
          height = Math.round(height * ratio);
        }

        canvas.width = width;
        canvas.height = height;
        
        const ctx = canvas.getContext('2d')!;
        ctx.drawImage(img, 0, 0, width, height);
        
        resolve(canvas);
      };

      img.onerror = reject;
      img.src = imageUrl;
    });
  }, []);

  const processSingleImage = useCallback(async (imageData: ImageData, processingParams: ProcessingParams): Promise<string> => {
    const canvas = await loadImageToCanvas(imageData.url);
    return applyStyle(canvas, processingParams.style, processingParams);
  }, [loadImageToCanvas]);

  const processCurrentImage = useCallback(async () => {
    if (!selectedImage) return;

    setIsProcessing(true);
    
    try {
      const processedUrl = await processSingleImage(selectedImage, params);
      
      setImages((prev) =>
        prev.map((img) =>
          img.id === selectedImage.id
            ? { ...img, processedUrl, status: 'completed', params: { ...params } }
            : img
        )
      );
    } catch (error) {
      console.error('Processing error:', error);
      setImages((prev) =>
        prev.map((img) =>
          img.id === selectedImage.id
            ? { ...img, status: 'error', error: '处理失败' }
            : img
        )
      );
    } finally {
      setIsProcessing(false);
    }
  }, [selectedImage, params, processSingleImage]);

  const processAllImages = useCallback(async () => {
    const pendingImages = images.filter((img) => img.status !== 'completed');
    if (pendingImages.length === 0) return;

    setIsProcessing(true);

    for (const image of pendingImages) {
      try {
        setImages((prev) =>
          prev.map((img) =>
            img.id === image.id ? { ...img, status: 'processing' } : img
          )
        );

        const processedUrl = await processSingleImage(image, params);
        
        setImages((prev) =>
          prev.map((img) =>
            img.id === image.id
              ? { ...img, processedUrl, status: 'completed', params: { ...params } }
              : img
          )
        );
      } catch (error) {
        setImages((prev) =>
          prev.map((img) =>
            img.id === image.id
              ? { ...img, status: 'error', error: '处理失败' }
              : img
          )
        );
      }
    }

    setIsProcessing(false);
  }, [images, params, processSingleImage]);

  const downloadImage = useCallback(() => {
    if (!selectedImage?.processedUrl) return;

    const link = document.createElement('a');
    const timestamp = new Date().toISOString().slice(0, 10);
    const baseName = selectedImage.file.name.replace(/\.[^/.]+$/, '');
    
    if (downloadFormat.id === 'jpg') {
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d')!;
      const img = new Image();
      
      img.onload = () => {
        canvas.width = img.width;
        canvas.height = img.height;
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(img, 0, 0);
        
        link.href = canvas.toDataURL('image/jpeg', 0.92);
        link.download = `${baseName}_cartoon_${timestamp}.${downloadFormat.extension}`;
        link.click();
      };
      
      img.src = selectedImage.processedUrl;
    } else {
      link.href = selectedImage.processedUrl;
      link.download = `${baseName}_cartoon_${timestamp}.${downloadFormat.extension}`;
      link.click();
    }
  }, [selectedImage, downloadFormat]);

  const downloadAllImages = useCallback(() => {
    const completedImages = images.filter((img) => img.status === 'completed' && img.processedUrl);
    
    completedImages.forEach((image, index) => {
      setTimeout(() => {
        const link = document.createElement('a');
        const timestamp = new Date().toISOString().slice(0, 10);
        const baseName = image.file.name.replace(/\.[^/.]+$/, '');
        
        link.href = image.processedUrl!;
        link.download = `${baseName}_cartoon_${timestamp}.${downloadFormat.extension}`;
        link.click();
      }, index * 500);
    });
  }, [images, downloadFormat]);

  const handleZoom = useCallback((x: number, y: number) => {
    setZoomPosition({ x, y });
    setShowZoom(true);
  }, []);

  const clearAll = useCallback(() => {
    images.forEach((img) => {
      URL.revokeObjectURL(img.url);
      if (img.processedUrl) {
        URL.revokeObjectURL(img.processedUrl);
      }
    });
    setImages([]);
    setSelectedImageId(null);
    setIsBatchMode(false);
    setShowZoom(false);
  }, [images]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-light via-white to-light">
      <canvas ref={processingCanvasRef} className="hidden" />
      
      <header className="bg-white/80 backdrop-blur-md shadow-sm sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary to-secondary flex items-center justify-center">
                <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
              </div>
              <div>
                <h1 className="text-xl font-bold text-dark">AI卡通化</h1>
                <p className="text-xs text-gray-400">在线图片风格转换工具</p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              {images.length > 0 && (
                <button
                  onClick={clearAll}
                  className="px-4 py-2 text-sm text-gray-600 hover:text-red-500 transition-colors"
                >
                  清除全部
                </button>
              )}
              
              <button
                onClick={() => setIsBatchMode(!isBatchMode)}
                className={`
                  px-4 py-2 text-sm rounded-lg transition-all ${isBatchMode ? 'bg-primary text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}
              >
                {isBatchMode ? '批量模式' : '单张模式'}
              </button>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-8">
        {images.length === 0 ? (
          <div className="max-w-2xl mx-auto">
            <div className="text-center mb-8 animate-fade-in">
              <h2 className="text-3xl font-bold text-dark mb-3">
                将照片一键变身卡通形象
              </h2>
              <p className="text-gray-500 text-lg">
                支持人像自拍、人物写真、风景静物等各类图片，内置多种艺术风格
              </p>
            </div>

            <div className="card animate-fade-in" style={{ animationDelay: '0.1s' }}>
              <ImageUploader
                onImagesSelected={handleImagesSelected}
                isBatchMode={isBatchMode}
              />
            </div>

            <div className="grid md:grid-cols-3 gap-4 mt-8 animate-fade-in" style={{ animationDelay: '0.2s' }}>
              <div className="card text-center p-4">
                <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-3">
                  <svg className="w-6 h-6 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 01-1 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                  </svg>
                </div>
                <h3 className="font-semibold text-gray-700">上传图片</h3>
                <p className="text-sm text-gray-400 mt-1">拖拽或点击选择</p>
              </div>
              <div className="card text-center p-4">
                <div className="w-12 h-12 rounded-full bg-secondary/10 flex items-center justify-center mx-auto mb-3">
                  <svg className="w-6 h-6 text-secondary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 5a1 1 0 011-1h14a1 1 0 011 1v2a1 1 0 01-1 1H5a1 1 0 01-1-1V5zM4 13a1 1 0 011-1h6a1 1 0 011 1v6a1 1 0 01-1 1H5a1 1 0 01-1-1v-6zM16 13a1 1 0 011-1h2a1 1 0 011 1v6a1 1 0 01-1 1h-2a1 1 0 01-1-1v-6z" />
                  </svg>
                </div>
                <h3 className="font-semibold text-gray-700">选择风格</h3>
                <p className="text-sm text-gray-400 mt-1">6种艺术效果</p>
              </div>
              <div className="card text-center p-4">
                <div className="w-12 h-12 rounded-full bg-accent/10 flex items-center justify-center mx-auto mb-3">
                  <svg className="w-6 h-6 text-accent" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                  </svg>
                </div>
                <h3 className="font-semibold text-gray-700">下载保存</h3>
                <p className="text-sm text-gray-400 mt-1">高清PNG/JPG格式</p>
              </div>
            </div>
          </div>
        ) : (
          <div className="grid lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 space-y-6">
              {selectedImage && selectedImage.processedUrl ? (
                <div className="card">
                  <ImageComparator
                    originalImage={selectedImage.url}
                    processedImage={selectedImage.processedUrl}
                    onZoom={handleZoom}
                  />
                  <div className="flex items-center justify-between mt-4">
                    <div className="text-sm text-gray-500">
                      {selectedImage.file.name}
                    </div>
                    <div className="flex items-center gap-2">
                      <select
                        value={downloadFormat.id}
                        onChange={(e) => {
                          const format = DOWNLOAD_FORMATS.find((f) => f.id === e.target.value);
                          if (format) setDownloadFormat(format);
                        }}
                        className="px-3 py-2 bg-gray-100 rounded-lg text-sm text-gray-700 border-none"
                      >
                        {DOWNLOAD_FORMATS.map((f) => (
                          <option key={f.id} value={f.id}>
                            {f.name}
                          </option>
                        ))}
                      </select>
                      <button
                        onClick={downloadImage}
                        disabled={!selectedImage.processedUrl}
                        className="btn-primary disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        <span className="flex items-center gap-2">
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                          </svg>
                          下载
                        </span>
                      </button>
                    </div>
                  </div>
                </div>
              ) : selectedImage ? (
                <div className="card">
                  <div className="aspect-video bg-gray-100 rounded-xl flex flex-col items-center justify-center">
                    <img
                      src={selectedImage.url}
                      alt="Preview"
                      className="max-w-full max-h-full object-contain rounded-lg"
                    />
                  </div>
                  <div className="mt-4 text-center text-gray-500">
                    <p>选择风格并点击「开始转换」处理图片</p>
                  </div>
                </div>
              ) : null}

              {isBatchMode && (
                <div className="card">
                  <BatchGallery
                    images={images}
                    selectedImageId={selectedImageId}
                    onSelectImage={setSelectedImageId}
                    onRemoveImage={handleRemoveImage}
                  />
                  
                  {images.some((img) => img.status !== 'completed') && (
                    <div className="mt-4 flex items-center justify-between">
                      <div className="text-sm text-gray-500">
                        {images.filter((img) => img.status === 'completed').length} / {images.length} 已完成
                      </div>
                      <div className="flex items-center gap-2">
                        <select
                          value={downloadFormat.id}
                          onChange={(e) => {
                            const format = DOWNLOAD_FORMATS.find((f) => f.id === e.target.value);
                            if (format) setDownloadFormat(format);
                          }}
                          className="px-3 py-2 bg-gray-100 rounded-lg text-sm text-gray-700 border-none"
                        >
                          {DOWNLOAD_FORMATS.map((f) => (
                            <option key={f.id} value={f.id}>
                              {f.name}
                            </option>
                          ))}
                        </select>
                        <button
                          onClick={downloadAllImages}
                          disabled={!images.some((img) => img.status === 'completed')}
                          className="btn-secondary disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          下载全部
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {!isBatchMode && (
                <div className="card">
                  <ImageUploader
                    onImagesSelected={handleImagesSelected}
                    isBatchMode={isBatchMode}
                  />
                </div>
              )}
            </div>

            <div className="space-y-6">
              <div className="card">
                <StyleSelector
                  selectedStyle={params.style}
                  onStyleSelect={(style) => setParams((p) => ({ ...p, style }))}
                />
              </div>

              <div className="card">
                <h3 className="text-lg font-semibold text-gray-700 mb-4">调节参数</h3>
                <div className="space-y-5">
                  <ParameterSlider
                    label="风格强度"
                    value={params.intensity}
                    min={0}
                    max={100}
                    onChange={(value) => setParams((p) => ({ ...p, intensity: value }))}
                    icon={
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" />
                      </svg>
                    }
                  />
                  <ParameterSlider
                    label="线条粗细"
                    value={params.lineThickness}
                    min={0}
                    max={100}
                    onChange={(value) => setParams((p) => ({ ...p, lineThickness: value }))}
                    icon={
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
                      </svg>
                    }
                  />
                  <ParameterSlider
                    label="色彩饱和度"
                    value={params.saturation}
                    min={0}
                    max={200}
                    onChange={(value) => setParams((p) => ({ ...p, saturation: value }))}
                    icon={
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 21a4 4 0 01-4-4V5a2 2 0 012-2h4a2 2 0 012 2v12a4 4 0 01-4 4zm0 0h12a2 2 0 002-2v-4a2 2 0 00-2-2h-2.343M11 7.343l1.657-1.657a4 4 0 015.657 5.657l-4.243 4.243a8 8 0 01-11.314 0z" />
                      </svg>
                    }
                  />
                </div>
              </div>

              <button
                onClick={isBatchMode ? processAllImages : processCurrentImage}
                disabled={!selectedImage || isProcessing}
                className="w-full btn-primary disabled:opacity-50 disabled:cursor-not-allowed py-4 text-lg"
              >
                <span className="flex items-center justify-center gap-2">
                  {isProcessing ? (
                    <>
                      <svg className="w-5 h-5 animate-spin" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                      </svg>
                      处理中...
                    </>
                  ) : (
                    <>
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                      </svg>
                      {isBatchMode ? '批量转换' : '开始转换'}
                    </>
                  )}
                </span>
              </button>

              {showZoom && selectedImage?.processedUrl && (
                <div className="card">
                  <ZoomViewer
                    image={selectedImage.processedUrl}
                    x={zoomPosition.x}
                    y={zoomPosition.y}
                    zoomLevel={3}
                  />
                </div>
              )}
            </div>
          </div>
        )}
      </main>

      <footer className="mt-16 py-8 bg-white/50 border-t border-gray-100">
        <div className="max-w-7xl mx-auto px-4 text-center">
          <p className="text-sm text-gray-400">
            AI卡通化 © 2024 - 让每一张照片都成为艺术
          </p>
        </div>
      </footer>
    </div>
  );
};

export default App;
