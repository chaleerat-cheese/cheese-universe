'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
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
  return (
    <div className="language-switcher" aria-label="เลือกภาษา" role="group">
      <button
        aria-label="ภาษาไทย"
        aria-pressed={language === 'th'}
        className={`language-switcher__button ${language === 'th' ? 'language-switcher__button--active' : ''}`}
        onClick={() => onChange('th')}
        type="button"
      >
        <span aria-hidden="true">🇹🇭</span> TH
      </button>
      <button
        aria-label="English"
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

function HeroPhotoBooth() {
  return (
    <section className="hero-section" id="village" aria-labelledby="hero-title">
      <div className="hero-copy">
        {/* <p className="doodle-label text-sm font-bold uppercase tracking-[0.3em]">PolarCaptain Village</p> */}
        <h1
          className="photobooth-title mt-3 text-4xl font-black tracking-tight sm:text-6xl"
          id="hero-title"
        >
          Christmas Photobooth <span aria-hidden="true">🎄</span>
        </h1>
        <p className="hero-copy__description mt-4 max-w-xl text-base text-[#795f52] sm:text-lg">
          ถ่ายรูปสนุก ๆ 4 ใบ แล้วเก็บเป็น photo strip กลับบ้าน
        </p>
      </div>

      <div className="hero-stage">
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
            alt="ตู้ถ่ายรูป PolarCaptain"
          />
        </div>
        <div className="hero-cta-wrap">
          <a
            className="doodle-button doodle-button--dark hero-copy__cta mt-5 inline-flex px-7 py-3 font-bold"
            href="#photobooth"
          >
            <span className="doodle-icon" aria-hidden="true">
              ✦
            </span>
            เริ่มถ่ายรูป
          </a>
        </div>
      </div>
    </section>
  );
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
  const videoRef = useRef<HTMLVideoElement>(null);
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
  const [language, setLanguage] = useState<Language>('th');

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
          ? caught.message
          : 'เกิดข้อผิดพลาด กรุณาลองใหม่อีกครั้ง',
      );
      setPhase('error');
    }
  }, [cancelTimers, capturedPhotos, closeCamera, phase]);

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
          ? caught.message
          : 'เกิดข้อผิดพลาด กรุณาลองใหม่อีกครั้ง',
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
      navigator.maxTouchPoints > 0 || window.matchMedia('(pointer: coarse)').matches;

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
      className={`min-h-screen px-4 py-8 sm:px-8 ${phase === 'review' ? 'review-stage' : ''}`}
    >
      {phase === 'review' && <Snowfall />}
      <header
        className="site-nav relative z-10 mx-auto max-w-5xl"
        id="top"
        aria-label="Main navigation"
      >
        <a className="site-nav__brand" href="#top">
          PolarCaptain ✦
        </a>
        <div className="site-nav__actions">
          <nav className="site-nav__links" aria-label="Primary">
            <a className="site-nav__link" href="#village">
              Village
            </a>
            <a className="site-nav__link" href="#photobooth">
              Photobooth
            </a>
            <a className="site-nav__link" href="#about">
              About
            </a>
          </nav>
          <LanguageSwitcher language={language} onChange={setLanguage} />
        </div>
      </header>
      <HeroPhotoBooth />
      <section
        className="photobooth-section relative z-10 mx-auto flex min-h-[calc(100vh-9rem)] max-w-5xl flex-col items-center justify-center"
        id="photobooth"
      >
        {phase === 'result' && result ? (
          <>
            <div className="flex w-full max-w-sm flex-col items-center gap-5">
            <div className="doodle-card overflow-hidden bg-white p-3">
              <img
                className="max-h-[65vh] w-full"
                src={result}
                alt="Christmas photo strip"
              />
            </div>
            <div className="text-center">
              <p className="mb-3 text-sm font-bold">เลือกโทนสี</p>
              <div
                className="flex flex-wrap justify-center gap-2"
                role="group"
                aria-label="ตัวเลือกฟิลเตอร์รูปภาพ"
              >
                {PHOTO_FILTERS.map((filter) => (
                  <button
                    className={`doodle-button px-4 py-2 text-sm font-bold ${selectedFilter === filter.id ? 'doodle-button--dark' : ''}`}
                    key={filter.id}
                    onClick={() => void selectFilter(filter.id)}
                    type="button"
                  >
                    {filter.label}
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
                บันทึกรูป
              </button>
              <button
                className="doodle-button px-6 py-3 font-bold"
                onClick={backToReview}
                type="button"
              >
                <span className="doodle-icon" aria-hidden="true">
                  ←
                </span>
                กลับไปดูรูป
              </button>
              <button
                className="doodle-button px-6 py-3 font-bold"
                onClick={resetSession}
                type="button"
              >
                <span className="doodle-icon" aria-hidden="true">
                  ↻
                </span>
                ถ่ายใหม่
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
                  บันทึกรูปภาพ
                </p>
                <h2 className="mt-3 text-2xl font-black" id="mobile-save-guide-title">
                  กดค้างที่รูปเพื่อเซฟ
                </h2>
                <p className="mt-3 text-sm leading-7 text-[#795f52]">
                  กดค้างบนรูป Photo Strip ด้านบน แล้วเลือก “บันทึกรูปภาพ” หรือ “ดาวน์โหลดรูปภาพ”
                </p>
                <button
                  className="doodle-button doodle-button--dark mt-5 px-6 py-3 font-bold"
                  onClick={() => setShowMobileSaveGuide(false)}
                  type="button"
                >
                  เข้าใจแล้ว
                </button>
              </div>
            </div>
            )}
          </>
        ) : phase === 'review' ? (
          <div className="w-full max-w-3xl">
            <div className="mb-6 text-center">
              <h2 className="text-3xl font-black tracking-tight">
                ตรวจรูปก่อนรวม
              </h2>
              <p className="review-copy mt-2">
                ถ้าชอบรูปไหนแล้ว กดรวมรูปได้เลย หรือถ่ายใหม่เฉพาะใบนั้น
              </p>
            </div>
            <div className="review-grid">
              {capturedPhotos.map((photo, index) => (
                <article className="review-card" key={`${photo}-${index}`}>
                  <div className="review-card__image-wrap">
                    <img
                      className="review-card__image"
                      src={photo}
                      alt={`รูปที่ ${index + 1}`}
                    />
                  </div>
                  <p className="review-card__label">รูปที่ {index + 1}</p>
                  <button
                    aria-label={`ถ่ายรูปที่ ${index + 1} ใหม่`}
                    className="review-card__retake"
                    onClick={() => void retakePhoto(index)}
                    type="button"
                  >
                    <CameraIcon />
                  </button>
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
                รวมรูปและดูผล
              </button>
              <button
                className="doodle-button px-7 py-3 font-bold"
                onClick={resetSession}
                type="button"
              >
                <span className="doodle-icon" aria-hidden="true">
                  ↻
                </span>
                ถ่ายใหม่ทั้งหมด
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
                  <div className="absolute inset-0 flex items-center justify-center bg-[#f8f0df]/90 px-6 text-center">
                    <p>
                      {capturedPhotos.length === 0
                        ? 'กด Start เพื่อถ่ายรูปที่ 1'
                        : `รูปที่ ${capturedPhotos.length} พร้อมแล้ว กด Start เพื่อถ่ายรูปที่ ${capturedPhotos.length + 1}`}
                    </p>
                  </div>
                )}
                {phase === 'requesting' && (
                  <div className="absolute inset-0 flex items-center justify-center bg-[#f8f0df]/90 px-6 text-center">
                    <p>กำลังขอสิทธิ์ใช้กล้อง...</p>
                  </div>
                )}
                {phase === 'retaking' && countdown === null && (
                  <div className="absolute inset-0 flex items-center justify-center bg-[#f8f0df]/90 px-6 text-center">
                    <p>กำลังเตรียมถ่ายรูปที่ {photoNumber} ใหม่...</p>
                  </div>
                )}
                {(phase === 'countdown' || phase === 'retaking') && (
                  <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center bg-white/20">
                    <span className="text-8xl font-black drop-shadow-lg">
                      {countdown}
                    </span>
                    <p className="mt-3 rounded-full border-2 border-[#6f1d1b] bg-[#f8f0df]/85 px-4 py-2 text-sm">
                      รูปที่ {photoNumber} / {PHOTO_COUNT}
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
                      ลองใหม่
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
                    ? `กำลังถ่ายรูป ${photoNumber}/${PHOTO_COUNT}`
                    : capturedPhotos.length === 0
                      ? 'Start'
                      : `Start รูปที่ ${capturedPhotos.length + 1}`}
                </button>
              )}
            </div>
            <aside className="capture-progress" aria-label="รูปที่ถ่ายแล้ว">
              {Array.from({ length: PHOTO_COUNT }, (_, index) => {
                const photo = capturedPhotos[index];
                return (
                  <div
                    className={`capture-thumb ${photo ? 'capture-thumb--filled' : ''}`}
                    key={index}
                  >
                    {photo ? (
                      <img alt={`รูปที่ ${index + 1}`} src={photo} />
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
          รูปจะถูกประมวลผลใน browser เท่านั้น และจะไม่ถูกอัปโหลด
        </p>
      </section>
    </main>
  );
}
