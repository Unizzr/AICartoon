import React from 'react';
import { ImageData } from '../types';

interface BatchGalleryProps {
  images: ImageData[];
  selectedImageId: string | null;
  onSelectImage: (id: string) => void;
  onRemoveImage: (id: string) => void;
}

const BatchGallery: React.FC<BatchGalleryProps> = ({
  images,
  selectedImageId,
  onSelectImage,
  onRemoveImage,
}) => {
  if (images.length === 0) return null;

  const getStatusBadge = (status: ImageData['status']) => {
    switch (status) {
      case 'pending':
        return <span className="px-2 py-0.5 bg-gray-100 text-gray-600 text-xs rounded">等待处理</span>;
      case 'processing':
        return (
          <span className="px-2 py-0.5 bg-blue-50 text-blue-600 text-xs rounded flex items-center gap-1">
            <svg className="w-3 h-3 animate-spin" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
            </svg>
            处理中
          </span>
        );
      case 'completed':
        return <span className="px-2 py-0.5 bg-green-50 text-green-600 text-xs rounded">已完成</span>;
      case 'error':
        return <span className="px-2 py-0.5 bg-red-50 text-red-600 text-xs rounded">处理失败</span>;
    }
  };

  return (
    <div className="w-full">
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-lg font-semibold text-gray-700">批量处理 ({images.length} 张)</h3>
      </div>
      
      <div className="grid grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-3">
        {images.map((image) => {
          const isSelected = selectedImageId === image.id;
          const displayUrl = image.processedUrl || image.url;
          
          return (
            <div
              key={image.id}
              onClick={() => onSelectImage(image.id)}
              className={`
                group relative aspect-square rounded-lg overflow-hidden cursor-pointer transition-all duration-200
                ${isSelected ? 'ring-2 ring-primary ring-offset-2' : 'hover:shadow-md'}
              `}
            >
              <img
                src={displayUrl}
                alt={image.file.name}
                className="w-full h-full object-cover"
              />
              
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                <div className="absolute bottom-2 left-2 right-2">
                  <p className="text-white text-xs truncate">{image.file.name}</p>
                  {getStatusBadge(image.status)}
                </div>
              </div>

              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onRemoveImage(image.id);
                }}
                className="absolute top-2 right-2 w-6 h-6 bg-red-500 hover:bg-red-600 text-white rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-200"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>

              {isSelected && (
                <div className="absolute top-2 left-2 w-5 h-5 rounded-full bg-primary flex items-center justify-center">
                  <svg className="w-3 h-3 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                  </svg>
                </div>
              )}

              {image.status === 'processing' && (
                <div className="absolute inset-0 bg-black/30 flex items-center justify-center">
                  <div className="w-10 h-10 border-4 border-white/30 border-t-white rounded-full animate-spin" />
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default BatchGallery;
