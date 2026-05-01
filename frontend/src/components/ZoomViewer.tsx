import React, { useRef, useEffect } from 'react';

interface ZoomViewerProps {
  image: string;
  x: number;
  y: number;
  zoomLevel?: number;
}

const ZoomViewer: React.FC<ZoomViewerProps> = ({ image, x, y, zoomLevel = 3 }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const img = new Image();
    img.crossOrigin = 'anonymous';
    
    img.onload = () => {
      const canvasWidth = canvas.width;
      const canvasHeight = canvas.height;
      
      const viewWidth = canvasWidth / zoomLevel;
      const viewHeight = canvasHeight / zoomLevel;
      
      const sourceX = Math.max(0, Math.min(img.width - viewWidth, (x * img.width) - viewWidth / 2));
      const sourceY = Math.max(0, Math.min(img.height - viewHeight, (y * img.height) - viewHeight / 2));
      
      ctx.clearRect(0, 0, canvasWidth, canvasHeight);
      ctx.drawImage(
        img,
        sourceX, sourceY, viewWidth, viewHeight,
        0, 0, canvasWidth, canvasHeight
      );

      ctx.strokeStyle = '#6366f1';
      ctx.lineWidth = 2;
      ctx.strokeRect(0, 0, canvasWidth, canvasHeight);

      ctx.fillStyle = '#6366f1';
      ctx.fillRect(canvasWidth / 2 - 6, canvasHeight / 2 - 1, 12, 2);
      ctx.fillRect(canvasWidth / 2 - 1, canvasHeight / 2 - 6, 2, 12);
    };

    img.src = image;
  }, [image, x, y, zoomLevel]);

  return (
    <div className="w-full">
      <div className="flex items-center justify-between mb-2">
        <h4 className="text-sm font-medium text-gray-700">局部放大</h4>
        <span className="text-xs text-gray-400">{zoomLevel}x 放大</span>
      </div>
      <div className="bg-gray-100 rounded-lg overflow-hidden border border-gray-200">
        <canvas
          ref={canvasRef}
          width={200}
          height={150}
          className="w-full"
        />
      </div>
      <p className="text-xs text-gray-400 mt-1 text-center">
        鼠标移动到图片上查看放大效果
      </p>
    </div>
  );
};

export default ZoomViewer;
