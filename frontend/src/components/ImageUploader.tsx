import React, { useRef, useState } from 'react';
import { ALLOWED_TYPES, MAX_FILE_SIZE, MAX_BATCH_SIZE } from '../constants';

interface ImageUploaderProps {
  onImagesSelected: (files: File[]) => void;
  isBatchMode: boolean;
}

const ImageUploader: React.FC<ImageUploaderProps> = ({ onImagesSelected, isBatchMode }) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const validateFile = (file: File): boolean => {
    if (!ALLOWED_TYPES.includes(file.type)) {
      setError(`不支持的文件格式: ${file.name}。请上传 JPG、PNG 或 WebP 格式的图片。`);
      return false;
    }
    if (file.size > MAX_FILE_SIZE) {
      setError(`文件过大: ${file.name}。最大支持 10MB 的图片。`);
      return false;
    }
    return true;
  };

  const handleFiles = (files: FileList | null) => {
    setError(null);
    if (!files || files.length === 0) return;

    const fileArray = Array.from(files).filter(validateFile);
    
    if (fileArray.length > MAX_BATCH_SIZE) {
      setError(`一次最多只能上传 ${MAX_BATCH_SIZE} 张图片。已选择 ${fileArray.length} 张。`);
      return;
    }

    if (fileArray.length > 0) {
      onImagesSelected(fileArray);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    handleFiles(e.dataTransfer.files);
  };

  const handleClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    handleFiles(e.target.files);
    e.target.value = '';
  };

  return (
    <div className="w-full">
      <div
        onClick={handleClick}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        className={`
          relative border-2 border-dashed rounded-2xl p-8 text-center cursor-pointer
          transition-all duration-300 ease-in-out
          ${isDragging 
            ? 'border-primary bg-primary/5 scale-[1.02]' 
            : 'border-gray-300 hover:border-primary hover:bg-gray-50'}
        `}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          multiple={isBatchMode}
          onChange={handleFileInputChange}
          className="hidden"
        />
        
        <div className="flex flex-col items-center gap-4">
          <div className={`
            w-16 h-16 rounded-full flex items-center justify-center
            transition-all duration-300
            ${isDragging ? 'bg-primary/20' : 'bg-gray-100'}
          `}>
            <svg
              className={`w-8 h-8 transition-colors duration-300 ${isDragging ? 'text-primary' : 'text-gray-400'}`}
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
              />
            </svg>
          </div>
          
          <div>
            <p className="text-lg font-medium text-gray-700">
              {isDragging ? '松开鼠标上传图片' : '点击或拖拽图片到此处'}
            </p>
            <p className="text-sm text-gray-400 mt-1">
              支持 JPG、PNG、WebP 格式，单张最大 10MB
              {isBatchMode && `，批量最多 ${MAX_BATCH_SIZE} 张`}
            </p>
          </div>
        </div>
      </div>

      {error && (
        <div className="mt-3 p-3 bg-red-50 border border-red-200 rounded-lg">
          <p className="text-sm text-red-600">{error}</p>
        </div>
      )}
    </div>
  );
};

export default ImageUploader;
