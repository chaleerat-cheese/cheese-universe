export async function openCamera(): Promise<MediaStream> {
  if (!navigator.mediaDevices?.getUserMedia) {
    throw new Error('กล้องไม่พร้อมใช้งานใน browser นี้ กรุณาใช้ browser รุ่นล่าสุดบน HTTPS หรือ localhost');
  }

  return navigator.mediaDevices.getUserMedia({
    audio: false,
    video: { facingMode: 'user', width: { ideal: 1280 }, height: { ideal: 900 } },
  });
}

export function stopCamera(stream: MediaStream | null): void {
  stream?.getTracks().forEach((track) => track.stop());
}

export async function waitForVideoFrame(video: HTMLVideoElement): Promise<void> {
  if (video.readyState >= HTMLMediaElement.HAVE_CURRENT_DATA && video.videoWidth > 0) return;

  await new Promise<void>((resolve, reject) => {
    const timeout = window.setTimeout(() => {
      window.cancelAnimationFrame(frameRequest);
      reject(new Error('กล้องยังไม่ส่งภาพ กรุณาลองใหม่อีกครั้ง'));
    }, 5000);
    let frameRequest = 0;
    const check = () => {
      if (video.readyState >= HTMLMediaElement.HAVE_CURRENT_DATA && video.videoWidth > 0) {
        window.clearTimeout(timeout);
        resolve();
        return;
      }
      frameRequest = window.requestAnimationFrame(check);
    };
    check();
  });
}

export function captureVideoFrame(video: HTMLVideoElement, width: number, height: number): string {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext('2d');
  if (!context || video.videoWidth === 0 || video.videoHeight === 0) {
    throw new Error('ยังไม่สามารถอ่านภาพจากกล้องได้ กรุณาลองใหม่อีกครั้ง');
  }

  const sourceRatio = video.videoWidth / video.videoHeight;
  const targetRatio = width / height;
  let sourceWidth = video.videoWidth;
  let sourceHeight = video.videoHeight;
  let sourceX = 0;
  let sourceY = 0;
  if (sourceRatio > targetRatio) {
    sourceWidth = video.videoHeight * targetRatio;
    sourceX = (video.videoWidth - sourceWidth) / 2;
  } else {
    sourceHeight = video.videoWidth / targetRatio;
    sourceY = (video.videoHeight - sourceHeight) / 2;
  }

  context.save();
  context.translate(width, 0);
  context.scale(-1, 1);
  context.drawImage(video, sourceX, sourceY, sourceWidth, sourceHeight, 0, 0, width, height);
  context.restore();
  return canvas.toDataURL('image/jpeg', 0.92);
}
