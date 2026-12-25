'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';
import {
  captureVideoFrame,
  openCamera,
  stopCamera,
  waitForVideoFrame,
} from '../lib/camera';
import { composePhotoStrip } from '../lib/compose-photo-strip';
import {
  CHRISTMAS_FRAME,
  PHOTO_FILTERS,
  type PhotoFilter,
} from '../lib/photobooth-config';

type Phase =
  | 'idle'
  | 'requesting'
  | 'countdown'
  | 'review'
  | 'retaking'
  | 'result'
  | 'error';
type Language = 'th' | 'en';
const PHOTO_COUNT = CHRISTMAS_FRAME.slots.length;
const LANGUAGE_STORAGE_KEY = 'polarcaptain-language';
const COPY = {
  th: {
    languageLabel: 'เลือกภาษา',
    thaiLabel: 'ภาษาไทย',
    englishLabel: 'ภาษาอังกฤษ',
    village: 'หน้าแรก',
    photobooth: 'กิจกรรม',
    about: 'เกี่ยวกับเรา',
    giveaway: 'ของขวัญ',
    menuOpen: 'เปิดเมนู',
    menuClose: 'ปิดเมนู',
    heroKicker: 'PolarCaptain Village',
    heroTitle: 'ช่วงเวลาคริสต์มาสของเรา',
    heroDescriptionLine1: 'เลือกกิจกรรมที่อยากทำ',
    heroDescriptionLine2: 'แล้วเก็บความทรงจำเล็ก ๆ กลับบ้าน',
    featureSelectionTitle: 'เลือกฟีเจอร์ที่อยากเล่น',
    christmasTopAlt: 'ภาพตกแต่งคริสต์มาสของ PolarCaptain',
    letterTitle: 'ตกแต่งต้นคริสต์มาส',
    letterDescription: 'แต่งต้นคริสต์มาสในแบบของคุณ พร้อมการ์ดและของตกแต่ง',
    photoCardTitle: 'Christmas Photobooth',
    photoCardDescription:
      'ถ่ายรูปสนุก ๆ 4 ใบ แล้วเก็บเป็น photo strip กลับบ้าน',
    openFunction: 'เปิดฟังก์ชัน',
    photoboothPageTitle: 'Christmas Photobooth',
    photoboothPageDescription: 'พร้อมสร้าง photo strip ของคุณแล้วหรือยัง?',
    startPhotobooth: 'เริ่มถ่ายรูป',
    boothAlt: 'ตู้ถ่ายรูป PolarCaptain',
    photoStripAlt: 'โฟโต้สตริปคริสต์มาส',
    chooseTone: 'เลือกโทนสี',
    filterLabel: 'ตัวเลือกฟิลเตอร์รูปภาพ',
    filters: { normal: 'สีปกติ', grayscale: 'ขาวดำ', sepia: 'ซีเปีย' },
    saveImage: 'บันทึกรูป',
    backToPhotos: 'กลับไปดูรูป',
    retakeAll: 'ถ่ายใหม่',
    saveGuideLabel: 'บันทึกรูปภาพ',
    saveGuideTitle: 'กดค้างที่รูปเพื่อเซฟ',
    saveGuideText:
      'กดค้างบนรูป Photo Strip ด้านบน แล้วเลือก “บันทึกรูปภาพ” หรือ “ดาวน์โหลดรูปภาพ”',
    understood: 'เข้าใจแล้ว',
    reviewTitle: 'ตรวจรูปก่อนรวม',
    reviewDescription:
      'ถ้าชอบรูปไหนแล้ว กดรวมรูปได้เลย หรือถ่ายใหม่เฉพาะใบนั้น',
    photoNumber: (number: number) => `รูปที่ ${number}`,
    retakePhoto: (number: number) => `ถ่ายรูปที่ ${number} ใหม่`,
    combinePhotos: 'รวมรูปและดูผล',
    retakeAllPhotos: 'ถ่ายใหม่ทั้งหมด',
    startPrompt: 'กด Start เพื่อถ่ายรูปที่ 1',
    nextPrompt: (current: number, next: number) =>
      `รูปที่ ${current} พร้อมแล้ว กด Start เพื่อถ่ายรูปที่ ${next}`,
    requestingCamera: 'กำลังขอสิทธิ์ใช้กล้อง...',
    preparingRetake: (number: number) =>
      `กำลังเตรียมถ่ายรูปที่ ${number} ใหม่...`,
    photoProgress: (current: number, total: number) =>
      `รูปที่ ${current} / ${total}`,
    retry: 'ลองใหม่',
    busyTaking: (number: number, total: number) =>
      `กำลังถ่ายรูป ${number}/${total}`,
    start: 'Start',
    startNext: (number: number) => `Start รูปที่ ${number}`,
    uploadPhotos: 'อัปโหลดรูป',
    uploadPhoto: (number: number) => `อัปโหลดรูปที่ ${number} ใหม่`,
    uploadHintTitle: 'ก่อนอัปโหลดรูป',
    uploadHint: 'รูปจะถูกครอปให้พอดีช่องโดยไม่ยืดหรือบีบภาพ',
    continueUpload: 'เลือกรูปภาพ',
    capturedPhotos: 'รูปที่ถ่ายแล้ว',
    browserOnly: 'รูปจะถูกประมวลผลใน browser เท่านั้น และจะไม่ถูกอัปโหลด',
    cameraPreviewMissing: 'ไม่พบ video preview',
    slotMissing: 'ไม่พบตำแหน่ง photo slot',
    genericError: 'เกิดข้อผิดพลาด กรุณาลองใหม่อีกครั้ง',
  },
  en: {
    languageLabel: 'Choose language',
    thaiLabel: 'Thai',
    englishLabel: 'English',
    village: 'Home',
    photobooth: 'Activity',
    about: 'About us',
    giveaway: 'Gifts',
    menuOpen: 'Open menu',
    menuClose: 'Close menu',
    heroKicker: 'PolarCaptain Village',
    heroTitle: 'Christmas moments made for you',
    heroDescriptionLine1: 'Choose a little activity',
    heroDescriptionLine2: 'and take a memory home with you.',
    featureSelectionTitle: 'Choose a feature',
    christmasTopAlt: 'PolarCaptain Christmas artwork',
    letterTitle: 'Decorate a Christmas Tree',
    letterDescription:
      'Create your own Christmas tree with cards and decorations.',
    photoCardTitle: 'Christmas Photobooth',
    photoCardDescription:
      'Take 4 fun photos and bring home your own photo strip.',
    openFunction: 'Open feature',
    photoboothPageTitle: 'Christmas Photobooth',
    photoboothPageDescription: 'Ready to create your own photo strip?',
    startPhotobooth: 'Start taking photos',
    boothAlt: 'PolarCaptain photobooth',
    photoStripAlt: 'Christmas photo strip',
    chooseTone: 'Choose a color tone',
    filterLabel: 'Photo filter options',
    filters: { normal: 'Original', grayscale: 'Black & white', sepia: 'Sepia' },
    saveImage: 'Save image',
    backToPhotos: 'Back to photos',
    retakeAll: 'Retake',
    saveGuideLabel: 'Save image',
    saveGuideTitle: 'Press and hold the image to save',
    saveGuideText:
      'Press and hold the Photo Strip above, then choose “Save Image” or “Download Image”.',
    understood: 'Got it',
    reviewTitle: 'Review your photos',
    reviewDescription:
      'Combine them when you are ready, or retake one photo at a time.',
    photoNumber: (number: number) => `Photo ${number}`,
    retakePhoto: (number: number) => `Retake photo ${number}`,
    combinePhotos: 'Combine photos',
    retakeAllPhotos: 'Retake all photos',
    startPrompt: 'Press Start to take photo 1',
    nextPrompt: (current: number, next: number) =>
      `Photo ${current} is ready. Press Start to take photo ${next}`,
    requestingCamera: 'Requesting camera access...',
    preparingRetake: (number: number) =>
      `Preparing to retake photo ${number}...`,
    photoProgress: (current: number, total: number) =>
      `Photo ${current} / ${total}`,
    retry: 'Try again',
    busyTaking: (number: number, total: number) =>
      `Taking photo ${number}/${total}`,
    start: 'Start',
    startNext: (number: number) => `Start photo ${number}`,
    uploadPhotos: 'Upload photos',
    uploadPhoto: (number: number) => `Upload photo ${number} again`,
    uploadHintTitle: 'Before uploading',
    uploadHint: 'Images are cropped to fit the photo strip without stretching.',
    continueUpload: 'Choose images',
    capturedPhotos: 'Captured photos',
    browserOnly:
      'Photos are processed in your browser only and are never uploaded.',
    cameraPreviewMissing: 'Camera preview was not found.',
    slotMissing: 'Photo slot was not found.',
    genericError: 'Something went wrong. Please try again.',
  },
} as const;

function translateError(
  message: string,
  copy: (typeof COPY)[Language],
): string {
  if (message.includes('video preview')) return copy.cameraPreviewMissing;
  if (message.includes('photo slot')) return copy.slotMissing;
  return copy.genericError;
}

const SNOWFLAKES = Array.from({ length: 28 }, (_, index) => ({
  id: index,
  left: `${(index * 37) % 101}%`,
  delay: `${-((index * 0.73) % 9)}s`,
  duration: `${7 + (index % 6)}s`,
  size: `${8 + (index % 4) * 3}px`,
  drift: `${(index % 2 === 0 ? 1 : -1) * (12 + (index % 5) * 8)}px`,
}));

function Snowfall() {
  return (
    <div aria-hidden="true" className="snowfall">
      {SNOWFLAKES.map((flake) => (
        <span
          className="snowflake"
          key={flake.id}
          style={
            {
              '--snow-delay': flake.delay,
              '--snow-drift': flake.drift,
              '--snow-duration': flake.duration,
              '--snow-left': flake.left,
              '--snow-size': flake.size,
            } as React.CSSProperties
          }
        >
          ❄
        </span>
      ))}
    </div>
  );
}

function CameraIcon() {
  return (
    <svg
      aria-hidden="true"
      fill="none"
      height="20"
      viewBox="0 0 24 24"
      width="20"
    >
      <path
        d="M4 7.5h3l1.4-2h5.2l1.4 2H20a1.5 1.5 0 0 1 1.5 1.5v8A1.5 1.5 0 0 1 20 18.5H4A1.5 1.5 0 0 1 2.5 17V9A1.5 1.5 0 0 1 4 7.5Z"
        stroke="currentColor"
        strokeWidth="1.8"
      />
      <circle cx="12" cy="13" r="3.2" stroke="currentColor" strokeWidth="1.8" />
    </svg>
  );
}

function LanguageSwitcher({
  language,
  onChange,
}: {
  language: Language;
  onChange: (language: Language) => void;
}) {
  const copy = COPY[language];

  return (
    <div
      className="language-switcher"
      aria-label={copy.languageLabel}
      role="group"
    >
      <button
        aria-label={copy.thaiLabel}
        aria-pressed={language === 'th'}
        className={`language-switcher__button ${language === 'th' ? 'language-switcher__button--active' : ''}`}
        onClick={() => onChange('th')}
        type="button"
      >
        <span aria-hidden="true">🇹🇭</span> TH
      </button>
      <button
        aria-label={copy.englishLabel}
        aria-pressed={language === 'en'}
        className={`language-switcher__button ${language === 'en' ? 'language-switcher__button--active' : ''}`}
        onClick={() => onChange('en')}
        type="button"
      >
        <span aria-hidden="true">🇬🇧</span> EN
      </button>
    </div>
  );
}

function HeroPhotoBooth({ language }: { language: Language }) {
  const copy = COPY[language];

  return (
    <div className="pt-4">
      <section
        className="hero-section hero-section--functions"
        id="village"
        aria-labelledby="hero-title"
      >
        {/* <img
        className="christmastop-art"
        src="/christmastop.JPG"
        alt={copy.christmasTopAlt}
      /> */}
        <div className="hero-copy hero-copy--centered">
          {/* <p className="doodle-label text-sm font-bold uppercase tracking-[0.3em]">
          {copy.heroKicker}
        </p> */}
          <h1
            className="photobooth-title mt-3 text-4xl font-black tracking-tight sm:text-6xl"
            id="hero-title"
          >
            {copy.heroTitle} <span aria-hidden="true">🎄</span>
          </h1>
          <p className="hero-copy__description mt-4 max-w-xl text-base text-[#795f52] sm:text-lg">
            <span>{copy.heroDescriptionLine1}</span>
            <br className="hero-copy__mobile-break" />{' '}
            <span>{copy.heroDescriptionLine2}</span>
          </p>
        </div>

        <section
          className="feature-selection-section"
          aria-labelledby="feature-selection-title"
        >
          <h2 className="feature-selection-title" id="feature-selection-title">
            {copy.featureSelectionTitle}
          </h2>
          <div className="function-card-grid">
            <a
              className="function-card function-card--photobooth"
              href="/photobooth"
            >
              <img
                className="function-card-photobooth__icon function-card-photobooth__icon--image"
                src="/photoboothiconpic.PNG"
                alt={copy.photoCardTitle}
              />
              <div className="function-card__body">
                {/* <p className="function-card__eyebrow">PolarCaptain Studio</p> */}
                <h2>{copy.photoCardTitle}</h2>
                <p>{copy.photoCardDescription}</p>
              </div>
              <span className="function-card__arrow" aria-hidden="true">
                ↗
              </span>
            </a>
            <a className="function-card function-card--letter" href="/letter">
              <img
                className="function-card__icon function-card__icon--image"
                src="/christmasdecorator.png"
                alt=""
                aria-hidden="true"
              />
              <div className="function-card__body">
                <h4>{copy.letterTitle}</h4>
                <p>{copy.letterDescription}</p>
              </div>
              <span className="function-card__arrow" aria-hidden="true">
                ↗
              </span>
            </a>
          </div>
        </section>
        <footer className="landing-page__credit" id="about">
          <p>ช่องทาง Instagram</p>
          <div className="landing-page__social-links">
            <a
              href="https://www.instagram.com/polarcaptain/"
              rel="noreferrer"
              target="_blank"
            >
              IG: polarcaptain
            </a>
            <a
              href="https://www.instagram.com/bbbabycheese/"
              rel="noreferrer"
              target="_blank"
            >
              IG: bbbabycheese
            </a>
          </div>
          <p>Develop by bbbabycheese / polarcaptain</p>
        </footer>
      </section>
    </div>
  );
}

function PhotoboothHero({ language }: { language: Language }) {
  const copy = COPY[language];

  return (
    <section
      className="photobooth-hero"
      aria-labelledby="photobooth-hero-title"
    >
      <div className="hero-copy hero-copy--centered">
        {/* <p className="doodle-label text-sm font-bold uppercase tracking-[0.3em]">
          PolarCaptain Studio
        </p> */}
        <h1
          className="photobooth-title mt-3 text-4xl font-black tracking-tight sm:text-6xl"
          id="photobooth-hero-title"
        >
          {copy.photoboothPageTitle} <span aria-hidden="true">🎄</span>
        </h1>
        <p className="hero-copy__description mt-4 text-base text-[#795f52] sm:text-lg">
          {copy.photoboothPageDescription}
        </p>
      </div>
      <div className="hero-stage hero-stage--centered">
        <div
          className="hero-visual"
          style={
            {
              '--photo-exit-distance': '13%',
              '--photo-width': '11%',
              '--print-slot-x': '24.7%',
              '--print-slot-y': '57.6%',
            } as React.CSSProperties
          }
        >
          <div aria-hidden="true" className="hero-photo-track">
            <img className="hero-photo" src="/preview.png" alt="" />
          </div>
          <span aria-hidden="true" className="hero-print-lip" />
          <img
            className="hero-booth"
            src="/photobooth.png"
            alt={copy.boothAlt}
          />
        </div>
        <a
          className="doodle-button doodle-button--dark hero-copy__cta mt-5 inline-flex px-7 py-3 font-bold"
          href="#photobooth-camera"
        >
          <span className="doodle-icon" aria-hidden="true">
            ✦
          </span>
          {copy.startPhotobooth}
        </a>
      </div>
    </section>
  );
}

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') resolve(reader.result);
      else reject(new Error('Unable to read image'));
    };
    reader.onerror = () =>
      reject(reader.error ?? new Error('Unable to read image'));
    reader.readAsDataURL(file);
  });
}

function loadImageFromDataUrl(source: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error('Unable to load image'));
    image.src = source;
  });
}

async function cropFileToSize(
  file: File,
  targetWidth: number,
  targetHeight: number,
): Promise<string> {
  const source = await readFileAsDataUrl(file);
  const image = await loadImageFromDataUrl(source);
  const targetRatio = targetWidth / targetHeight;
  const sourceRatio = image.naturalWidth / image.naturalHeight;
  let sourceWidth = image.naturalWidth;
  let sourceHeight = image.naturalHeight;
  let sourceX = 0;
  let sourceY = 0;

  if (sourceRatio > targetRatio) {
    sourceWidth = image.naturalHeight * targetRatio;
    sourceX = (image.naturalWidth - sourceWidth) / 2;
  } else {
    sourceHeight = image.naturalWidth / targetRatio;
    sourceY = (image.naturalHeight - sourceHeight) / 2;
  }

  const canvas = document.createElement('canvas');
  canvas.width = targetWidth;
  canvas.height = targetHeight;
  const context = canvas.getContext('2d');
  if (!context) throw new Error('Unable to create image canvas');

  context.drawImage(
    image,
    sourceX,
    sourceY,
    sourceWidth,
    sourceHeight,
    0,
    0,
    targetWidth,
    targetHeight,
  );
  return canvas.toDataURL('image/jpeg', 0.92);
}

function wait(
  milliseconds: number,
  timers: React.MutableRefObject<Set<number>>,
): Promise<void> {
  return new Promise((resolve) => {
    const timer = window.setTimeout(() => {
      timers.current.delete(timer);
      resolve();
    }, milliseconds);
    timers.current.add(timer);
  });
}

export default function PolarCaptainPage() {
  const pathname = usePathname();
  const isPhotoboothPage = pathname === '/photobooth';
  const videoRef = useRef<HTMLVideoElement>(null);
  const uploadInputRef = useRef<HTMLInputElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const timersRef = useRef<Set<number>>(new Set());
  const sessionRef = useRef(0);
  const [phase, setPhase] = useState<Phase>('idle');
  const [countdown, setCountdown] = useState<number | null>(null);
  const [photoNumber, setPhotoNumber] = useState(0);
  const [result, setResult] = useState<string | null>(null);
  const [capturedPhotos, setCapturedPhotos] = useState<string[]>([]);
  const [selectedFilter, setSelectedFilter] = useState<PhotoFilter>('normal');
  const [error, setError] = useState<string | null>(null);
  const [showMobileSaveGuide, setShowMobileSaveGuide] = useState(false);
  const [showUploadHint, setShowUploadHint] = useState(false);
  const [uploadTargetIndex, setUploadTargetIndex] = useState<number | null>(
    null,
  );
  const [isNavOpen, setIsNavOpen] = useState(false);
  const [language, setLanguage] = useState<Language>('th');
  const [languageLoaded, setLanguageLoaded] = useState(false);
  const copy = COPY[language];

  useEffect(() => {
    const storedLanguage = window.localStorage.getItem(LANGUAGE_STORAGE_KEY);
    if (storedLanguage === 'th' || storedLanguage === 'en') {
      setLanguage(storedLanguage);
    }
    setLanguageLoaded(true);
  }, []);

  useEffect(() => {
    if (languageLoaded) {
      window.localStorage.setItem(LANGUAGE_STORAGE_KEY, language);
    }
  }, [language, languageLoaded]);

  const openUploadPicker = (targetIndex: number | null = null) => {
    setUploadTargetIndex(targetIndex);
    setShowUploadHint(true);
  };

  const continueUpload = () => {
    setShowUploadHint(false);
    uploadInputRef.current?.click();
  };

  const cancelTimers = useCallback(() => {
    timersRef.current.forEach((timer) => window.clearTimeout(timer));
    timersRef.current.clear();
  }, []);

  const closeCamera = useCallback(() => {
    stopCamera(streamRef.current);
    streamRef.current = null;
    if (videoRef.current) videoRef.current.srcObject = null;
  }, []);

  const resetSession = useCallback(() => {
    sessionRef.current += 1;
    cancelTimers();
    closeCamera();
    setPhase('idle');
    setCountdown(null);
    setPhotoNumber(0);
    setResult(null);
    setCapturedPhotos([]);
    setSelectedFilter('normal');
    setError(null);
    setShowMobileSaveGuide(false);
  }, [cancelTimers, closeCamera]);

  const startSession = useCallback(async () => {
    if (phase === 'requesting' || phase === 'countdown' || phase === 'retaking')
      return;
    if (capturedPhotos.length >= PHOTO_COUNT) {
      setPhase('review');
      return;
    }

    const photoIndex = capturedPhotos.length;
    const sessionId = sessionRef.current + 1;
    sessionRef.current = sessionId;
    cancelTimers();
    setError(null);
    setResult(null);
    setSelectedFilter('normal');
    setPhotoNumber(photoIndex + 1);
    setPhase('requesting');

    try {
      const stream = await openCamera();
      if (sessionRef.current !== sessionId) {
        stopCamera(stream);
        return;
      }
      streamRef.current = stream;
      if (!videoRef.current) throw new Error('ไม่พบ video preview');
      videoRef.current.srcObject = stream;
      await videoRef.current.play();
      await waitForVideoFrame(videoRef.current);

      setPhase('countdown');
      for (let seconds = 3; seconds > 0; seconds -= 1) {
        if (sessionRef.current !== sessionId) return;
        setCountdown(seconds);
        await wait(1000, timersRef);
      }

      if (sessionRef.current !== sessionId || !videoRef.current) return;
      setCountdown(null);
      await waitForVideoFrame(videoRef.current);
      const slot = CHRISTMAS_FRAME.slots[photoIndex];
      if (!slot) throw new Error('ไม่พบตำแหน่ง photo slot');
      const photo = captureVideoFrame(
        videoRef.current,
        slot.width,
        slot.height,
      );
      const nextPhotos = [...capturedPhotos, photo];
      closeCamera();
      setCapturedPhotos(nextPhotos);
      setPhotoNumber(nextPhotos.length + 1);
      setPhase(nextPhotos.length === PHOTO_COUNT ? 'review' : 'idle');
    } catch (caught) {
      closeCamera();
      if (sessionRef.current !== sessionId) return;
      setError(
        caught instanceof Error
          ? translateError(caught.message, copy)
          : copy.genericError,
      );
      setPhase('error');
    }
  }, [cancelTimers, capturedPhotos, closeCamera, copy, phase]);

  const retakePhoto = async (photoIndex: number) => {
    if (isBusy || photoIndex < 0 || photoIndex >= PHOTO_COUNT) return;

    const sessionId = sessionRef.current + 1;
    sessionRef.current = sessionId;
    cancelTimers();
    setError(null);
    setCountdown(null);
    setPhase('retaking');
    setPhotoNumber(photoIndex + 1);

    try {
      const stream = await openCamera();
      if (sessionRef.current !== sessionId) {
        stopCamera(stream);
        return;
      }
      streamRef.current = stream;
      if (!videoRef.current) throw new Error('ไม่พบ video preview');
      videoRef.current.srcObject = stream;
      await videoRef.current.play();
      await waitForVideoFrame(videoRef.current);

      for (let seconds = 3; seconds > 0; seconds -= 1) {
        if (sessionRef.current !== sessionId) return;
        setCountdown(seconds);
        await wait(1000, timersRef);
      }
      if (sessionRef.current !== sessionId || !videoRef.current) return;
      setCountdown(null);
      await waitForVideoFrame(videoRef.current);
      const slot = CHRISTMAS_FRAME.slots[photoIndex];
      if (!slot) throw new Error('ไม่พบตำแหน่ง photo slot');
      const replacement = captureVideoFrame(
        videoRef.current,
        slot.width,
        slot.height,
      );
      const nextPhotos = [...capturedPhotos];
      nextPhotos[photoIndex] = replacement;
      closeCamera();
      setCapturedPhotos(nextPhotos);
      setPhase('review');
    } catch (caught) {
      closeCamera();
      if (sessionRef.current !== sessionId) return;
      setError(
        caught instanceof Error
          ? translateError(caught.message, copy)
          : copy.genericError,
      );
      setPhase('error');
    }
  };

  const composeReviewedPhotos = async () => {
    if (capturedPhotos.length !== PHOTO_COUNT) return;
    const composed = await composePhotoStrip(
      capturedPhotos,
      CHRISTMAS_FRAME,
      selectedFilter,
    );
    setResult(composed);
    setPhase('result');
  };

  const backToReview = () => {
    setResult(null);
    setPhase('review');
  };

  const selectFilter = async (filter: PhotoFilter) => {
    if (capturedPhotos.length !== PHOTO_COUNT) return;
    setSelectedFilter(filter);
    const composed = await composePhotoStrip(
      capturedPhotos,
      CHRISTMAS_FRAME,
      filter,
    );
    setResult(composed);
  };

  const handlePhotoUpload = async (
    event: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const targetIndex = uploadTargetIndex;
    const files = Array.from(event.target.files ?? []).slice(
      0,
      targetIndex === null ? PHOTO_COUNT - capturedPhotos.length : 1,
    );
    event.target.value = '';
    setUploadTargetIndex(null);
    if (files.length === 0) return;

    try {
      if (targetIndex !== null) {
        const slot = CHRISTMAS_FRAME.slots[targetIndex];
        const file = files[0];
        if (!slot || !file) throw new Error('Photo slot was not found.');
        const replacement = await cropFileToSize(file, slot.width, slot.height);
        setError(null);
        setCapturedPhotos((photos) => {
          const nextPhotos = [...photos];
          nextPhotos[targetIndex] = replacement;
          return nextPhotos;
        });
        setPhase('review');
        return;
      }

      const uploadedPhotos = await Promise.all(
        files.map((file, index) => {
          const slot = CHRISTMAS_FRAME.slots[capturedPhotos.length + index];
          if (!slot) throw new Error('Photo slot was not found.');
          return cropFileToSize(file, slot.width, slot.height);
        }),
      );
      const nextPhotos = [...capturedPhotos, ...uploadedPhotos];
      setError(null);
      setCapturedPhotos(nextPhotos);
      setPhotoNumber(nextPhotos.length + 1);
      setPhase(nextPhotos.length === PHOTO_COUNT ? 'review' : 'idle');
    } catch {
      setError(copy.genericError);
      setPhase('error');
    }
  };

  useEffect(
    () => () => {
      sessionRef.current += 1;
      cancelTimers();
      closeCamera();
    },
    [cancelTimers, closeCamera],
  );

  const saveImage = () => {
    if (!result) return;

    const isMobileDevice =
      navigator.maxTouchPoints > 0 ||
      window.matchMedia('(pointer: coarse)').matches;

    if (isMobileDevice) {
      setShowMobileSaveGuide(true);
      return;
    }

    const link = document.createElement('a');
    link.href = result;
    link.download = 'polarcaptain-christmas-2026.png';
    link.click();
  };

  const isBusy =
    phase === 'requesting' || phase === 'countdown' || phase === 'retaking';

  return (
    <main
      className={`${isPhotoboothPage ? 'photobooth-page' : 'landing-page'} min-h-screen px-4 py-8 sm:px-8 ${phase === 'review' ? 'review-stage' : ''}`}
    >
      {phase === 'review' && <Snowfall />}
      <header
        className="site-nav relative z-10 mx-auto max-w-5xl"
        id="top"
        aria-label="Main navigation"
      >
        <div className="site-nav__identity">
          <a className="site-nav__brand" href="#top">
            PolarCaptain 🧸
          </a>
          <button
            aria-expanded={isNavOpen}
            aria-label={isNavOpen ? copy.menuClose : copy.menuOpen}
            className="site-nav__toggle"
            onClick={() => setIsNavOpen((open) => !open)}
            type="button"
          >
            <span aria-hidden="true">{isNavOpen ? '×' : '☰'}</span>
          </button>
        </div>
        <div className="site-nav__actions">
          <nav
            className={`site-nav__links ${isNavOpen ? 'site-nav__links--open' : ''}`}
            aria-label="Primary"
          >
            <a
              className="site-nav__link"
              href="/"
              onClick={() => setIsNavOpen(false)}
            >
              {copy.village}
            </a>
            <a
              className="site-nav__link"
              href="/"
              onClick={() => setIsNavOpen(false)}
            >
              {copy.photobooth}
            </a>
            <a
              className="site-nav__link"
              href="/giveaway"
              onClick={() => setIsNavOpen(false)}
            >
              {copy.giveaway}
            </a>
            <a
              className="site-nav__link"
              href="#about"
              onClick={() => setIsNavOpen(false)}
            >
              {copy.about}
            </a>
          </nav>
          <LanguageSwitcher language={language} onChange={setLanguage} />
        </div>
      </header>
      {isPhotoboothPage ? (
        <PhotoboothHero language={language} />
      ) : (
        <HeroPhotoBooth language={language} />
      )}
      {isPhotoboothPage && (
        <section
          className="photobooth-section relative z-10 mx-auto flex min-h-[calc(100vh-9rem)] max-w-5xl flex-col items-center justify-center"
          id="photobooth-camera"
        >
          <input
            ref={uploadInputRef}
            accept="image/*"
            className="sr-only"
            multiple
            onChange={handlePhotoUpload}
            type="file"
          />
          {phase === 'result' && result ? (
            <>
              <div className="flex w-full max-w-sm flex-col items-center gap-5">
                <div className="doodle-card overflow-hidden bg-white p-3">
                  <img
                    className="max-h-[65vh] w-full"
                    src={result}
                    alt={copy.photoStripAlt}
                  />
                </div>
                <div className="text-center">
                  <p className="mb-3 text-sm font-bold">{copy.chooseTone}</p>
                  <div
                    className="flex flex-wrap justify-center gap-2"
                    role="group"
                    aria-label={copy.filterLabel}
                  >
                    {PHOTO_FILTERS.map((filter) => (
                      <button
                        className={`doodle-button px-4 py-2 text-sm font-bold ${selectedFilter === filter.id ? 'doodle-button--dark' : ''}`}
                        key={filter.id}
                        onClick={() => void selectFilter(filter.id)}
                        type="button"
                      >
                        {copy.filters[filter.id]}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="flex flex-wrap justify-center gap-3">
                  <button
                    className="doodle-button doodle-button--dark px-6 py-3 font-bold"
                    onClick={saveImage}
                    type="button"
                  >
                    <span className="doodle-icon" aria-hidden="true">
                      ↓
                    </span>
                    {copy.saveImage}
                  </button>
                  <button
                    className="doodle-button px-6 py-3 font-bold"
                    onClick={backToReview}
                    type="button"
                  >
                    <span className="doodle-icon" aria-hidden="true">
                      ←
                    </span>
                    {copy.backToPhotos}
                  </button>
                  <button
                    className="doodle-button px-6 py-3 font-bold"
                    onClick={resetSession}
                    type="button"
                  >
                    <span className="doodle-icon" aria-hidden="true">
                      ↻
                    </span>
                    {copy.retakeAll}
                  </button>
                </div>
              </div>
              {showMobileSaveGuide && (
                <div
                  aria-labelledby="mobile-save-guide-title"
                  aria-modal="true"
                  className="mobile-save-dialog"
                  role="dialog"
                >
                  <div className="mobile-save-dialog__card">
                    <p className="doodle-label text-sm font-bold uppercase tracking-[0.2em]">
                      {copy.saveGuideLabel}
                    </p>
                    <h2
                      className="mt-3 text-2xl font-black"
                      id="mobile-save-guide-title"
                    >
                      {copy.saveGuideTitle}
                    </h2>
                    <p className="mt-3 text-sm leading-7 text-[#795f52]">
                      {copy.saveGuideText}
                    </p>
                    <button
                      className="doodle-button doodle-button--dark mt-5 px-6 py-3 font-bold"
                      onClick={() => setShowMobileSaveGuide(false)}
                      type="button"
                    >
                      {copy.understood}
                    </button>
                  </div>
                </div>
              )}
              {showUploadHint && (
                <div
                  aria-labelledby="upload-hint-title"
                  aria-modal="true"
                  className="mobile-save-dialog"
                  role="dialog"
                >
                  <div className="mobile-save-dialog__card">
                    <p className="doodle-label text-sm font-bold uppercase tracking-[0.2em]">
                      {copy.uploadPhotos}
                    </p>
                    <h2
                      className="mt-3 text-2xl font-black"
                      id="upload-hint-title"
                    >
                      {copy.uploadHintTitle}
                    </h2>
                    <p className="mt-3 text-sm leading-7 text-[#795f52]">
                      {copy.uploadHint}
                    </p>
                    <div className="mt-5 flex justify-center gap-2">
                      <button
                        className="doodle-button px-5 py-2 font-bold"
                        onClick={() => setShowUploadHint(false)}
                        type="button"
                      >
                        {copy.understood}
                      </button>
                      <button
                        className="doodle-button doodle-button--dark px-5 py-2 font-bold"
                        onClick={continueUpload}
                        type="button"
                      >
                        {copy.continueUpload}
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </>
          ) : phase === 'review' ? (
            <div className="w-full max-w-3xl">
              <div className="mb-6 text-center">
                <h2 className="text-3xl font-black tracking-tight">
                  {copy.reviewTitle}
                </h2>
                <p className="review-copy mt-2">{copy.reviewDescription}</p>
              </div>
              <div className="review-grid">
                {capturedPhotos.map((photo, index) => (
                  <article className="review-card" key={`${photo}-${index}`}>
                    <div className="review-card__image-wrap">
                      <img
                        className="review-card__image"
                        src={photo}
                        alt={copy.photoNumber(index + 1)}
                      />
                    </div>
                    <p className="review-card__label">
                      {copy.photoNumber(index + 1)}
                    </p>
                    <div className="review-card__actions">
                      <button
                        aria-label={copy.retakePhoto(index + 1)}
                        className="review-card__retake"
                        onClick={() => void retakePhoto(index)}
                        type="button"
                      >
                        <CameraIcon />
                      </button>
                      <button
                        aria-label={copy.uploadPhoto(index + 1)}
                        className="review-card__upload"
                        onClick={() => openUploadPicker(index)}
                        type="button"
                      >
                        ↑
                      </button>
                    </div>
                  </article>
                ))}
              </div>
              <div className="mt-8 flex flex-wrap justify-center gap-3">
                <button
                  className="doodle-button doodle-button--dark px-7 py-3 font-bold"
                  onClick={() => void composeReviewedPhotos()}
                  type="button"
                >
                  <span className="doodle-icon" aria-hidden="true">
                    ✦
                  </span>
                  {copy.combinePhotos}
                </button>
                <button
                  className="doodle-button px-7 py-3 font-bold"
                  onClick={resetSession}
                  type="button"
                >
                  <span className="doodle-icon" aria-hidden="true">
                    ↻
                  </span>
                  {copy.retakeAllPhotos}
                </button>
              </div>
            </div>
          ) : (
            <div className="capture-layout w-full max-w-4xl">
              <div className="capture-camera">
                <div className="doodle-card relative aspect-[4/3] overflow-hidden bg-[#b8d7e5]">
                  <video
                    ref={videoRef}
                    autoPlay
                    className="h-full w-full object-cover"
                    muted
                    playsInline
                  />
                  {phase === 'idle' && (
                    <div className="capture-start-overlay absolute inset-0 flex items-center justify-center px-6 text-center">
                      <img
                        className="capture-start-art"
                        src="/christmascurtain.PNG"
                        alt=""
                        aria-hidden="true"
                      />
                      <p className="capture-start-prompt">
                        {capturedPhotos.length === 0
                          ? copy.startPrompt
                          : copy.nextPrompt(
                              capturedPhotos.length,
                              capturedPhotos.length + 1,
                            )}
                      </p>
                    </div>
                  )}
                  {phase === 'requesting' && (
                    <div className="absolute inset-0 flex items-center justify-center bg-[#f8f0df]/90 px-6 text-center">
                      <p>{copy.requestingCamera}</p>
                    </div>
                  )}
                  {phase === 'retaking' && countdown === null && (
                    <div className="absolute inset-0 flex items-center justify-center bg-[#f8f0df]/90 px-6 text-center">
                      <p>{copy.preparingRetake(photoNumber)}</p>
                    </div>
                  )}
                  {(phase === 'countdown' || phase === 'retaking') && (
                    <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center bg-white/20">
                      <span className="text-8xl font-black drop-shadow-lg">
                        {countdown}
                      </span>
                      <p className="mt-3 rounded-full border-2 border-[#6f1d1b] bg-[#f8f0df]/85 px-4 py-2 text-sm">
                        {copy.photoProgress(photoNumber, PHOTO_COUNT)}
                      </p>
                    </div>
                  )}
                  {phase === 'error' && (
                    <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 bg-[#f8f0df]/95 px-6 text-center">
                      <p className="max-w-md">{error}</p>
                      <button
                        className="doodle-button doodle-button--dark px-6 py-3 font-bold"
                        onClick={startSession}
                        type="button"
                      >
                        <span className="doodle-icon" aria-hidden="true">
                          ↻
                        </span>
                        {copy.retry}
                      </button>
                    </div>
                  )}
                </div>
                {phase !== 'error' && (
                  <button
                    className="doodle-button doodle-button--dark mx-auto mt-6 block px-8 py-3 text-lg font-black"
                    disabled={isBusy}
                    onClick={startSession}
                    type="button"
                  >
                    <span className="doodle-icon" aria-hidden="true">
                      ✦
                    </span>
                    {isBusy
                      ? copy.busyTaking(photoNumber, PHOTO_COUNT)
                      : capturedPhotos.length === 0
                        ? copy.start
                        : copy.startNext(capturedPhotos.length + 1)}
                  </button>
                )}
                {phase !== 'error' && capturedPhotos.length < PHOTO_COUNT && (
                  <button
                    className="doodle-button mx-auto mt-3 block px-6 py-2 font-bold"
                    disabled={isBusy}
                    onClick={() => openUploadPicker()}
                    type="button"
                  >
                    <span className="doodle-icon" aria-hidden="true">
                      ↑
                    </span>
                    {copy.uploadPhotos}
                  </button>
                )}
                {capturedPhotos.length < PHOTO_COUNT && (
                  <p className="mt-2 text-center text-xs text-[#795f52]">
                    {copy.uploadHint}
                  </p>
                )}
              </div>
              <aside
                className="capture-progress"
                aria-label={copy.capturedPhotos}
              >
                {Array.from({ length: PHOTO_COUNT }, (_, index) => {
                  const photo = capturedPhotos[index];
                  return (
                    <div
                      className={`capture-thumb ${photo ? 'capture-thumb--filled' : ''}`}
                      key={index}
                    >
                      {photo ? (
                        <img alt={copy.photoNumber(index + 1)} src={photo} />
                      ) : (
                        <span>{index + 1}</span>
                      )}
                    </div>
                  );
                })}
              </aside>
            </div>
          )}

          <p className="mt-8 text-center text-xs text-[#795f52]" id="about">
            {copy.browserOnly}
          </p>
        </section>
      )}
    </main>
  );
}
