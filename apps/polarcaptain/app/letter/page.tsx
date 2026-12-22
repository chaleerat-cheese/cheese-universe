'use client';

import { useEffect, useMemo, useState, type CSSProperties } from 'react';
import { supabase } from '../../lib/supabase-browser';

type Language = 'th' | 'en';
const LANGUAGE_STORAGE_KEY = 'polarcaptain-language';
const TREE_CARDS_STORAGE_KEY = 'polarcaptain-tree-cards';
const CARD_IMAGES = ['/card1.JPG', '/card2.JPG', '/card3.JPG', '/card4.JPG'];
const DECORATIONS = ['✨', '🎄', '🎁', '❄️'];
const BACKGROUNDS = ['#d9ecfb', '#f8dfe1', '#f8ebc9', '#dcebdc'];

type TreeCard = {
  id: string;
  card: number;
  decoration: number;
  background: number;
  message: string;
};

type SupabaseTreeCard = {
  id: string;
  card_index: number;
  decoration_index: number;
  background_index: number;
  message: string;
};

function fromSupabaseTreeCard(row: SupabaseTreeCard): TreeCard {
  return {
    id: row.id,
    card: row.card_index,
    decoration: row.decoration_index,
    background: row.background_index,
    message: row.message,
  };
}

const COPY = {
  th: {
    languageLabel: 'เลือกภาษา', thaiLabel: 'ภาษาไทย', englishLabel: 'ภาษาอังกฤษ',
    brand: 'PolarCaptain🧸', step: 'ขั้นตอน', stepCard: 'เลือกลายการ์ด', stepMessage: 'เขียนข้อความ', stepPreview: 'ดูตัวอย่าง',
    title: 'จดหมายถึงซานต้า', intro: 'เลือกการ์ด เขียนข้อความน่ารัก ๆ แล้วส่งความสุขให้คนพิเศษ',
    previous: 'การ์ดก่อนหน้า', next: 'การ์ดถัดไป', choose: 'เลือกลายนี้', selected: 'ลายที่เลือก', cardDesign: 'เลือกรูปแบบการ์ด', decoration: 'เลือกของตกแต่ง', background: 'เลือกสีพื้นหลัง',
    messageTitle: 'เขียนข้อความถึงซานต้า', messageHint: 'พิมพ์ข้อความที่อยากเขียนลงบนด้านหลังการ์ด', placeholder: 'ถึงซานต้า... ขอให้คริสต์มาสปีนี้เต็มไปด้วยความสุขนะ 🎄', send: 'ส่งข้อความเพื่อดูตัวอย่าง', back: 'ย้อนกลับ',
    previewTitle: 'การ์ดของคุณพร้อมแล้ว', front: 'ด้านหน้า', backSide: 'ด้านหลัง', share: 'แชร์การ์ด', shareNative: 'แชร์ไปยังแอปอื่น', facebook: 'Facebook', x: 'X', line: 'LINE', edit: 'แก้ไขข้อความ', home: 'กลับหน้าแรก', hang: 'นำการ์ดไปแขวนบนต้นคริสต์มาส', treeTitle: 'การ์ดของคุณแขวนอยู่บนต้นคริสต์มาสแล้ว 🎄', treeHint: 'ข้อความของคุณกลายเป็นของตกแต่งชิ้นพิเศษบนต้นไม้', backPreview: 'กลับไปดูการ์ด', shareText: 'การ์ดคริสต์มาสจาก PolarCaptain', shareCopied: 'คัดลอกข้อความสำหรับแชร์แล้ว',
  },
  en: {
    languageLabel: 'Choose language', thaiLabel: 'Thai', englishLabel: 'English',
    brand: 'PolarCaptain🧸', step: 'Steps', stepCard: 'Choose a card', stepMessage: 'Write a message', stepPreview: 'Preview',
    title: 'A Letter to Santa', intro: 'Choose a card, write a sweet message, and share a little Christmas joy.',
    previous: 'Previous card', next: 'Next card', choose: 'Choose this design', selected: 'Selected design', cardDesign: 'Choose a card design', decoration: 'Choose decoration', background: 'Choose background color',
    messageTitle: 'Write to Santa', messageHint: 'Type the message you want to place on the back of the card.', placeholder: 'Dear Santa... I hope this Christmas is full of joy 🎄', send: 'Preview my message', back: 'Go back',
    previewTitle: 'Your card is ready', front: 'Front', backSide: 'Back', share: 'Share your card', shareNative: 'Share to another app', facebook: 'Facebook', x: 'X', line: 'LINE', edit: 'Edit message', home: 'Back home', hang: 'Hang my card on the Christmas tree', treeTitle: 'Your card is hanging on the Christmas tree 🎄', treeHint: 'Your message is now a special decoration on the tree', backPreview: 'Back to card preview', shareText: 'A Christmas card from PolarCaptain', shareCopied: 'Share text copied to clipboard',
  },
} as const;

function LanguageSwitcher({ language, onChange }: { language: Language; onChange: (language: Language) => void }) {
  const copy = COPY[language];
  return <div className="language-switcher" aria-label={copy.languageLabel} role="group">
    <button aria-label={copy.thaiLabel} aria-pressed={language === 'th'} className={`language-switcher__button ${language === 'th' ? 'language-switcher__button--active' : ''}`} onClick={() => onChange('th')} type="button">🇹🇭 TH</button>
    <button aria-label={copy.englishLabel} aria-pressed={language === 'en'} className={`language-switcher__button ${language === 'en' ? 'language-switcher__button--active' : ''}`} onClick={() => onChange('en')} type="button">🇬🇧 EN</button>
  </div>;
}

export default function LetterPage() {
  const [language, setLanguage] = useState<Language>('th');
  const [languageLoaded, setLanguageLoaded] = useState(false);
  const [step, setStep] = useState(1);
  const [selectedCard, setSelectedCard] = useState(0);
  const [selectedDecoration, setSelectedDecoration] = useState(0);
  const [selectedBackground, setSelectedBackground] = useState(0);
  const [message, setMessage] = useState('');
  const [previewMessage, setPreviewMessage] = useState('');
  const [treeCards, setTreeCards] = useState<TreeCard[]>([]);
  const [flippedCardId, setFlippedCardId] = useState<string | null>(null);
  const copy = COPY[language];
  const shareUrl = useMemo(() => typeof window === 'undefined' ? '' : window.location.href, []);

  useEffect(() => {
    const stored = window.localStorage.getItem(LANGUAGE_STORAGE_KEY);
    if (stored === 'th' || stored === 'en') setLanguage(stored);
    setLanguageLoaded(true);
  }, []);

  useEffect(() => {
    if (languageLoaded) window.localStorage.setItem(LANGUAGE_STORAGE_KEY, language);
  }, [language, languageLoaded]);

  useEffect(() => {
    const client = supabase;
    if (client) {
      let cancelled = false;
      const loadCards = async () => {
        const { data } = await client.from('tree_cards').select('id, card_index, decoration_index, background_index, message').order('created_at', { ascending: true });
        if (!cancelled && data) setTreeCards((data as SupabaseTreeCard[]).map(fromSupabaseTreeCard));
      };
      void loadCards();
      const channel = client.channel('christmas-tree-cards')
        .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'tree_cards' }, (payload) => {
          const incoming = fromSupabaseTreeCard(payload.new as SupabaseTreeCard);
          setTreeCards((current) => current.some((card) => card.id === incoming.id) ? current : [...current, incoming]);
        })
        .subscribe();
      return () => {
        cancelled = true;
        void client.removeChannel(channel);
      };
    }

    const stored = window.localStorage.getItem(TREE_CARDS_STORAGE_KEY);
    if (!stored) return;
    try {
      const parsed = JSON.parse(stored) as TreeCard[];
      if (Array.isArray(parsed)) setTreeCards(parsed);
    } catch {
      window.localStorage.removeItem(TREE_CARDS_STORAGE_KEY);
    }
  }, []);

  const submitMessage = () => {
    const nextMessage = message.trim();
    if (!nextMessage) return;
    setPreviewMessage(nextMessage);
    setStep(3);
  };

  const hangCard = async () => {
    const nextMessage = message.trim() || previewMessage.trim();
    if (!nextMessage) return;
    const client = supabase;
    if (client) {
      const { data, error } = await client.from('tree_cards').insert({
        card_index: selectedCard,
        decoration_index: selectedDecoration,
        background_index: selectedBackground,
        message: nextMessage,
      }).select('id, card_index, decoration_index, background_index, message').single();
      if (error || !data) {
        window.alert('ไม่สามารถแขวนการ์ดได้ ลองใหม่อีกครั้งนะ');
        return;
      }
      const savedCard = fromSupabaseTreeCard(data as SupabaseTreeCard);
      setTreeCards((current) => current.some((card) => card.id === savedCard.id) ? current : [...current, savedCard]);
    } else {
      const nextCard: TreeCard = {
        id: `${Date.now()}-${Math.random().toString(36).slice(2)}`,
        card: selectedCard,
        decoration: selectedDecoration,
        background: selectedBackground,
        message: nextMessage,
      };
      setTreeCards((current) => {
        const nextCards = [...current, nextCard];
        window.localStorage.setItem(TREE_CARDS_STORAGE_KEY, JSON.stringify(nextCards));
        return nextCards;
      });
    }
    setFlippedCardId(null);
    setStep(4);
  };

  const shareCard = async () => {
    const text = `${copy.shareText}: “${previewMessage}”`;
    if (navigator.share) {
      await navigator.share({ title: copy.shareText, text, url: shareUrl });
      return;
    }
    await navigator.clipboard?.writeText(`${text} ${shareUrl}`);
    window.alert(copy.shareCopied);
  };

  const socialLinks = {
    facebook: `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shareUrl)}`,
    x: `https://twitter.com/intent/tweet?text=${encodeURIComponent(`${copy.shareText}: ${previewMessage}`)}&url=${encodeURIComponent(shareUrl)}`,
    line: `https://social-plugins.line.me/lineit/share?url=${encodeURIComponent(shareUrl)}&text=${encodeURIComponent(previewMessage)}`,
  };

  return <main className="letter-page min-h-screen px-4 py-8 sm:px-8">
    <header className="site-nav relative z-10 mx-auto max-w-5xl" aria-label="Main navigation">
      <a className="site-nav__brand" href="/">{copy.brand}</a>
      <div className="site-nav__actions"><LanguageSwitcher language={language} onChange={setLanguage} /></div>
    </header>

    <section className="letter-content" aria-labelledby="letter-title">
      <p className="doodle-label text-sm font-bold uppercase tracking-[0.3em]">PolarCaptain Mail</p>
      <h1 className="giveaway-title mt-4" id="letter-title">{copy.title}</h1>
      <p className="giveaway-intro">{copy.intro}</p>

      <div className="letter-stepper" aria-label={copy.step}>
        {[copy.stepCard, copy.stepMessage, copy.stepPreview].map((label, index) => (
          <div className={`letter-step ${step === index + 1 ? 'letter-step--active' : ''}`} key={label}>
            <span>{index + 1}</span>{label}
          </div>
        ))}
      </div>

      {step === 1 && <div className="letter-panel">
        <div className="letter-designer">
          <div className="letter-designer__preview">
            <div className="letter-card-preview" style={{ backgroundColor: BACKGROUNDS[selectedBackground] }}>
              <img src={CARD_IMAGES[selectedCard]} alt={`${copy.selected} ${selectedCard + 1}`} />
              <span aria-hidden="true" className="letter-card-preview__decoration">{DECORATIONS[selectedDecoration]}</span>
            </div>
            <p className="letter-card-count">{selectedCard + 1} / {CARD_IMAGES.length}</p>
          </div>
          <aside className="letter-designer__controls" aria-label={copy.stepCard}>
            <div className="letter-choice-group">
              <h2>{copy.cardDesign}</h2>
              <div className="letter-choice-grid letter-choice-grid--cards">
                {CARD_IMAGES.map((image, index) => <button aria-label={`${copy.selected} ${index + 1}`} aria-pressed={selectedCard === index} className={`letter-choice letter-choice--card ${selectedCard === index ? 'letter-choice--active' : ''}`} key={image} onClick={() => setSelectedCard(index)} type="button"><img src={image} alt="" /><span>{index + 1}</span></button>)}
              </div>
            </div>
            <div className="letter-choice-group">
              <h2>{copy.decoration}</h2>
              <div className="letter-choice-grid">
                {DECORATIONS.map((decoration, index) => <button aria-label={decoration} aria-pressed={selectedDecoration === index} className={`letter-choice letter-choice--swatch ${selectedDecoration === index ? 'letter-choice--active' : ''}`} key={decoration} onClick={() => setSelectedDecoration(index)} type="button">{decoration}</button>)}
              </div>
            </div>
            <div className="letter-choice-group">
              <h2>{copy.background}</h2>
              <div className="letter-choice-grid">
                {BACKGROUNDS.map((color, index) => <button aria-label={`${copy.background} ${index + 1}`} aria-pressed={selectedBackground === index} className={`letter-choice letter-choice--swatch ${selectedBackground === index ? 'letter-choice--active' : ''}`} key={color} onClick={() => setSelectedBackground(index)} style={{ backgroundColor: color }} type="button" />)}
              </div>
            </div>
            <button className="doodle-button doodle-button--dark letter-designer__submit px-7 py-3 font-bold" onClick={() => setStep(2)} type="button">{copy.choose}</button>
          </aside>
        </div>
      </div>}

      {step === 2 && <div className="letter-panel letter-message-panel">
        <h2>{copy.messageTitle}</h2>
        <p>{copy.messageHint}</p>
        <textarea aria-label={copy.messageTitle} className="letter-message-input" onChange={(event) => setMessage(event.target.value)} placeholder={copy.placeholder} rows={7} value={message} />
        <div className="letter-panel-actions">
          <button className="doodle-button px-6 py-3 font-bold" onClick={() => setStep(1)} type="button">{copy.back}</button>
          <button className="doodle-button doodle-button--dark px-6 py-3 font-bold" disabled={!message.trim()} onClick={submitMessage} type="button">{copy.send}</button>
        </div>
      </div>}

      {step === 3 && <div className="letter-panel">
        <h2>{copy.previewTitle}</h2>
        <div className="letter-preview-grid">
          <article><p>{copy.front}</p><div className="letter-front-preview" style={{ backgroundColor: BACKGROUNDS[selectedBackground] }}><img src={CARD_IMAGES[selectedCard]} alt={`${copy.front} ${selectedCard + 1}`} /><span aria-hidden="true">{DECORATIONS[selectedDecoration]}</span></div></article>
          <article><p>{copy.backSide}</p><div className="letter-card-back"><span>PolarCaptain ✦</span><p>{previewMessage}</p><small>With love, from Christmas Village</small></div></article>
        </div>
        <div className="letter-share">
          <h3>{copy.share}</h3>
          <div className="letter-share__buttons">
            <button className="doodle-button doodle-button--dark px-5 py-2 font-bold" onClick={() => void shareCard()} type="button">↗ {copy.shareNative}</button>
            <a className="letter-social letter-social--facebook" href={socialLinks.facebook} rel="noreferrer" target="_blank">f {copy.facebook}</a>
            <a className="letter-social letter-social--x" href={socialLinks.x} rel="noreferrer" target="_blank">𝕏 {copy.x}</a>
            <a className="letter-social letter-social--line" href={socialLinks.line} rel="noreferrer" target="_blank">◉ {copy.line}</a>
          </div>
        </div>
        <div className="letter-panel-actions">
          <button className="doodle-button px-6 py-3 font-bold" onClick={() => setStep(2)} type="button">{copy.edit}</button>
          <button className="doodle-button doodle-button--dark px-6 py-3 font-bold" onClick={hangCard} type="button">🎄 {copy.hang}</button>
          <a className="doodle-button doodle-button--dark px-6 py-3 font-bold" href="/">{copy.home}</a>
        </div>
      </div>}

      {step === 4 && <div className="letter-panel letter-tree-panel">
        <h2>{copy.treeTitle}</h2>
        <p className="letter-tree-hint">{copy.treeHint}</p>
        <div className="letter-tree-scene" aria-label={copy.treeTitle}>
          <div className="letter-tree__star" aria-hidden="true">★</div>
          <div className="letter-tree__top" aria-hidden="true" />
          <div className="letter-tree__middle" aria-hidden="true" />
          <div className="letter-tree__bottom" aria-hidden="true" />
          <div className="letter-tree__trunk" aria-hidden="true" />
          <div className="letter-tree__lights" aria-hidden="true">• • • • •</div>
          {treeCards.map((treeCard, index) => <button aria-label={`${copy.front} ${index + 1}`} className={`letter-hanging-card ${flippedCardId === treeCard.id ? 'letter-hanging-card--flipped' : ''}`} key={treeCard.id} onClick={() => setFlippedCardId((current) => current === treeCard.id ? null : treeCard.id)} style={{ '--card-left': `${[24, 50, 73, 36, 62, 15][index % 6]}%`, '--card-top': `${[27, 34, 23, 49, 53, 43][index % 6]}%`, '--card-rotate': `${[-8, 5, -4, 7, -6, 3][index % 6]}deg` } as CSSProperties} type="button">
            <span className="letter-hanging-card__string" aria-hidden="true" />
            <span className="letter-hanging-card__pin" aria-hidden="true">●</span>
            <span className="letter-hanging-card__inner">
              <span className="letter-hanging-card__face letter-hanging-card__face--front" style={{ backgroundColor: BACKGROUNDS[treeCard.background] }}>
                <img src={CARD_IMAGES[treeCard.card]} alt="" />
                <span aria-hidden="true">{DECORATIONS[treeCard.decoration]}</span>
              </span>
              <span className="letter-hanging-card__face letter-hanging-card__face--back" style={{ backgroundColor: BACKGROUNDS[treeCard.background] }}>
                <strong>PolarCaptain ✦</strong>
                <span>{treeCard.message}</span>
              </span>
            </span>
          </button>)}
        </div>
        <div className="letter-panel-actions">
          <button className="doodle-button px-6 py-3 font-bold" onClick={() => setStep(3)} type="button">{copy.backPreview}</button>
          <button className="doodle-button doodle-button--dark px-6 py-3 font-bold" onClick={() => void shareCard()} type="button">↗ {copy.shareNative}</button>
        </div>
      </div>}
    </section>
  </main>;
}
