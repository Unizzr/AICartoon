import { ProcessingParams, ArtStyle } from '../types';

interface Pixel {
  r: number;
  g: number;
  b: number;
  a: number;
}

const clamp = (value: number, min: number, max: number): number => {
  return Math.max(min, Math.min(max, value));
};

const getPixel = (data: Uint8ClampedArray, width: number, x: number, y: number): Pixel => {
  const idx = (y * width + x) * 4;
  return {
    r: data[idx],
    g: data[idx + 1],
    b: data[idx + 2],
    a: data[idx + 3],
  };
};

const setPixel = (data: Uint8ClampedArray, width: number, x: number, y: number, pixel: Pixel): void => {
  const idx = (y * width + x) * 4;
  data[idx] = pixel.r;
  data[idx + 1] = pixel.g;
  data[idx + 2] = pixel.b;
  data[idx + 3] = pixel.a;
};

const grayscale = (r: number, g: number, b: number): number => {
  return 0.299 * r + 0.587 * g + 0.114 * b;
};

const adjustSaturation = (pixel: Pixel, saturation: number): Pixel => {
  const gray = grayscale(pixel.r, pixel.g, pixel.b);
  const factor = saturation / 100;
  return {
    r: clamp(gray + (pixel.r - gray) * factor, 0, 255),
    g: clamp(gray + (pixel.g - gray) * factor, 0, 255),
    b: clamp(gray + (pixel.b - gray) * factor, 0, 255),
    a: pixel.a,
  };
};

const applyEdgeDetection = (
  data: Uint8ClampedArray,
  width: number,
  height: number,
  intensity: number
): Uint8ClampedArray => {
  const output = new Uint8ClampedArray(data);
  const threshold = (100 - intensity) * 2.5;

  const sobelX = [-1, 0, 1, -2, 0, 2, -1, 0, 1];
  const sobelY = [-1, -2, -1, 0, 0, 0, 1, 2, 1];

  for (let y = 1; y < height - 1; y++) {
    for (let x = 1; x < width - 1; x++) {
      let gx = 0, gy = 0;
      
      for (let ky = -1; ky <= 1; ky++) {
        for (let kx = -1; kx <= 1; kx++) {
          const pixel = getPixel(data, width, x + kx, y + ky);
          const gray = grayscale(pixel.r, pixel.g, pixel.b);
          const idx = (ky + 1) * 3 + (kx + 1);
          gx += gray * sobelX[idx];
          gy += gray * sobelY[idx];
        }
      }

      const magnitude = Math.sqrt(gx * gx + gy * gy);
      
      if (magnitude > threshold) {
        setPixel(output, width, x, y, { r: 0, g: 0, b: 0, a: 255 });
      }
    }
  }
  return output;
};

const applyPosterization = (pixel: Pixel, levels: number): Pixel => {
  const levelSize = 255 / (levels - 1);
  return {
    r: Math.round(pixel.r / levelSize) * levelSize,
    g: Math.round(pixel.g / levelSize) * levelSize,
    b: Math.round(pixel.b / levelSize) * levelSize,
    a: pixel.a,
  };
};

const applyGaussianBlur = (
  data: Uint8ClampedArray,
  width: number,
  height: number,
  radius: number
): Uint8ClampedArray => {
  const output = new Uint8ClampedArray(data.length);
  const kernelSize = radius * 2 + 1;
  const sigma = radius / 2;
  
  const kernel: number[] = [];
  let sum = 0;
  
  for (let y = 0; y < kernelSize; y++) {
    for (let x = 0; x < kernelSize; x++) {
      const dx = x - radius;
      const dy = y - radius;
      const value = Math.exp(-(dx * dx + dy * dy) / (2 * sigma * sigma));
      kernel.push(value);
      sum += value;
    }
  }
  
  for (let i = 0; i < kernel.length; i++) {
    kernel[i] /= sum;
  }

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      let r = 0, g = 0, b = 0, a = 0;
      
      for (let ky = 0; ky < kernelSize; ky++) {
        for (let kx = 0; kx < kernelSize; kx++) {
          const px = clamp(x + kx - radius, 0, width - 1);
          const py = clamp(y + ky - radius, 0, height - 1);
          const pixel = getPixel(data, width, px, py);
          const weight = kernel[ky * kernelSize + kx];
          
          r += pixel.r * weight;
          g += pixel.g * weight;
          b += pixel.b * weight;
          a += pixel.a * weight;
        }
      }

      setPixel(output, width, x, y, {
        r: Math.round(r),
        g: Math.round(g),
        b: Math.round(b),
        a: Math.round(a),
      });
    }
  }
  return output;
};

export const applyAnimeStyle = (
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  params: ProcessingParams
): void => {
  const imageData = ctx.getImageData(0, 0, width, height);
  let data = imageData.data;

  const intensity = params.intensity / 100;
  const posterLevels = Math.round(10 - intensity * 7);

  for (let i = 0; i < data.length; i += 4) {
    const pixel = {
      r: data[i],
      g: data[i + 1],
      b: data[i + 2],
      a: data[i + 3],
    };

    let processed = adjustSaturation(pixel, params.saturation);
    processed = applyPosterization(processed, posterLevels);

    processed.r = clamp(processed.r + (20 * intensity), 0, 255);
    processed.g = clamp(processed.g + (10 * intensity), 0, 255);
    processed.b = clamp(processed.b + (30 * intensity), 0, 255);

    data[i] = processed.r;
    data[i + 1] = processed.g;
    data[i + 2] = processed.b;
    data[i + 3] = processed.a;
  }

  if (params.lineThickness > 30) {
    const edgeData = applyEdgeDetection(data, width, height, params.lineThickness);
    const newImageData = ctx.createImageData(width, height);
    newImageData.data.set(edgeData);
    ctx.putImageData(newImageData, 0, 0);
  } else {
    ctx.putImageData(imageData, 0, 0);
  }
};

export const applyCartoonStyle = (
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  params: ProcessingParams
): void => {
  const imageData = ctx.getImageData(0, 0, width, height);
  const data = imageData.data;

  const intensity = params.intensity / 100;
  const posterLevels = Math.round(12 - intensity * 8);

  for (let i = 0; i < data.length; i += 4) {
    const pixel = {
      r: data[i],
      g: data[i + 1],
      b: data[i + 2],
      a: data[i + 3],
    };

    let processed = adjustSaturation(pixel, params.saturation + 20);
    processed = applyPosterization(processed, posterLevels);

    processed.r = clamp(processed.r + (30 * intensity), 0, 255);
    processed.g = clamp(processed.g + (20 * intensity), 0, 255);
    processed.b = clamp(processed.b + (10 * intensity), 0, 255);

    data[i] = processed.r;
    data[i + 1] = processed.g;
    data[i + 2] = processed.b;
    data[i + 3] = processed.a;
  }

  ctx.putImageData(imageData, 0, 0);

  if (params.lineThickness > 20) {
    const tempCanvas = document.createElement('canvas');
    tempCanvas.width = width;
    tempCanvas.height = height;
    const tempCtx = tempCanvas.getContext('2d')!;
    tempCtx.drawImage(ctx.canvas, 0, 0);
    
    const edgeCanvas = document.createElement('canvas');
    edgeCanvas.width = width;
    edgeCanvas.height = height;
    const edgeCtx = edgeCanvas.getContext('2d')!;
    edgeCtx.drawImage(ctx.canvas, 0, 0);
    
    const edgeData = edgeCtx.getImageData(0, 0, width, height);
    const edges = applyEdgeDetection(edgeData.data, width, height, params.lineThickness + 10);
    
    for (let i = 0; i < edges.length; i += 4) {
      if (edges[i] === 0 && edges[i + 1] === 0 && edges[i + 2] === 0) {
        edges[i + 3] = clamp(255 * (params.lineThickness / 100) * intensity, 0, 255);
      } else {
        edges[i + 3] = 0;
      }
    }
    
    const newEdgeImageData = edgeCtx.createImageData(width, height);
    newEdgeImageData.data.set(edges);
    edgeCtx.putImageData(newEdgeImageData, 0, 0);
    ctx.drawImage(edgeCanvas, 0, 0);
  }
};

export const applySketchStyle = (
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  params: ProcessingParams
): void => {
  const imageData = ctx.getImageData(0, 0, width, height);
  let data = imageData.data;

  const intensity = params.intensity / 100;
  const blurRadius = Math.round(params.lineThickness / 20);

  for (let i = 0; i < data.length; i += 4) {
    const gray = grayscale(data[i], data[i + 1], data[i + 2]);
    data[i] = gray;
    data[i + 1] = gray;
    data[i + 2] = gray;
  }

  if (blurRadius > 0) {
    const blurredData = applyGaussianBlur(data, width, height, blurRadius);
    data.set(blurredData);
  }

  const inverted = new Uint8ClampedArray(data);
  for (let i = 0; i < inverted.length; i += 4) {
    inverted[i] = 255 - inverted[i];
    inverted[i + 1] = 255 - inverted[i + 1];
    inverted[i + 2] = 255 - inverted[i + 2];
  }

  const blurredInverted = applyGaussianBlur(inverted, width, height, Math.max(1, blurRadius));

  for (let i = 0; i < data.length; i += 4) {
    const colorDodge = (bottom: number, top: number) => {
      if (top === 255) return 255;
      return Math.min(255, (bottom << 8) / (255 - top));
    };

    const r = colorDodge(data[i], blurredInverted[i]);
    const final = clamp(255 - r * intensity, 0, 255);
    
    data[i] = final;
    data[i + 1] = final;
    data[i + 2] = final;
  }

  const newSketchImageData = ctx.createImageData(width, height);
  newSketchImageData.data.set(data);
  ctx.putImageData(newSketchImageData, 0, 0);
};

export const applyInkStyle = (
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  params: ProcessingParams
): void => {
  const imageData = ctx.getImageData(0, 0, width, height);
  let data = imageData.data;

  const intensity = params.intensity / 100;

  for (let i = 0; i < data.length; i += 4) {
    let gray = grayscale(data[i], data[i + 1], data[i + 2]);
    
    gray = gray < 128 ? gray * 0.5 : 255 - (255 - gray) * 0.3;
    gray = clamp(gray, 0, 255);

    const brightness = intensity > 0.5 ? 20 : -10;
    gray = clamp(gray + brightness, 0, 255);

    data[i] = gray;
    data[i + 1] = gray;
    data[i + 2] = gray;
  }

  const blurRadius = Math.round(params.lineThickness / 30);
  if (blurRadius > 0) {
    const blurredData = applyGaussianBlur(data, width, height, blurRadius);
    data.set(blurredData);
  }

  for (let i = 0; i < data.length; i += 4) {
    const value = data[i];
    const threshold1 = 80;
    const threshold2 = 180;
    
    let result: number;
    if (value < threshold1) {
      result = 0;
    } else if (value > threshold2) {
      result = 255;
    } else {
      result = ((value - threshold1) / (threshold2 - threshold1)) * 128 + 64;
    }
    
    data[i] = result;
    data[i + 1] = result;
    data[i + 2] = result;
  }

  const newInkImageData = ctx.createImageData(width, height);
  newInkImageData.data.set(data);
  ctx.putImageData(newInkImageData, 0, 0);
};

export const applyOilStyle = (
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  params: ProcessingParams
): void => {
  const imageData = ctx.getImageData(0, 0, width, height);
  const data = imageData.data;
  const output = new Uint8ClampedArray(data);

  const intensity = params.intensity / 100;
  const radius = Math.round(intensity * 5) + 2;
  const levels = 8;

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const histR: number[] = new Array(levels).fill(0);
      const histG: number[] = new Array(levels).fill(0);
      const histB: number[] = new Array(levels).fill(0);
      const count: number[] = new Array(levels).fill(0);

      for (let dy = -radius; dy <= radius; dy++) {
        for (let dx = -radius; dx <= radius; dx++) {
          const nx = clamp(x + dx, 0, width - 1);
          const ny = clamp(y + dy, 0, height - 1);
          const pixel = getPixel(data, width, nx, ny);
          const avg = grayscale(pixel.r, pixel.g, pixel.b);
          const level = Math.floor((avg / 255) * (levels - 1));

          histR[level] += pixel.r;
          histG[level] += pixel.g;
          histB[level] += pixel.b;
          count[level]++;
        }
      }

      let maxIdx = 0;
      for (let i = 1; i < levels; i++) {
        if (count[i] > count[maxIdx]) {
          maxIdx = i;
        }
      }

      const finalR = Math.round(histR[maxIdx] / count[maxIdx]);
      const finalG = Math.round(histG[maxIdx] / count[maxIdx]);
      const finalB = Math.round(histB[maxIdx] / count[maxIdx]);

      let finalPixel = adjustSaturation(
        { r: finalR, g: finalG, b: finalB, a: 255 },
        params.saturation
      );

      setPixel(output, width, x, y, finalPixel);
    }
  }

  const newOilImageData = ctx.createImageData(width, height);
  newOilImageData.data.set(output);
  ctx.putImageData(newOilImageData, 0, 0);
};

export const applyVintageStyle = (
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  params: ProcessingParams
): void => {
  const imageData = ctx.getImageData(0, 0, width, height);
  const data = imageData.data;

  const intensity = params.intensity / 100;

  for (let i = 0; i < data.length; i += 4) {
    let pixel = {
      r: data[i],
      g: data[i + 1],
      b: data[i + 2],
      a: data[i + 3],
    };

    pixel = adjustSaturation(pixel, params.saturation * 0.7);

    const sepiaR = pixel.r * 0.393 + pixel.g * 0.769 + pixel.b * 0.189;
    const sepiaG = pixel.r * 0.349 + pixel.g * 0.686 + pixel.b * 0.168;
    const sepiaB = pixel.r * 0.272 + pixel.g * 0.534 + pixel.b * 0.131;

    pixel.r = clamp(sepiaR, 0, 255);
    pixel.g = clamp(sepiaG, 0, 255);
    pixel.b = clamp(sepiaB, 0, 255);

    pixel.r = clamp(pixel.r + (20 * intensity), 0, 255);
    pixel.g = clamp(pixel.g - (10 * intensity), 0, 255);
    pixel.b = clamp(pixel.b - (30 * intensity), 0, 255);

    if (intensity > 0.5) {
      const noise = (Math.random() - 0.5) * 20;
      pixel.r = clamp(pixel.r + noise, 0, 255);
      pixel.g = clamp(pixel.g + noise, 0, 255);
      pixel.b = clamp(pixel.b + noise, 0, 255);
    }

    data[i] = pixel.r;
    data[i + 1] = pixel.g;
    data[i + 2] = pixel.b;
    data[i + 3] = pixel.a;
  }

  ctx.putImageData(imageData, 0, 0);

  const gradient = ctx.createRadialGradient(
    width / 2, height / 2, 0,
    width / 2, height / 2, Math.max(width, height) / 1.5
  );
  gradient.addColorStop(0, 'rgba(0,0,0,0)');
  gradient.addColorStop(1, `rgba(0,0,0,${0.4 * intensity})`);
  
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, width, height);
};

export const applyStyle = (
  canvas: HTMLCanvasElement,
  style: ArtStyle,
  params: ProcessingParams
): string => {
  const ctx = canvas.getContext('2d')!;
  const width = canvas.width;
  const height = canvas.height;

  switch (style) {
    case 'anime':
      applyAnimeStyle(ctx, width, height, params);
      break;
    case 'cartoon':
      applyCartoonStyle(ctx, width, height, params);
      break;
    case 'sketch':
      applySketchStyle(ctx, width, height, params);
      break;
    case 'ink':
      applyInkStyle(ctx, width, height, params);
      break;
    case 'oil':
      applyOilStyle(ctx, width, height, params);
      break;
    case 'vintage':
      applyVintageStyle(ctx, width, height, params);
      break;
  }

  return canvas.toDataURL('image/png');
};
