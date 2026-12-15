import { PHOTO_FILTERS, type PhotoFilter, type PhotoboothConfig } from './photobooth-config';

function loadImage(source: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error(`โหลดภาพไม่สำเร็จ: ${source}`));
    image.src = source;
  });
}

function drawFilteredImage(
  context: CanvasRenderingContext2D,
  image: HTMLImageElement,
  x: number,
  y: number,
  width: number,
  height: number,
  filter: PhotoFilter,
): void {
  if (filter === 'normal') {
    context.drawImage(image, x, y, width, height);
    return;
  }

  const filteredCanvas = document.createElement('canvas');
  filteredCanvas.width = width;
  filteredCanvas.height = height;
  const filteredContext = filteredCanvas.getContext('2d', { willReadFrequently: true });
  if (!filteredContext) throw new Error('ไม่สามารถสร้าง Canvas สำหรับปรับสีได้');

  filteredContext.drawImage(image, 0, 0, width, height);
  const pixels = filteredContext.getImageData(0, 0, width, height);

  for (let index = 0; index < pixels.data.length; index += 4) {
    const red = pixels.data[index] ?? 0;
    const green = pixels.data[index + 1] ?? 0;
    const blue = pixels.data[index + 2] ?? 0;

    if (filter === 'grayscale') {
      const gray = Math.round(0.299 * red + 0.587 * green + 0.114 * blue);
      pixels.data[index] = gray;
      pixels.data[index + 1] = gray;
      pixels.data[index + 2] = gray;
    } else if (filter === 'sepia') {
      pixels.data[index] = Math.min(255, Math.round(0.393 * red + 0.769 * green + 0.189 * blue));
      pixels.data[index + 1] = Math.min(255, Math.round(0.349 * red + 0.686 * green + 0.168 * blue));
      pixels.data[index + 2] = Math.min(255, Math.round(0.272 * red + 0.534 * green + 0.131 * blue));
    }
  }

  filteredContext.putImageData(pixels, 0, 0);
  context.drawImage(filteredCanvas, x, y, width, height);
}

export async function composePhotoStrip(
  photos: readonly string[],
  config: PhotoboothConfig,
  selectedFilter: PhotoFilter = 'normal',
): Promise<string> {
  if (photos.length !== config.slots.length) throw new Error('จำนวนรูปภาพไม่ตรงกับจำนวนช่องใน frame');

  const canvas = document.createElement('canvas');
  canvas.width = config.canvasWidth;
  canvas.height = config.canvasHeight;
  const context = canvas.getContext('2d');
  if (!context) throw new Error('ไม่สามารถสร้าง Canvas ได้');

  context.fillStyle = '#fff8ed';
  context.fillRect(0, 0, canvas.width, canvas.height);
  const images = await Promise.all(photos.map(loadImage));
  const filter = PHOTO_FILTERS.find((item) => item.id === selectedFilter)?.id ?? 'normal';
  images.forEach((image, index) => {
    const slot = config.slots[index];
    if (slot) {
      drawFilteredImage(context, image, slot.x, slot.y, slot.width, slot.height, filter);
    }
  });
  const frame = await loadImage(config.frameSrc);
  context.drawImage(frame, 0, 0, config.canvasWidth, config.canvasHeight);
  return canvas.toDataURL('image/png');
}
