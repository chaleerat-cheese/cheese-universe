'use client';

import { useEffect, useState } from 'react';

type Language = 'th' | 'en';
const LANGUAGE_STORAGE_KEY = 'polarcaptain-language';
const DEFAULT_PREVIEW = 'SleepyBear is a cozy little typeface ✦';
const COPY = {
  th: {
    languageLabel: 'เลือกภาษา',
    thaiLabel: 'ภาษาไทย',
    englishLabel: 'ภาษาอังกฤษ',
    back: '← กลับหน้าแรก',
    kicker: 'ของขวัญเล็ก ๆ จาก PolarCaptain',
    intro: 'ลองพิมพ์ข้อความของคุณ แล้วดูว่า SleepyBear จะหน้าตาเป็นอย่างไร',
    inputLabel: 'พิมพ์ข้อความสำหรับพรีวิว',
    fallback: 'SleepyBear',
    download: 'ดาวน์โหลด SleepyBear',
    home: 'กลับหน้าแรก',
    note: 'ไฟล์ฟอนต์:',
    navVillage: 'หน้าแรก',
    navPhotobooth: 'กิจกรรม',
    navGiveaway: 'ของขวัญ',
    navAbout: 'เกี่ยวกับเรา',
  },
  en: {
    languageLabel: 'Choose language',
    thaiLabel: 'Thai',
    englishLabel: 'English',
    back: '← Back home',
    kicker: 'A little gift from PolarCaptain',
    intro: 'Type your own message and see what SleepyBear looks like.',
    inputLabel: 'Type a message to preview',
    fallback: 'SleepyBear',
    download: 'Download SleepyBear',
    home: 'Back home',
    note: 'Font file:',
    navVillage: 'Home',
    navPhotobooth: 'Activity',
    navGiveaway: 'Gifts',
    navAbout: 'About us',
  },
} as const;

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
        🇹🇭 TH
      </button>
      <button
        aria-label={copy.englishLabel}
        aria-pressed={language === 'en'}
        className={`language-switcher__button ${language === 'en' ? 'language-switcher__button--active' : ''}`}
        onClick={() => onChange('en')}
        type="button"
      >
        🇬🇧 EN
      </button>
    </div>
  );
}

export default function GiveawayPage() {
  const [previewText, setPreviewText] = useState(DEFAULT_PREVIEW);
  const [language, setLanguage] = useState<Language>('th');
  const [languageLoaded, setLanguageLoaded] = useState(false);
  const [isNavOpen, setIsNavOpen] = useState(false);
  const copy = COPY[language];
  useEffect(() => {
    const stored = window.localStorage.getItem(LANGUAGE_STORAGE_KEY);
    if (stored === 'th' || stored === 'en') setLanguage(stored);
    setLanguageLoaded(true);
  }, []);
  useEffect(() => {
    if (languageLoaded)
      window.localStorage.setItem(LANGUAGE_STORAGE_KEY, language);
  }, [language, languageLoaded]);

  return (
    <main className="giveaway-page min-h-screen px-4 py-8 sm:px-8">
      <header
        className="site-nav relative z-10 mx-auto max-w-5xl"
        aria-label="Main navigation"
      >
        <div className="site-nav__identity">
          <a className="site-nav__brand" href="/">
            PolarCaptain🧸
          </a>
          <button
            aria-expanded={isNavOpen}
            aria-label={isNavOpen ? 'ปิดเมนู' : 'เปิดเมนู'}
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
              {copy.navVillage}
            </a>
            <a
              className="site-nav__link"
              href="/"
              onClick={() => setIsNavOpen(false)}
            >
              {copy.navPhotobooth}
            </a>
            <a
              className="site-nav__link"
              href="/giveaway"
              onClick={() => setIsNavOpen(false)}
            >
              {copy.navGiveaway}
            </a>
            <a
              className="site-nav__link"
              href="/#about"
              onClick={() => setIsNavOpen(false)}
            >
              {copy.navAbout}
            </a>
          </nav>
          <LanguageSwitcher language={language} onChange={setLanguage} />
        </div>
      </header>
      <section className="giveaway-content" aria-labelledby="giveaway-title">
        <p className="doodle-label text-sm font-bold uppercase tracking-[0.3em]">
          {copy.kicker}
        </p>
        <h1 className="giveaway-title mt-4" id="giveaway-title">
          SleepyBear
        </h1>
        <p className="giveaway-intro">{copy.intro}</p>
        <div className="giveaway-card">
          <label className="giveaway-label" htmlFor="font-preview-input">
            {copy.inputLabel}
          </label>
          <textarea
            className="giveaway-input"
            id="font-preview-input"
            onChange={(event) => setPreviewText(event.target.value)}
            rows={3}
            value={previewText}
          />
          <div aria-live="polite" className="giveaway-preview">
            {previewText || copy.fallback}
          </div>
        </div>
        <div className="giveaway-actions">
          <a
            className="doodle-button doodle-button--dark px-7 py-3 font-bold"
            download="sleepybear.ttf"
            href="/fonts/sleepybear.ttf"
          >
            <span className="doodle-icon" aria-hidden="true">
              ↓
            </span>
            {copy.download}
          </a>
          <a className="doodle-button px-7 py-3 font-bold" href="/">
            {copy.home}
          </a>
        </div>
        <p className="giveaway-note">
          {copy.note} <code>sleepybear.ttf</code>
        </p>
      </section>
    </main>
  );
}
