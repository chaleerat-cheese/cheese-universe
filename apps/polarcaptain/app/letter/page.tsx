'use client';

import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent,
  type PointerEvent as ReactPointerEvent,
} from 'react';

type Language = 'th' | 'en';
type TreeCard = {
  id: string;
  card: number;
  cardDecoration: number;
  treeDecoration: number;
  message: string;
  left?: number;
  top?: number;
  scale?: number;
};

const LANGUAGE_STORAGE_KEY = 'polarcaptain-language';
const TREE_CARDS_STORAGE_KEY = 'polarcaptain-tree-cards';
const TREE_BACKGROUND_STORAGE_KEY = 'polarcaptain-tree-background';
const TREE_ORNAMENTS_STORAGE_KEY = 'polarcaptain-tree-ornaments';
const CARD_IMAGES = ['/card1.JPG', '/card2.JPG', '/card3.JPG', '/card4.JPG'];
const CARD_DECORATIONS = ['✨', '🎀', '🎁', '❄️'];
const TREE_DECORATIONS = ['🎀', '⭐', '🔔', '🍬'];
const TREE_BACKGROUNDS = ['#f7e9c7', '#d9ecfb', '#f8dfe1', '#dcebdc'];
const TREE_DECORATION_POSITIONS = [
  { left: '27%', top: '27%' },
  { left: '48%', top: '23%' },
  { left: '68%', top: '30%' },
  { left: '36%', top: '43%' },
  { left: '59%', top: '48%' },
  { left: '76%', top: '55%' },
  { left: '23%', top: '62%' },
  { left: '48%', top: '68%' },
  { left: '69%', top: '73%' },
];
type TreeOrnamentPosition = { left: number; top: number };
const DEFAULT_TREE_ORNAMENTS: TreeOrnamentPosition[] =
  TREE_DECORATION_POSITIONS.map((position) => ({
    left: Number.parseFloat(position.left),
    top: Number.parseFloat(position.top),
  }));

const COPY = {
  th: {
    languageLabel: 'เลือกภาษา',
    thaiLabel: 'ภาษาไทย',
    englishLabel: 'ภาษาอังกฤษ',
    brand: 'PolarCaptain🧸',
    step: 'ขั้นตอน',
    stepCard: 'เลือกลายการ์ด',
    stepMessage: 'เขียนข้อความ',
    stepTree: 'แขวนบนต้นคริสต์มาส',
    title: 'จดหมายถึงซานต้า',
    intro: 'เลือกการ์ด เขียนข้อความ แล้วนำไปแขวนบนต้นคริสต์มาส',
    cardDesign: 'เลือกรูปแบบการ์ด',
    selected: 'ลายที่เลือก',
    choose: 'เลือกลายนี้',
    messageTitle: 'เขียนข้อความด้านหลังการ์ด',
    messageHint: 'พลิกการ์ดแล้วเขียนข้อความน่ารัก ๆ ของคุณลงไป',
    placeholder: 'ถึงซานต้า... ขอให้คริสต์มาสปีนี้เต็มไปด้วยความสุขนะ 🎄',
    flip: 'พลิกการ์ด',
    flipBack: 'กลับด้านหน้า',
    cardDecoration: 'เลือก emoji ตกแต่งการ์ด',
    confirm: 'ยืนยันและนำไปแขวน',
    treeTitle: 'ต้นคริสต์มาสของพวกเรา 🎄',
    treeHint: 'ลากการ์ดหรือของตกแต่งไปวางตำแหน่งที่ชอบ',
    treeDecoration: 'เลือกของตกแต่งบนต้นไม้',
    treeBackground: 'เลือกสีพื้นหลังต้นคริสต์มาส',
    cardSize: 'ปรับขนาดการ์ดที่เลือก',
    noCardSelected: 'คลิกการ์ดบนต้นไม้เพื่อเลือก',
    back: 'ย้อนกลับ',
    shareNative: 'แชร์เป็นรูปภาพ',
    shareText: 'การ์ดคริสต์มาสจาก PolarCaptain',
    shareDownloaded: 'สร้างรูปการ์ดแล้ว กำลังดาวน์โหลดให้คุณ',
    home: 'กลับหน้าแรก',
  },
  en: {
    languageLabel: 'Choose language',
    thaiLabel: 'Thai',
    englishLabel: 'English',
    brand: 'PolarCaptain🧸',
    step: 'Steps',
    stepCard: 'Choose a card',
    stepMessage: 'Write a message',
    stepTree: 'Hang on the tree',
    title: 'A Letter to Santa',
    intro: 'Choose a card, write a message, and hang it on the Christmas tree.',
    cardDesign: 'Choose a card design',
    selected: 'Selected design',
    choose: 'Choose this design',
    messageTitle: 'Write on the back of the card',
    messageHint: 'Flip the card and write your own little message.',
    placeholder: 'Dear Santa... I hope this Christmas is full of joy 🎄',
    flip: 'Flip the card',
    flipBack: 'Show the front',
    cardDecoration: 'Choose a card emoji',
    confirm: 'Confirm and hang it',
    treeTitle: 'Our Christmas tree 🎄',
    treeHint: 'Drag cards or decorations to place them.',
    treeDecoration: 'Choose tree decorations',
    treeBackground: 'Choose tree background',
    cardSize: 'Resize selected card',
    noCardSelected: 'Click a card on the tree to select it',
    back: 'Go back',
    shareNative: 'Share as an image',
    shareText: 'A Christmas card from PolarCaptain',
    shareDownloaded: 'Your card image is ready and downloading',
    home: 'Back home',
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

function loadImage(source: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = reject;
    image.src = source;
  });
}

function drawWrappedText(
  context: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  lineHeight: number,
) {
  const words = text.split(/\s+/u);
  let line = '';
  let currentY = y;
  words.forEach((word) => {
    const testLine = line ? `${line} ${word}` : word;
    if (context.measureText(testLine).width > maxWidth && line) {
      context.fillText(line, x, currentY);
      line = word;
      currentY += lineHeight;
    } else {
      line = testLine;
    }
  });
  if (line) context.fillText(line, x, currentY);
}

export default function LetterPage() {
  const [language, setLanguage] = useState<Language>('th');
  const [languageLoaded, setLanguageLoaded] = useState(false);
  const [step, setStep] = useState(1);
  const [selectedCard, setSelectedCard] = useState(0);
  const [cardDecoration, setCardDecoration] = useState(0);
  const [treeDecoration, setTreeDecoration] = useState(0);
  const [message, setMessage] = useState('');
  const [treeCards, setTreeCards] = useState<TreeCard[]>([]);
  const [treeOrnaments, setTreeOrnaments] = useState<TreeOrnamentPosition[]>(
    DEFAULT_TREE_ORNAMENTS,
  );
  const [selectedOrnamentIndex, setSelectedOrnamentIndex] = useState<
    number | null
  >(null);
  const [treeBackground, setTreeBackground] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [flippedTreeCard, setFlippedTreeCard] = useState<string | null>(null);
  const [selectedTreeCardId, setSelectedTreeCardId] = useState<string | null>(
    null,
  );
  const treeCanvasRef = useRef<HTMLDivElement>(null);
  const draggingCardId = useRef<string | null>(null);
  const draggingOrnamentIndex = useRef<number | null>(null);
  const dragOffset = useRef({ x: 0, y: 0 });
  const dragMoved = useRef(false);
  const copy = COPY[language];
  const selectedTreeCard = treeCards.find(
    (card) => card.id === selectedTreeCardId,
  );

  useEffect(() => {
    const storedLanguage = window.localStorage.getItem(LANGUAGE_STORAGE_KEY);
    if (storedLanguage === 'th' || storedLanguage === 'en')
      setLanguage(storedLanguage);
    setLanguageLoaded(true);
    const storedBackground = window.localStorage.getItem(
      TREE_BACKGROUND_STORAGE_KEY,
    );
    if (storedBackground) setTreeBackground(Number(storedBackground) || 0);
    const storedOrnaments = window.localStorage.getItem(
      TREE_ORNAMENTS_STORAGE_KEY,
    );
    if (storedOrnaments) {
      try {
        const parsed = JSON.parse(storedOrnaments) as TreeOrnamentPosition[];
        if (Array.isArray(parsed)) setTreeOrnaments(parsed);
      } catch {
        window.localStorage.removeItem(TREE_ORNAMENTS_STORAGE_KEY);
      }
    }
    const storedCards = window.localStorage.getItem(TREE_CARDS_STORAGE_KEY);
    if (!storedCards) return;
    try {
      const parsed = JSON.parse(storedCards) as TreeCard[];
      if (Array.isArray(parsed)) setTreeCards(parsed);
    } catch {
      window.localStorage.removeItem(TREE_CARDS_STORAGE_KEY);
    }
  }, []);

  useEffect(() => {
    if (languageLoaded)
      window.localStorage.setItem(LANGUAGE_STORAGE_KEY, language);
  }, [language, languageLoaded]);

  const toggleFlip = () => setIsFlipped((current) => !current);
  const handleFlipKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      toggleFlip();
    }
  };

  const confirmCard = () => {
    const trimmedMessage = message.trim();
    if (!trimmedMessage) return;
    const newCard: TreeCard = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2)}`,
      card: selectedCard,
      cardDecoration,
      treeDecoration,
      message: trimmedMessage,
      scale: 1,
    };
    setTreeCards((current) => {
      const nextCards = [...current, newCard];
      window.localStorage.setItem(
        TREE_CARDS_STORAGE_KEY,
        JSON.stringify(nextCards),
      );
      return nextCards;
    });
    setSelectedTreeCardId(newCard.id);
    setFlippedTreeCard(null);
    setStep(3);
  };

  const chooseTreeDecoration = (index: number) => {
    setTreeDecoration(index);
    setTreeCards((current) => {
      if (current.length === 0) return current;
      const nextCards = current.map((card, cardIndex) =>
        cardIndex === current.length - 1
          ? { ...card, treeDecoration: index }
          : card,
      );
      window.localStorage.setItem(
        TREE_CARDS_STORAGE_KEY,
        JSON.stringify(nextCards),
      );
      return nextCards;
    });
  };

  const chooseTreeBackground = (index: number) => {
    setTreeBackground(index);
    window.localStorage.setItem(TREE_BACKGROUND_STORAGE_KEY, String(index));
  };

  const resizeSelectedCard = (scale: number) => {
    if (!selectedTreeCardId) return;
    setTreeCards((current) => {
      const nextCards = current.map((card) =>
        card.id === selectedTreeCardId ? { ...card, scale } : card,
      );
      window.localStorage.setItem(
        TREE_CARDS_STORAGE_KEY,
        JSON.stringify(nextCards),
      );
      return nextCards;
    });
  };

  const handleCardPointerDown = (
    event: ReactPointerEvent<HTMLDivElement>,
    cardId: string,
  ) => {
    const canvas = treeCanvasRef.current;
    if (!canvas) return;
    const cardRect = event.currentTarget.getBoundingClientRect();
    draggingCardId.current = cardId;
    draggingOrnamentIndex.current = null;
    setSelectedTreeCardId(cardId);
    dragOffset.current = {
      x: event.clientX - cardRect.left,
      y: event.clientY - cardRect.top,
    };
    dragMoved.current = false;
    event.preventDefault();
  };

  const handleOrnamentPointerDown = (
    event: ReactPointerEvent<HTMLSpanElement>,
    index: number,
  ) => {
    const ornamentRect = event.currentTarget.getBoundingClientRect();
    draggingCardId.current = null;
    draggingOrnamentIndex.current = index;
    dragOffset.current = {
      x: event.clientX - ornamentRect.left,
      y: event.clientY - ornamentRect.top,
    };
    dragMoved.current = false;
    setSelectedOrnamentIndex(index);
    event.preventDefault();
  };

  useEffect(() => {
    const moveCard = (event: PointerEvent) => {
      const canvas = treeCanvasRef.current;
      if (
        !canvas ||
        (!draggingCardId.current && draggingOrnamentIndex.current === null)
      )
        return;
      const canvasRect = canvas.getBoundingClientRect();
      const nextLeft = Math.min(
        88,
        Math.max(
          2,
          ((event.clientX - canvasRect.left - dragOffset.current.x) /
            canvasRect.width) *
            100,
        ),
      );
      const nextTop = Math.min(
        82,
        Math.max(
          4,
          ((event.clientY - canvasRect.top - dragOffset.current.y) /
            canvasRect.height) *
            100,
        ),
      );
      dragMoved.current = true;
      if (draggingCardId.current) {
        setTreeCards((current) => {
          const nextCards = current.map((card) =>
            card.id === draggingCardId.current
              ? { ...card, left: nextLeft, top: nextTop }
              : card,
          );
          window.localStorage.setItem(
            TREE_CARDS_STORAGE_KEY,
            JSON.stringify(nextCards),
          );
          return nextCards;
        });
      } else if (draggingOrnamentIndex.current !== null) {
        const ornamentIndex = draggingOrnamentIndex.current;
        setTreeOrnaments((current) => {
          const nextOrnaments = current.map((ornament, index) =>
            index === ornamentIndex
              ? { left: nextLeft, top: nextTop }
              : ornament,
          );
          window.localStorage.setItem(
            TREE_ORNAMENTS_STORAGE_KEY,
            JSON.stringify(nextOrnaments),
          );
          return nextOrnaments;
        });
      }
    };
    const releaseCard = () => {
      draggingCardId.current = null;
      draggingOrnamentIndex.current = null;
    };
    window.addEventListener('pointermove', moveCard);
    window.addEventListener('pointerup', releaseCard);
    return () => {
      window.removeEventListener('pointermove', moveCard);
      window.removeEventListener('pointerup', releaseCard);
    };
  }, []);

  const shareCard = async () => {
    const canvas = document.createElement('canvas');
    canvas.width = 1600;
    canvas.height = 1128;
    const context = canvas.getContext('2d');
    if (!context) return;
    context.fillStyle = '#f8f0df';
    context.fillRect(0, 0, canvas.width, canvas.height);
    const image = await loadImage(
      CARD_IMAGES[selectedCard] ?? CARD_IMAGES[0] ?? '',
    );
    const cardWidth = 680;
    const cardHeight = 960;
    context.drawImage(image, 72, 120, cardWidth, cardHeight);
    context.fillStyle = '#fffaf0';
    context.fillRect(848, 120, cardWidth, cardHeight);
    context.strokeStyle = '#6f1d1b';
    context.lineWidth = 6;
    context.strokeRect(848, 120, cardWidth, cardHeight);
    context.fillStyle = '#6f1d1b';
    context.font = 'bold 34px sans-serif';
    context.fillText('PolarCaptain ✦', 900, 195);
    context.font = '30px sans-serif';
    drawWrappedText(context, message, 900, 470, 570, 50);
    context.font = '64px sans-serif';
    context.fillText(
      CARD_DECORATIONS[cardDecoration] ?? CARD_DECORATIONS[0] ?? '',
      1380,
      980,
    );
    const blob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob(resolve, 'image/png'),
    );
    if (!blob) return;
    const file = new File([blob], 'polarcaptain-christmas-card.png', {
      type: 'image/png',
    });
    if (navigator.share && navigator.canShare?.({ files: [file] })) {
      await navigator.share({ title: copy.shareText, files: [file] });
      return;
    }
    const downloadUrl = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = downloadUrl;
    link.download = file.name;
    link.click();
    URL.revokeObjectURL(downloadUrl);
    window.alert(copy.shareDownloaded);
  };

  return (
    <main className="letter-page min-h-screen px-4 py-8 sm:px-8">
      <header
        className="site-nav relative z-10 mx-auto max-w-5xl"
        aria-label="Main navigation"
      >
        <a className="site-nav__brand" href="/">
          {copy.brand}
        </a>
        <div className="site-nav__actions">
          <LanguageSwitcher language={language} onChange={setLanguage} />
        </div>
      </header>
      <section className="letter-content" aria-labelledby="letter-title">
        <p className="doodle-label text-sm font-bold uppercase tracking-[0.3em]">
          PolarCaptain Mail
        </p>
        <h1 className="giveaway-title mt-4" id="letter-title">
          {copy.title}
        </h1>
        <p className="giveaway-intro">{copy.intro}</p>
        <div className="letter-stepper" aria-label={copy.step}>
          {[copy.stepCard, copy.stepMessage, copy.stepTree].map(
            (label, index) => (
              <div
                className={`letter-step ${step === index + 1 ? 'letter-step--active' : ''}`}
                key={label}
              >
                <span>{index + 1}</span>
                {label}
              </div>
            ),
          )}
        </div>

        {step === 1 && (
          <div className="letter-panel">
            <div className="letter-designer letter-designer--card">
              <div className="letter-card-stage">
                <div className="letter-card-preview">
                  <img
                    src={CARD_IMAGES[selectedCard]}
                    alt={`${copy.selected} ${selectedCard + 1}`}
                  />
                </div>
              </div>
              <aside
                className="letter-designer__controls letter-designer__controls--white"
                aria-label={copy.cardDesign}
              >
                <div className="letter-choice-group">
                  <h2>{copy.cardDesign}</h2>
                  <div className="letter-choice-grid letter-choice-grid--cards">
                    {CARD_IMAGES.map((image, index) => (
                      <button
                        aria-label={`${copy.selected} ${index + 1}`}
                        aria-pressed={selectedCard === index}
                        className={`letter-choice letter-choice--card ${selectedCard === index ? 'letter-choice--active' : ''}`}
                        key={image}
                        onClick={() => setSelectedCard(index)}
                        type="button"
                      >
                        <img src={image} alt="" />
                        <span>{index + 1}</span>
                      </button>
                    ))}
                  </div>
                </div>
                <button
                  className="doodle-button doodle-button--dark letter-designer__submit px-7 py-3 font-bold"
                  onClick={() => setStep(2)}
                  type="button"
                >
                  {copy.choose}
                </button>
              </aside>
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="letter-panel letter-writing-panel">
            <div className="letter-writing-layout">
              <div className="letter-writing-stage">
                <div
                  aria-label={isFlipped ? copy.flipBack : copy.flip}
                  className={`letter-flip-card ${isFlipped ? 'letter-flip-card--flipped' : ''}`}
                  onClick={toggleFlip}
                  onKeyDown={handleFlipKeyDown}
                  role="button"
                  tabIndex={0}
                >
                  <div className="letter-flip-card__inner">
                    <div className="letter-flip-card__face letter-flip-card__face--front">
                      <img
                        src={CARD_IMAGES[selectedCard]}
                        alt={`${copy.selected} ${selectedCard + 1}`}
                      />
                      <span>{copy.flip}</span>
                    </div>
                    <div
                      className="letter-flip-card__face letter-flip-card__face--back"
                      onClick={(event) => event.stopPropagation()}
                    >
                      <label htmlFor="letter-message-input">
                        {copy.messageTitle}
                      </label>
                      <textarea
                        id="letter-message-input"
                        aria-label={copy.messageTitle}
                        onChange={(event) => setMessage(event.target.value)}
                        placeholder={copy.placeholder}
                        value={message}
                      />
                      <span
                        className="letter-writing-paper__mark"
                        aria-hidden="true"
                      >
                        {CARD_DECORATIONS[cardDecoration]}
                      </span>
                    </div>
                  </div>
                </div>
                <button
                  className="doodle-button px-5 py-2 font-bold"
                  onClick={toggleFlip}
                  type="button"
                >
                  {isFlipped ? copy.flipBack : copy.flip}
                </button>
              </div>
              <aside className="letter-designer__controls letter-designer__controls--white">
                <div className="letter-choice-group">
                  <h2>{copy.cardDecoration}</h2>
                  <div className="letter-choice-grid">
                    {CARD_DECORATIONS.map((decoration, index) => (
                      <button
                        aria-label={decoration}
                        aria-pressed={cardDecoration === index}
                        className={`letter-choice letter-choice--swatch ${cardDecoration === index ? 'letter-choice--active' : ''}`}
                        key={decoration}
                        onClick={() => setCardDecoration(index)}
                        type="button"
                      >
                        {decoration}
                      </button>
                    ))}
                  </div>
                </div>
                <button
                  className="doodle-button doodle-button--dark letter-designer__submit px-7 py-3 font-bold"
                  disabled={!message.trim()}
                  onClick={confirmCard}
                  type="button"
                >
                  {copy.confirm}
                </button>
                <button
                  className="doodle-button px-6 py-2 font-bold"
                  onClick={() => setStep(1)}
                  type="button"
                >
                  {copy.back}
                </button>
              </aside>
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="letter-panel letter-tree-panel">
            <h2>{copy.treeTitle}</h2>
            <p className="letter-tree-hint">{copy.treeHint}</p>
            <div className="letter-tree-layout">
              <div
                className="letter-tree-canvas"
                aria-label={copy.treeTitle}
                ref={treeCanvasRef}
                style={{
                  backgroundColor: TREE_BACKGROUNDS[treeBackground],
                  backgroundImage: 'none',
                }}
              >
                <img
                  className="letter-tree-canvas__image"
                  src="/christmas-tree.png"
                  alt="ต้นคริสต์มาส"
                />
                {treeOrnaments.map((position, index) => (
                  <span
                    aria-hidden="true"
                    className={`letter-tree-ornament ${selectedOrnamentIndex === index ? 'letter-tree-ornament--selected' : ''}`}
                    key={index}
                    onClick={() => {
                      if (dragMoved.current) {
                        dragMoved.current = false;
                        return;
                      }
                      setSelectedOrnamentIndex(index);
                    }}
                    onPointerDown={(event) =>
                      handleOrnamentPointerDown(event, index)
                    }
                    style={
                      {
                        left: `${position.left}%`,
                        top: `${position.top}%`,
                        '--ornament-delay': `${index * 0.12}s`,
                      } as CSSProperties
                    }
                  >
                    {TREE_DECORATIONS[treeDecoration]}
                  </span>
                ))}
                {treeCards.map((treeCard, index) => (
                  <div
                    aria-label={`${copy.selected} ${index + 1}`}
                    className={`letter-hanging-card ${selectedTreeCardId === treeCard.id ? 'letter-hanging-card--selected' : ''} ${flippedTreeCard === treeCard.id ? 'letter-hanging-card--flipped' : ''}`}
                    key={treeCard.id}
                    onClick={() => {
                      if (dragMoved.current) {
                        dragMoved.current = false;
                        return;
                      }
                      setSelectedTreeCardId(treeCard.id);
                      setFlippedTreeCard((current) =>
                        current === treeCard.id ? null : treeCard.id,
                      );
                    }}
                    onPointerDown={(event) =>
                      handleCardPointerDown(event, treeCard.id)
                    }
                    role="button"
                    tabIndex={0}
                    style={
                      {
                        '--card-left': `${treeCard.left ?? [24, 50, 73, 36, 62, 15][index % 6]}%`,
                        '--card-top': `${treeCard.top ?? [27, 34, 23, 49, 53, 43][index % 6]}%`,
                        '--card-rotate': `${[-8, 5, -4, 7, -6, 3][index % 6]}deg`,
                        '--card-scale': treeCard.scale ?? 1,
                      } as CSSProperties
                    }
                  >
                    <span
                      className="letter-hanging-card__string"
                      aria-hidden="true"
                    />
                    <span
                      className="letter-hanging-card__pin"
                      aria-hidden="true"
                    >
                      ●
                    </span>
                    <span className="letter-hanging-card__inner">
                      <span className="letter-hanging-card__face letter-hanging-card__face--front">
                        <img src={CARD_IMAGES[treeCard.card]} alt="" />
                        <span>{CARD_DECORATIONS[treeCard.cardDecoration]}</span>
                      </span>
                      <span className="letter-hanging-card__face letter-hanging-card__face--back">
                        <strong>PolarCaptain ✦</strong>
                        <span>{treeCard.message}</span>
                      </span>
                    </span>
                  </div>
                ))}
              </div>
              <aside className="letter-tree-controls">
                <h2>{copy.treeDecoration}</h2>
                <div className="letter-choice-grid">
                  {TREE_DECORATIONS.map((decoration, index) => (
                    <button
                      aria-label={decoration}
                      aria-pressed={treeDecoration === index}
                      className={`letter-choice letter-choice--swatch ${treeDecoration === index ? 'letter-choice--active' : ''}`}
                      key={decoration}
                      onClick={() => chooseTreeDecoration(index)}
                      type="button"
                    >
                      {decoration}
                    </button>
                  ))}
                </div>
                <div className="letter-choice-group letter-tree-background-group">
                  <h2>{copy.treeBackground}</h2>
                  <div className="letter-choice-grid">
                    {TREE_BACKGROUNDS.map((color, index) => (
                      <button
                        aria-label={`${copy.treeBackground} ${index + 1}`}
                        aria-pressed={treeBackground === index}
                        className={`letter-choice letter-choice--swatch ${treeBackground === index ? 'letter-choice--active' : ''}`}
                        key={color}
                        onClick={() => chooseTreeBackground(index)}
                        style={{ backgroundColor: color }}
                        type="button"
                      />
                    ))}
                  </div>
                </div>
                <div className="letter-card-size-control">
                  <h2>{copy.cardSize}</h2>
                  {selectedTreeCard ? (
                    <>
                      <input
                        aria-label={copy.cardSize}
                        className="letter-card-size-control__range"
                        max="1.4"
                        min="0.55"
                        onChange={(event) =>
                          resizeSelectedCard(Number(event.target.value))
                        }
                        step="0.05"
                        type="range"
                        value={selectedTreeCard.scale ?? 1}
                      />
                      <span>
                        {Math.round((selectedTreeCard.scale ?? 1) * 100)}%
                      </span>
                    </>
                  ) : (
                    <p>{copy.noCardSelected}</p>
                  )}
                </div>
                <div className="letter-panel-actions">
                  <button
                    className="doodle-button doodle-button--dark px-5 py-2 font-bold"
                    onClick={() => void shareCard()}
                    type="button"
                  >
                    ↗ {copy.shareNative}
                  </button>
                  <a className="doodle-button px-5 py-2 font-bold" href="/">
                    {copy.home}
                  </a>
                </div>
              </aside>
            </div>
          </div>
        )}
      </section>
    </main>
  );
}
