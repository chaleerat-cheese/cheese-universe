export type PhotoSlot = {
  x: number;
  y: number;
  width: number;
  height: number;
};

export type PhotoboothConfig = {
  canvasWidth: number;
  canvasHeight: number;
  frameSrc: string;
  slots: readonly PhotoSlot[];
};

export type PhotoFilter = 'normal' | 'grayscale' | 'sepia';

export const PHOTO_FILTERS: readonly { id: PhotoFilter; label: string; canvasValue: string }[] = [
  { id: 'normal', label: 'สีปกติ', canvasValue: 'none' },
  { id: 'grayscale', label: 'ขาวดำ', canvasValue: 'grayscale(100%)' },
  { id: 'sepia', label: 'ซีเปีย', canvasValue: 'sepia(100%)' },
];


export const CHRISTMAS_FRAME: PhotoboothConfig = {
  canvasWidth: 600,
  canvasHeight: 1800,
  frameSrc: '/frames/bearchristmasred-frame.png',
  slots: [
    { x: 50, y: 50, width: 500, height: 350 },
    { x: 50, y: 430, width: 500, height: 350 },
    { x: 50, y: 810, width: 500, height: 350 },
    { x: 50, y: 1190, width: 500, height: 350 },
  ],
};
