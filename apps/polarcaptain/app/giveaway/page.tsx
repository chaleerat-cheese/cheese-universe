'use client';

import { useState } from 'react';

const DEFAULT_PREVIEW = 'SleepyBear is a cozy little typeface ✦';

export default function GiveawayPage() {
  const [previewText, setPreviewText] = useState(DEFAULT_PREVIEW);

  return (
    <main className="giveaway-page min-h-screen px-4 py-8 sm:px-8">
      <header className="site-nav relative z-10 mx-auto max-w-5xl" aria-label="Main navigation">
        <a className="site-nav__brand" href="/">
          PolarCaptain ✦
        </a>
        <a className="site-nav__link" href="/">
          ← Back home
        </a>
      </header>

      <section className="giveaway-content" aria-labelledby="giveaway-title">
        <p className="doodle-label text-sm font-bold uppercase tracking-[0.3em]">
          A little gift from PolarCaptain
        </p>
        <h1 className="giveaway-title mt-4" id="giveaway-title">
          SleepyBear
        </h1>
        <p className="giveaway-intro">
          ลองพิมพ์ข้อความของคุณ แล้วดูว่า SleepyBear จะหน้าตาเป็นอย่างไร
        </p>

        <div className="giveaway-card">
          <label className="giveaway-label" htmlFor="font-preview-input">
            พิมพ์ข้อความสำหรับพรีวิว
          </label>
          <textarea
            className="giveaway-input"
            id="font-preview-input"
            onChange={(event) => setPreviewText(event.target.value)}
            rows={3}
            value={previewText}
          />
          <div aria-live="polite" className="giveaway-preview">
            {previewText || 'SleepyBear'}
          </div>
        </div>

        <div className="giveaway-actions">
          <a
            className="doodle-button doodle-button--dark px-7 py-3 font-bold"
            download="sleepybear.ttf"
            href="/fonts/sleepybear.ttf"
          >
            <span className="doodle-icon" aria-hidden="true">↓</span>
            ดาวน์โหลด SleepyBear
          </a>
          <a className="doodle-button px-7 py-3 font-bold" href="/">
            กลับหน้าแรก
          </a>
        </div>

        <p className="giveaway-note">
          ไฟล์ฟอนต์: <code>sleepybear.ttf</code>
        </p>
      </section>
    </main>
  );
}
