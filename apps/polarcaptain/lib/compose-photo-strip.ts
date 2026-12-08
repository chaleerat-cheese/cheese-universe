import { PHOTO_FILTERS, type PhotoFilter, type PhotoboothConfig } from './photobooth-config';

function loadImage(source: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error(`โหลดภาพไม่สำเร็จ: ${source}`));
    image.src = source;
  });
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
  const filter = PHOTO_FILTERS.find((item) => item.id === selectedFilter)?.canvasValue ?? 'none';
  images.forEach((image, index) => {
    const slot = config.slots[index];
    if (slot) {
      context.filter = filter;
      context.drawImage(image, slot.x, slot.y, slot.width, slot.height);
    }
  });
  context.filter = 'none';
  const frame = await loadImage(config.frameSrc);
  context.drawImage(frame, 0, 0, config.canvasWidth, config.canvasHeight);
  return canvas.toDataURL('image/png');
}
