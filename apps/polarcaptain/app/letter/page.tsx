'use client';

import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type PointerEvent as ReactPointerEvent,
} from 'react';
import { toPng } from 'html-to-image';
import ModeEditIcon from '@mui/icons-material/ModeEdit';

type Language = 'th' | 'en';
type TreeCard = {
  id: string;
  card: number;
  treeDecoration: number;
  message: string;
  credit?: string;
  messageLeft?: number;
  messageTop?: number;
  messageFontScale?: number;
  cardAspectRatio?: number;
  left?: number;
  top?: number;
  scale?: number;
};
type DeleteTarget =
  | { type: 'card'; id: string }
  | { type: 'ornament'; index: number }
  | { type: 'all' };

const LANGUAGE_STORAGE_KEY = 'polarcaptain-language';
const TREE_CARDS_STORAGE_KEY = 'polarcaptain-tree-cards';
const TREE_BACKGROUND_STORAGE_KEY = 'polarcaptain-tree-background';
const TREE_ORNAMENTS_STORAGE_KEY = 'polarcaptain-tree-ornaments';
const CARD_IMAGES = [
  '/card-pic1.png',
  '/card-pic2.png',
  '/card-pic3.png',
  '/card-pic4.png',
];
const CARD_ORNAMENT_IMAGES = [
  '/card1.JPG',
  '/card2.JPG',
  '/card3.JPG',
  '/card4.JPG',
];
const CARD_ICON_IMAGES = [
  '/icon/icon1.png',
  '/icon/icon2.png',
  '/icon/icon3.png',
  '/icon/icon4.png',
];
const CARD_ASPECT_RATIOS = [1264 / 1620, 1041 / 919, 1215 / 868, 1007 / 896];
const TREE_DECORATIONS = ['🎀', '⭐', '🧸', '🍬'];
const TREE_BACKGROUNDS = [
  { base: '#f7e9c7', stripe: '#b8dbe8' },
  { base: '#d9ecfb', stripe: '#fffaf0' },
  { base: '#ffe9a2', stripe: '#ffaeae' },
  { base: '#dcebdc', stripe: '#a8d5c0' },
  { base: '#fefff3', stripe: '#fffaec', image: '/star-bg.png' },
];
const EXPORT_FRAME_COLORS = [
  { label: 'แดง', color: '#c94c4c' },
  { label: 'ฟ้า', color: '#75b9d4' },
  { label: 'ดำ', color: '#2f3035' },
];
type TreeOrnamentPosition = {
  left: number;
  top: number;
  type?: 'emoji' | 'card';
  value?: number;
};
type PendingDragPosition = {
  left: number;
  top: number;
  cardId: string | null;
  ornamentIndex: number | null;
};

type PendingMessagePosition = {
  left: number;
  top: number;
};
const COPY = {
  th: {
    languageLabel: 'เลือกภาษา',
    thaiLabel: 'ภาษาไทย',
    englishLabel: 'ภาษาอังกฤษ',
    brand: 'PolarCaptain🧸',
    step: 'ขั้นตอน',
    stepCard: 'เลือกลายการ์ด',
    stepMessage: 'เขียนข้อความ',
    stepTree: 'วางบนต้นคริสต์มาส',
    title: 'ตกแต่งต้นคริสต์มาส',
    intro: 'เลือกการ์ด เขียนข้อความ แล้วนำไปวางที่ต้นคริสต์มาส',
    cardDesign: 'เลือกรูปแบบการ์ด',
    selected: 'ลายที่เลือก',
    choose: 'เลือกลายนี้',
    messageTitle: 'เขียนข้อความบนการ์ด',
    messageSize: 'ปรับขนาดตัวอักษร',
    creditLabel: 'christmastree decoration by ...',
    creditPlaceholder: 'ชื่อผู้ทำต้นคริสต์มาส',
    messageHint: 'พลิกการ์ดแล้วเขียนข้อความน่ารัก ๆ ของคุณลงไป',
    flipInstruction: 'กดหรือแตะที่การ์ดเพื่อพลิกด้านหลัง แล้วเขียนข้อความ',
    placeholder: 'ถึงซานต้า... ขอให้คริสต์มาสปีนี้เต็มไปด้วยความสุขนะ 🎄',
    characterCount: 'ตัวอักษร',
    flip: 'พลิกการ์ด',
    flipBack: 'กลับด้านหน้า',
    directMessageHint: 'ลากข้อความไปวางบนตำแหน่งที่ชอบบนการ์ดได้',
    confirm: 'ยืนยัน',
    treeTitle: 'ต้นคริสต์มาสของพวกเรา 🎄',
    treeHint: 'ลากการ์ดหรือของตกแต่งไปวางตำแหน่งที่ชอบ',
    treeDecoration: 'เลือกของตกแต่งบนต้นไม้',
    cardOrnament: 'ใช้รูปการ์ดเป็นของตกแต่งวงกลม',
    treeBackground: 'เลือกสีพื้นหลังต้นคริสต์มาส',
    cardSize: 'ปรับขนาดการ์ดที่เลือก',
    deleteSelected: 'ลบการ์ดที่เลือก',
    clearAll: 'ลบการ์ดทั้งหมด',
    clearAllConfirm: 'ต้องการลบการ์ดทั้งหมดใช่ไหม',
    resetOrnaments: 'รีเซ็ตของตกแต่งทั้งหมด',
    editCard: 'แก้ไขการ์ด',
    deleteTitle: 'ยืนยันการลบ',
    deleteQuestion: 'ต้องการลบสิ่งนี้ใช่ไหม',
    cancel: 'ยกเลิก',
    confirmDelete: 'ลบเลย',
    noCardSelected: 'คลิกการ์ดบนต้นไม้เพื่อเลือก',
    back: 'ย้อนกลับ',
    shareNative: 'แชร์เป็นรูปภาพ',
    saveImage: 'บันทึกการ์ดเป็นรูปภาพ',
    savedImage: 'บันทึกการ์ดเป็นรูปภาพแล้ว',
    saveSuccess: 'บันทึกสำเร็จแล้ว 🎄',
    saveSuccessHint: 'ภาพต้นคริสต์มาสของคุณพร้อมแชร์แล้ว',
    saveTagHint:
      'ฝากแท็กมาอวดที่ IG: polarcaptain\nหรือ IG: bbbabycheese ด้วยน้า',
    downloadImage: 'ดาวน์โหลดรูปภาพ',
    loading: 'กำลังเตรียมรูปภาพให้พร้อม...',
    close: 'ปิด',
    shareText: 'การ์ดคริสต์มาสจาก PolarCaptain',
    shareDownloaded: 'สร้างรูปการ์ดแล้ว กำลังดาวน์โหลดให้คุณ',
    editTree: 'ย้อนกลับไปแก้ไขต้นคริสต์มาส',
    home: 'กลับหน้าแรก',
    navVillage: 'หน้าแรก',
    navPhotobooth: 'กิจกรรม',
    navGiveaway: 'ของขวัญ',
    navAbout: 'เกี่ยวกับเรา',
  },
  en: {
    languageLabel: 'Choose language',
    thaiLabel: 'Thai',
    englishLabel: 'English',
    brand: 'PolarCaptain🧸',
    step: 'Steps',
    stepCard: 'Choose a card',
    stepMessage: 'Write a message',
    stepTree: 'Put on the tree',
    title: 'Decorate a Christmas Tree',
    intro: 'Choose a card, write a message, and put it on the Christmas tree.',
    cardDesign: 'Choose a card design',
    selected: 'Selected design',
    choose: 'Choose this design',
    messageTitle: 'Write on the card',
    messageSize: 'Adjust text size',
    creditLabel: 'christmastree decoration by ...',
    creditPlaceholder: 'Creator name',
    messageHint: 'Flip the card and write your own little message.',
    flipInstruction:
      'Tap or click the card to flip it over and write your message.',
    placeholder: 'Dear Santa... I hope this Christmas is full of joy 🎄',
    characterCount: 'characters',
    flip: 'Flip the card',
    flipBack: 'Show the front',
    directMessageHint: 'Drag the message to place it anywhere on the card.',
    confirm: 'Confirm',
    treeTitle: 'Our Christmas tree 🎄',
    treeHint: 'Drag cards or decorations to place them.',
    treeDecoration: 'Choose tree decorations',
    cardOrnament: 'Use card images as round ornaments',
    treeBackground: 'Choose tree background',
    cardSize: 'Resize selected card',
    deleteSelected: 'Delete selected card',
    clearAll: 'Clear all cards',
    clearAllConfirm: 'Delete all cards?',
    resetOrnaments: 'Reset all ornaments',
    editCard: 'Edit card',
    deleteTitle: 'Confirm deletion',
    deleteQuestion: 'Do you want to delete this?',
    cancel: 'Cancel',
    confirmDelete: 'Delete',
    noCardSelected: 'Click a card on the tree to select it',
    back: 'Go back',
    shareNative: 'Share as an image',
    saveImage: 'Save card as an image',
    savedImage: 'Card image saved',
    saveSuccess: 'Saved successfully 🎄',
    saveSuccessHint: 'Your Christmas tree image is ready to share.',
    saveTagHint: 'Tag us on IG: polarcaptain or IG: bbbabycheese ✦',
    downloadImage: 'Download image',
    loading: 'Preparing your images...',
    close: 'Close',
    shareText: 'A Christmas card from PolarCaptain',
    shareDownloaded: 'Your card image is ready and downloading',
    editTree: 'Back to edit the Christmas tree',
    home: 'Back home',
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
  const words = Array.from(text);
  let line = '';
  let currentY = y;
  words.forEach((word) => {
    const testLine = line + word;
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
  const [isLoading, setIsLoading] = useState(true);
  const [isBackgroundLoading, setIsBackgroundLoading] = useState(false);
  const [isNavOpen, setIsNavOpen] = useState(false);
  const [step, setStep] = useState(1);
  const [selectedCard, setSelectedCard] = useState(0);
  const [treeDecoration, setTreeDecoration] = useState(0);
  const [message, setMessage] = useState('');
  const [messagePosition, setMessagePosition] = useState({ left: 50, top: 58 });
  const [messageFontScale, setMessageFontScale] = useState(1);
  const [credit, setCredit] = useState('');
  const [treeCards, setTreeCards] = useState<TreeCard[]>([]);
  const [treeOrnaments, setTreeOrnaments] = useState<TreeOrnamentPosition[]>(
    [],
  );
  const [selectedOrnamentIndex, setSelectedOrnamentIndex] = useState<
    number | null
  >(null);
  const [treeBackground, setTreeBackground] = useState(0);
  const [exportFrameColor, setExportFrameColor] = useState(
    EXPORT_FRAME_COLORS[0]?.color ?? '#c94c4c',
  );
  const [selectedTreeCardId, setSelectedTreeCardId] = useState<string | null>(
    null,
  );
  const [deleteTarget, setDeleteTarget] = useState<DeleteTarget | null>(null);
  const [hasSavedCard, setHasSavedCard] = useState(false);
  const [savedImageUrl, setSavedImageUrl] = useState<string | null>(null);
  const [savedCardBlob, setSavedCardBlob] = useState<Blob | null>(null);
  const [alertMessage, setAlertMessage] = useState<string | null>(null);
  const treeCanvasRef = useRef<HTMLDivElement>(null);
  const treeArtworkRef = useRef<HTMLDivElement>(null);
  const draggingCardId = useRef<string | null>(null);
  const draggingOrnamentIndex = useRef<number | null>(null);
  const draggingMessage = useRef(false);
  const messageDragOffset = useRef({ x: 0, y: 0 });
  const cardPreviewRef = useRef<HTMLDivElement>(null);
  const dragOffset = useRef({ x: 0, y: 0 });
  const dragMoved = useRef(false);
  const pendingDragPosition = useRef<PendingDragPosition | null>(null);
  const dragFrame = useRef<number | null>(null);
  const pendingMessagePosition = useRef<PendingMessagePosition | null>(null);
  const messageFrame = useRef<number | null>(null);
  const copy = COPY[language];
  const selectedTreeBackground = TREE_BACKGROUNDS[treeBackground] ?? {
    base: '#f7e9c7',
    stripe: '#b8dbe8',
  };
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
        if (Array.isArray(parsed)) {
          const normalized = parsed.map((ornament, index) => ({
            ...ornament,
            type: ornament.type ?? 'emoji',
            value:
              typeof ornament.value === 'number'
                ? ornament.value
                : index % TREE_DECORATIONS.length,
          }));
          setTreeOrnaments(normalized);
          window.localStorage.setItem(
            TREE_ORNAMENTS_STORAGE_KEY,
            JSON.stringify(normalized),
          );
        }
      } catch {
        window.localStorage.removeItem(TREE_ORNAMENTS_STORAGE_KEY);
      }
    }
    const storedCards = window.localStorage.getItem(TREE_CARDS_STORAGE_KEY);
    if (!storedCards) return;
    try {
      const parsed = JSON.parse(storedCards) as TreeCard[];
      if (Array.isArray(parsed)) {
        const lastCard = parsed.at(-1);
        const onlyCard = lastCard ? [lastCard] : [];
        setTreeCards(onlyCard);
        setCredit(lastCard?.credit ?? '');
        window.localStorage.setItem(
          TREE_CARDS_STORAGE_KEY,
          JSON.stringify(onlyCard),
        );
      }
    } catch {
      window.localStorage.removeItem(TREE_CARDS_STORAGE_KEY);
    }
  }, []);

  useEffect(() => {
    let active = true;
    const assets = [
      '/christmastree-default.png',
      '/star-bg.png',
      ...CARD_IMAGES,
      ...CARD_ORNAMENT_IMAGES,
      ...CARD_ICON_IMAGES,
    ];

    void Promise.all(
      assets.map((source) => loadImage(source).catch(() => null)),
    )
      .then(() => {
        if (active) setIsLoading(false);
      })
      .catch(() => {
        if (active) setIsLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (languageLoaded)
      window.localStorage.setItem(LANGUAGE_STORAGE_KEY, language);
  }, [language, languageLoaded]);

  const confirmCard = () => {
    const trimmedMessage = message.trim();
    if (!trimmedMessage) return;
    const newCard: TreeCard = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2)}`,
      card: selectedCard,
      treeDecoration,
      message: trimmedMessage,
      credit: credit.trim(),
      messageLeft: messagePosition.left,
      messageTop: messagePosition.top,
      messageFontScale,
      cardAspectRatio: CARD_ASPECT_RATIOS[selectedCard],
      scale: 1,
    };
    setTreeCards(() => {
      const nextCards = [newCard];
      window.localStorage.setItem(
        TREE_CARDS_STORAGE_KEY,
        JSON.stringify(nextCards),
      );
      return nextCards;
    });
    setSelectedTreeCardId(newCard.id);
    setStep(3);
  };

  const handleMessagePointerDown = (
    event: ReactPointerEvent<HTMLSpanElement>,
  ) => {
    const messageRect = event.currentTarget.getBoundingClientRect();
    event.currentTarget.setPointerCapture?.(event.pointerId);
    draggingMessage.current = true;
    messageDragOffset.current = {
      x: event.clientX - messageRect.left,
      y: event.clientY - messageRect.top,
    };
    event.stopPropagation();
    event.preventDefault();
  };

  const updateCredit = (value: string) => {
    setCredit(value);
    setTreeCards((current) => {
      if (!current.length) return current;
      const nextCards = current.map((card) => ({ ...card, credit: value }));
      window.localStorage.setItem(
        TREE_CARDS_STORAGE_KEY,
        JSON.stringify(nextCards),
      );
      return nextCards;
    });
  };

  const chooseTreeDecoration = (index: number) => {
    setTreeDecoration(index);
    const newOrnament: TreeOrnamentPosition = {
      left: 18 + ((treeOrnaments.length * 19) % 64),
      top: 18 + ((treeOrnaments.length * 13) % 62),
      type: 'emoji',
      value: index,
    };
    setTreeOrnaments((current) => {
      const nextOrnaments = [...current, newOrnament];
      window.localStorage.setItem(
        TREE_ORNAMENTS_STORAGE_KEY,
        JSON.stringify(nextOrnaments),
      );
      return nextOrnaments;
    });
    setSelectedOrnamentIndex(treeOrnaments.length);
  };

  const chooseTreeBackground = (index: number) => {
    const background = TREE_BACKGROUNDS[index];
    if (!background?.image) {
      setTreeBackground(index);
      window.localStorage.setItem(TREE_BACKGROUND_STORAGE_KEY, String(index));
      return;
    }

    setIsBackgroundLoading(true);
    void loadImage(background.image)
      .catch(() => null)
      .then(() => {
        setTreeBackground(index);
        window.localStorage.setItem(TREE_BACKGROUND_STORAGE_KEY, String(index));
      })
      .finally(() => setIsBackgroundLoading(false));
  };

  const addCardOrnament = (cardIndex: number) => {
    const newOrnament: TreeOrnamentPosition = {
      left: 20 + ((treeOrnaments.length * 19) % 62),
      top: 20 + ((treeOrnaments.length * 13) % 58),
      type: 'card',
      value: cardIndex,
    };
    setTreeOrnaments((current) => {
      const nextOrnaments = [...current, newOrnament];
      window.localStorage.setItem(
        TREE_ORNAMENTS_STORAGE_KEY,
        JSON.stringify(nextOrnaments),
      );
      return nextOrnaments;
    });
    setSelectedOrnamentIndex(treeOrnaments.length);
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

  const requestDeleteSelectedCard = () => {
    if (!selectedTreeCardId) return;
    setDeleteTarget({ type: 'card', id: selectedTreeCardId });
  };

  const editTreeCard = (treeCard: TreeCard) => {
    setSelectedCard(Math.min(treeCard.card, CARD_IMAGES.length - 1));
    setMessage(treeCard.message);
    setMessagePosition({
      left: treeCard.messageLeft ?? 50,
      top: treeCard.messageTop ?? 58,
    });
    setMessageFontScale(treeCard.messageFontScale ?? 1);
    setCredit(treeCard.credit ?? '');
    setStep(2);
  };

  const startOverFromSuccess = () => {
    window.localStorage.removeItem(TREE_CARDS_STORAGE_KEY);
    window.localStorage.removeItem(TREE_ORNAMENTS_STORAGE_KEY);
    window.localStorage.removeItem(TREE_BACKGROUND_STORAGE_KEY);
    if (savedImageUrl) URL.revokeObjectURL(savedImageUrl);
    setTreeCards([]);
    setTreeOrnaments([]);
    setTreeBackground(0);
    setExportFrameColor(EXPORT_FRAME_COLORS[0]?.color ?? '#c94c4c');
    setTreeDecoration(0);
    setSelectedCard(0);
    setSelectedTreeCardId(null);
    setSelectedOrnamentIndex(null);
    setDeleteTarget(null);
    setAlertMessage(null);
    setMessage('');
    setMessagePosition({ left: 50, top: 58 });
    setMessageFontScale(1);
    setCredit('');
    setSavedImageUrl(null);
    setSavedCardBlob(null);
    setHasSavedCard(false);
    setStep(1);
    window.location.assign('/');
  };

  const editTreeFromSuccess = () => {
    if (savedImageUrl) URL.revokeObjectURL(savedImageUrl);
    setSavedImageUrl(null);
    setSavedCardBlob(null);
    setHasSavedCard(false);
    setAlertMessage(null);
    setStep(3);
  };

  const requestDeleteOrnament = (index: number) => {
    setDeleteTarget({ type: 'ornament', index });
  };

  const resetOrnaments = () => {
    setTreeOrnaments([]);
    window.localStorage.setItem(TREE_ORNAMENTS_STORAGE_KEY, JSON.stringify([]));
    setSelectedOrnamentIndex(null);
  };

  const confirmDelete = () => {
    if (!deleteTarget) return;
    if (deleteTarget.type === 'card') {
      setTreeCards((current) => {
        const nextCards = current.filter((card) => card.id !== deleteTarget.id);
        window.localStorage.setItem(
          TREE_CARDS_STORAGE_KEY,
          JSON.stringify(nextCards),
        );
        return nextCards;
      });
      if (selectedTreeCardId === deleteTarget.id) {
        setSelectedTreeCardId(null);
      }
    } else if (deleteTarget.type === 'ornament') {
      setTreeOrnaments((current) => {
        const nextOrnaments = current.filter(
          (_, index) => index !== deleteTarget.index,
        );
        window.localStorage.setItem(
          TREE_ORNAMENTS_STORAGE_KEY,
          JSON.stringify(nextOrnaments),
        );
        return nextOrnaments;
      });
      setSelectedOrnamentIndex(null);
    } else {
      setTreeCards([]);
      window.localStorage.removeItem(TREE_CARDS_STORAGE_KEY);
      setSelectedTreeCardId(null);
    }
    setDeleteTarget(null);
  };

  const handleCardPointerDown = (
    event: ReactPointerEvent<HTMLDivElement>,
    cardId: string,
  ) => {
    const artwork = treeArtworkRef.current;
    if (!artwork) return;
    event.currentTarget.setPointerCapture?.(event.pointerId);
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
    event.currentTarget.setPointerCapture?.(event.pointerId);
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
      const artwork = treeArtworkRef.current;
      const cardPreview = cardPreviewRef.current;
      if (draggingMessage.current && cardPreview) {
        const cardRect = cardPreview.getBoundingClientRect();
        const left = Math.min(
          85,
          Math.max(
            15,
            ((event.clientX - cardRect.left - messageDragOffset.current.x) /
              cardRect.width) *
              100,
          ),
        );
        const top = Math.min(
          90,
          Math.max(
            8,
            ((event.clientY - cardRect.top - messageDragOffset.current.y) /
              cardRect.height) *
              100,
          ),
        );
        pendingMessagePosition.current = { left, top };
        if (messageFrame.current === null) {
          messageFrame.current = window.requestAnimationFrame(() => {
            const pendingMessage = pendingMessagePosition.current;
            messageFrame.current = null;
            if (pendingMessage) setMessagePosition(pendingMessage);
          });
        }
        return;
      }
      if (
        !canvas ||
        !artwork ||
        (!draggingCardId.current && draggingOrnamentIndex.current === null)
      )
        return;
      const canvasRect = artwork.getBoundingClientRect();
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
      pendingDragPosition.current = {
        left: nextLeft,
        top: nextTop,
        cardId: draggingCardId.current,
        ornamentIndex: draggingOrnamentIndex.current,
      };
      if (dragFrame.current === null) {
        dragFrame.current = window.requestAnimationFrame(() => {
          const pending = pendingDragPosition.current;
          dragFrame.current = null;
          if (!pending) return;
          if (pending.cardId) {
            setTreeCards((current) =>
              current.map((card) =>
                card.id === pending.cardId
                  ? { ...card, left: pending.left, top: pending.top }
                  : card,
              ),
            );
          } else if (pending.ornamentIndex !== null) {
            setTreeOrnaments((current) =>
              current.map((ornament, index) =>
                index === pending.ornamentIndex
                  ? { ...ornament, left: pending.left, top: pending.top }
                  : ornament,
              ),
            );
          }
        });
      }
    };
    const releaseCard = () => {
      const pending = pendingDragPosition.current;
      const pendingMessage = pendingMessagePosition.current;
      if (messageFrame.current !== null) {
        window.cancelAnimationFrame(messageFrame.current);
        messageFrame.current = null;
      }
      if (pendingMessage) setMessagePosition(pendingMessage);
      if (dragFrame.current !== null) {
        window.cancelAnimationFrame(dragFrame.current);
        dragFrame.current = null;
      }
      if (pending?.cardId) {
        setTreeCards((current) => {
          const nextCards = current.map((card) =>
            card.id === pending.cardId
              ? { ...card, left: pending.left, top: pending.top }
              : card,
          );
          window.localStorage.setItem(
            TREE_CARDS_STORAGE_KEY,
            JSON.stringify(nextCards),
          );
          return nextCards;
        });
      } else if (pending && pending.ornamentIndex !== null) {
        setTreeOrnaments((current) => {
          const nextOrnaments = current.map((ornament, index) =>
            index === pending.ornamentIndex
              ? { ...ornament, left: pending.left, top: pending.top }
              : ornament,
          );
          window.localStorage.setItem(
            TREE_ORNAMENTS_STORAGE_KEY,
            JSON.stringify(nextOrnaments),
          );
          return nextOrnaments;
        });
      }
      pendingDragPosition.current = null;
      pendingMessagePosition.current = null;
      draggingCardId.current = null;
      draggingOrnamentIndex.current = null;
      draggingMessage.current = false;
    };
    window.addEventListener('pointermove', moveCard);
    window.addEventListener('pointerup', releaseCard);
    window.addEventListener('pointercancel', releaseCard);
    return () => {
      window.removeEventListener('pointermove', moveCard);
      window.removeEventListener('pointerup', releaseCard);
      window.removeEventListener('pointercancel', releaseCard);
    };
  }, []);

  const createTreeBlob = async (frameColor = exportFrameColor) => {
    const preview = treeCanvasRef.current;
    if (preview) {
      const previewImages = Array.from(
        preview.querySelectorAll<HTMLImageElement>('img'),
      );
      await Promise.all([
        selectedTreeBackground.image
          ? loadImage(selectedTreeBackground.image).catch(() => null)
          : Promise.resolve(),
        ...previewImages.map((image) => image.decode().catch(() => undefined)),
        document.fonts?.ready ?? Promise.resolve(),
      ]);
      preview.classList.add('letter-tree-canvas--export');
      let previewUrl: string;
      try {
        previewUrl = await toPng(preview, {
          cacheBust: false,
          pixelRatio: 2,
          filter: (node) =>
            !node.classList?.contains('letter-object-delete') &&
            !node.classList?.contains('letter-object-edit'),
        });
      } finally {
        preview.classList.remove('letter-tree-canvas--export');
      }
      const canvas = document.createElement('canvas');
      canvas.width = 1080;
      canvas.height = 1920;
      const context = canvas.getContext('2d');
      if (!context) return;
      context.fillStyle = '#fffaf0';
      context.fillRect(0, 0, canvas.width, canvas.height);
      context.strokeStyle = frameColor;
      context.lineWidth = 24;
      context.beginPath();
      context.roundRect(12, 12, canvas.width - 24, canvas.height - 24, 36);
      context.stroke();
      const previewImage = await loadImage(previewUrl);
      const previewHeight = 900 * (previewImage.height / previewImage.width);
      const previewCropTop = Math.max(0, (previewHeight - 1300) / 2);
      context.drawImage(
        previewImage,
        90,
        120 - previewCropTop,
        900,
        previewHeight,
      );
      context.fillStyle = '#6f1d1b';
      context.font = '36px "Itim-Regular", cursive';
      context.textAlign = 'center';
      drawWrappedText(
        context,
        treeCards[0]?.message ?? message,
        canvas.width / 2,
        1460,
        760,
        44,
      );
      if (treeCards[0]?.credit) {
        context.font = '34px "SleepyBear", cursive';
        context.fillText(
          `christmastree decoration by ${treeCards[0].credit}`,
          canvas.width / 2,
          1680,
        );
      }
      context.fillStyle = '#6f1d1b';
      context.font = 'bold 38px sans-serif';
      context.textAlign = 'center';
      context.fillText('◎ polarcaptain', canvas.width / 2, 1800);
      return new Promise<Blob | null>((resolve) =>
        canvas.toBlob(resolve, 'image/png'),
      );
    }
    const canvas = document.createElement('canvas');
    canvas.width = 1080;
    canvas.height = 1920;
    const context = canvas.getContext('2d');
    if (!context) return;
    context.fillStyle = '#fffaf0';
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.strokeStyle = frameColor;
    context.lineWidth = 24;
    context.beginPath();
    context.roundRect(12, 12, canvas.width - 24, canvas.height - 24, 36);
    context.stroke();
    const frame = { left: 90, top: 120, width: 900, height: 1300 };
    context.save();
    context.beginPath();
    context.roundRect(frame.left, frame.top, frame.width, frame.height, 42);
    context.clip();
    if (selectedTreeBackground.image) {
      const backgroundImage = await loadImage(selectedTreeBackground.image);
      const backgroundScale = Math.max(
        frame.width / backgroundImage.width,
        frame.height / backgroundImage.height,
      );
      const backgroundWidth = backgroundImage.width * backgroundScale;
      const backgroundHeight = backgroundImage.height * backgroundScale;
      context.drawImage(
        backgroundImage,
        frame.left + (frame.width - backgroundWidth) / 2,
        frame.top + (frame.height - backgroundHeight) / 2,
        backgroundWidth,
        backgroundHeight,
      );
    } else {
      context.fillStyle = selectedTreeBackground.base;
      context.fillRect(frame.left, frame.top, frame.width, frame.height);
      context.strokeStyle = selectedTreeBackground.stripe;
      context.lineWidth = 48;
      for (
        let x = frame.left - frame.height;
        x < frame.left + frame.width;
        x += 96
      ) {
        context.beginPath();
        context.moveTo(x, frame.top + frame.height);
        context.lineTo(x + frame.height, frame.top);
        context.stroke();
      }
    }
    const treeImage = await loadImage('/christmastree-default.png');
    const treeAreaHeight = frame.height - 100;
    const treeAreaTop = frame.top + 50;
    const treeScale = Math.min(
      frame.width / treeImage.width,
      treeAreaHeight / treeImage.height,
    );
    const treeWidth = treeImage.width * treeScale;
    const treeHeight = treeImage.height * treeScale;
    context.drawImage(
      treeImage,
      frame.left + (frame.width - treeWidth) / 2,
      treeAreaTop + (treeAreaHeight - treeHeight) / 2,
      treeWidth,
      treeHeight,
    );
    context.restore();

    context.fillStyle = '#6f1d1b';
    context.font = '36px "Itim-Regular", cursive';
    context.textAlign = 'center';
    drawWrappedText(
      context,
      treeCards[0]?.message ?? message,
      canvas.width / 2,
      1460,
      760,
      44,
    );

    for (const [index, ornament] of treeOrnaments.entries()) {
      const x = frame.left + (ornament.left / 100) * frame.width;
      const y = treeAreaTop + (ornament.top / 100) * treeAreaHeight;
      if (ornament.type === 'card') {
        const ornamentImage = await loadImage(
          CARD_ORNAMENT_IMAGES[ornament.value ?? 0] ??
            CARD_ORNAMENT_IMAGES[0] ??
            '',
        );
        const size = 76;
        context.save();
        context.beginPath();
        context.arc(x, y, size / 2, 0, Math.PI * 2);
        context.clip();
        context.drawImage(
          ornamentImage,
          x - size / 2,
          y - size / 2,
          size,
          size,
        );
        context.restore();
        context.strokeStyle = '#fffaf0';
        context.lineWidth = 4;
        context.beginPath();
        context.arc(x, y, size / 2, 0, Math.PI * 2);
        context.stroke();
      } else {
        context.font = '48px "Itim-Regular", cursive';
        context.fillText(
          TREE_DECORATIONS[ornament.value ?? index % TREE_DECORATIONS.length] ??
            '',
          x - 24,
          y + 18,
        );
      }
    }

    for (const [index, treeCard] of treeCards.entries()) {
      const scale = treeCard.scale ?? 1;
      const cardWidth = 180 * scale;
      const cardHeight = cardWidth / (treeCard.cardAspectRatio ?? 2480 / 3496);
      const x =
        frame.left +
        ((treeCard.left ?? [24, 50, 73, 36, 62, 15][index % 6] ?? 24) / 100) *
          frame.width;
      const y =
        treeAreaTop +
        ((treeCard.top ?? [27, 34, 23, 49, 53, 43][index % 6] ?? 27) / 100) *
          treeAreaHeight;
      const cardImage = await loadImage(
        CARD_IMAGES[treeCard.card] ?? CARD_IMAGES[0] ?? '',
      );
      context.save();
      context.translate(x + cardWidth / 2, y + cardHeight / 2);
      context.rotate((([-8, 5, -4, 7, -6, 3][index % 6] ?? 0) * Math.PI) / 180);
      context.translate(-cardWidth / 2, -cardHeight / 2);
      context.drawImage(cardImage, 0, 0, cardWidth, cardHeight);
      context.fillStyle = '#432821';
      context.font = `${14 * scale}px "Itim-Regular", cursive`;
      context.textAlign = 'center';
      drawWrappedText(
        context,
        treeCard.message,
        cardWidth / 2,
        cardHeight * 0.52,
        cardWidth * 0.76,
        20 * scale,
      );
      context.restore();
    }

    context.fillStyle = '#6f1d1b';
    context.font = 'bold 38px sans-serif';
    context.textAlign = 'center';
    const creditY = 1800;
    const iconX = canvas.width / 2 - 150;
    context.strokeStyle = '#9b3d3d';
    context.lineWidth = 8;
    context.beginPath();
    context.roundRect(iconX - 28, creditY - 34, 56, 56, 14);
    context.stroke();
    context.beginPath();
    context.arc(iconX, creditY - 6, 14, 0, Math.PI * 2);
    context.stroke();
    context.fillStyle = '#9b3d3d';
    context.beginPath();
    context.arc(iconX + 17, creditY - 23, 4, 0, Math.PI * 2);
    context.fill();
    context.fillText('polarcaptain', canvas.width / 2 + 70, creditY);
    if (treeCards[0]?.credit ?? credit) {
      context.font = '34px "SleepyBear", cursive';
      context.fillText(
        `christmastree decoration by ${treeCards[0]?.credit ?? credit}`,
        canvas.width / 2,
        1680,
      );
    }
    return new Promise<Blob | null>((resolve) =>
      canvas.toBlob(resolve, 'image/png'),
    );
  };

  const saveCard = async () => {
    const blob = await createTreeBlob();
    if (!blob) return;
    setSavedCardBlob(blob);
    setSavedImageUrl(URL.createObjectURL(blob));
    setSelectedTreeCardId(null);
    setSelectedOrnamentIndex(null);
    setHasSavedCard(true);
    setStep(4);
    setAlertMessage(copy.saveTagHint);
  };

  const updateSavedFrameColor = async (color: string) => {
    setExportFrameColor(color);
    const blob = await createTreeBlob(color);
    if (!blob) return;
    if (savedImageUrl) URL.revokeObjectURL(savedImageUrl);
    setSavedCardBlob(blob);
    setSavedImageUrl(URL.createObjectURL(blob));
  };

  const downloadSavedCard = () => {
    if (!savedCardBlob) return;
    const downloadUrl = URL.createObjectURL(savedCardBlob);
    const link = document.createElement('a');
    link.href = downloadUrl;
    link.download = 'polarcaptain-christmas-card.png';
    link.rel = 'noopener';
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(downloadUrl), 1500);
  };

  const shareCard = async () => {
    if (!hasSavedCard || !savedCardBlob) return;
    const blob = savedCardBlob;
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
    link.rel = 'noopener';
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(downloadUrl), 1500);
    setAlertMessage(copy.shareDownloaded);
  };

  return (
    <main
      className="letter-page min-h-screen px-4 py-8 sm:px-8"
      aria-busy={isLoading || isBackgroundLoading}
    >
      {(isLoading || isBackgroundLoading) && (
        <div className="letter-loading-dialog" role="status" aria-live="polite">
          <div className="letter-loading-dialog__card">
            <div className="letter-loading-dialog__spinner" aria-hidden="true">
              🎄
            </div>
            <p>{copy.loading}</p>
          </div>
        </div>
      )}
      <header
        className="site-nav relative z-10 mx-auto max-w-5xl"
        aria-label="Main navigation"
      >
        <a className="site-nav__brand" href="/">
          {copy.brand}
        </a>
        <div className="site-nav__actions">
          <button
            aria-expanded={isNavOpen}
            aria-label={isNavOpen ? 'ปิดเมนู' : 'เปิดเมนู'}
            className="site-nav__toggle"
            onClick={() => setIsNavOpen((open) => !open)}
            type="button"
          >
            <span aria-hidden="true">{isNavOpen ? '×' : '☰'}</span>
          </button>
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
      <section className="letter-content" aria-labelledby="letter-title">
        <h1 className="giveaway-title letter-title mt-4" id="letter-title">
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
                <div
                  className={`letter-card-preview ${selectedCard === 0 ? 'letter-card-preview--tilted' : ''}`}
                  style={{ aspectRatio: CARD_ASPECT_RATIOS[selectedCard] }}
                >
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
                    {CARD_ICON_IMAGES.map((image, index) => (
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
                  className={`letter-writing-card-preview ${selectedCard === 0 ? 'letter-writing-card-preview--tilted' : ''}`}
                  ref={cardPreviewRef}
                  style={{ aspectRatio: CARD_ASPECT_RATIOS[selectedCard] }}
                >
                  <img
                    src={CARD_IMAGES[selectedCard]}
                    alt={`${copy.selected} ${selectedCard + 1}`}
                  />
                  {message && (
                    <span
                      className="letter-writing-card-preview__message"
                      onPointerDown={handleMessagePointerDown}
                      style={
                        {
                          left: `${messagePosition.left}%`,
                          top: `${messagePosition.top}%`,
                          '--message-scale': messageFontScale,
                        } as CSSProperties
                      }
                    >
                      {message}
                    </span>
                  )}
                </div>
                <p className="letter-flip-instruction">
                  {copy.directMessageHint}
                </p>
              </div>
              <aside className="letter-designer__controls letter-designer__controls--white">
                <label
                  className="letter-writing-label"
                  htmlFor="letter-message-input"
                >
                  {copy.messageTitle}
                </label>
                <textarea
                  id="letter-message-input"
                  aria-label={copy.messageTitle}
                  className="letter-writing-textarea"
                  onChange={(event) => setMessage(event.target.value)}
                  maxLength={50}
                  placeholder={copy.placeholder}
                  value={message}
                />
                <small className="letter-character-count">
                  {message.length}/50 {copy.characterCount}
                </small>
                <label className="letter-message-size-control">
                  {copy.messageSize}
                  <input
                    aria-label={copy.messageSize}
                    max="1.5"
                    min="0.65"
                    onChange={(event) =>
                      setMessageFontScale(Number(event.target.value))
                    }
                    step="0.05"
                    type="range"
                    value={messageFontScale}
                  />
                  <span>{Math.round(messageFontScale * 100)}%</span>
                </label>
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

        {step === 4 && savedImageUrl && (
          <div className="letter-panel letter-success-panel">
            <h2>{copy.saveSuccess}</h2>
            <p>{copy.saveSuccessHint}</p>
            <div className="letter-success-preview-layout">
              <a
                className="letter-success-image-link"
                download="polarcaptain-christmas-card.png"
                href={savedImageUrl}
              >
                <img
                  className="letter-success-image"
                  src={savedImageUrl}
                  alt={copy.saveSuccess}
                  decoding="async"
                />
              </a>
              <div className="letter-success-frame-picker">
                <h3>เลือกสีกรอบรูป</h3>
                <div className="letter-success-frame-picker__options">
                  {EXPORT_FRAME_COLORS.map((frame) => (
                    <button
                      aria-label={`กรอบสี${frame.label}`}
                      aria-pressed={exportFrameColor === frame.color}
                      className={`letter-success-frame-picker__option ${exportFrameColor === frame.color ? 'letter-success-frame-picker__option--active' : ''}`}
                      key={frame.color}
                      onClick={() => void updateSavedFrameColor(frame.color)}
                      style={{ backgroundColor: frame.color }}
                      type="button"
                    >
                      <span className="sr-only">{frame.label}</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
            <div className="letter-panel-actions">
              <button
                className="doodle-button px-6 py-2 font-bold"
                onClick={editTreeFromSuccess}
                type="button"
              >
                ← {copy.editTree}
              </button>
              <button
                className="doodle-button doodle-button--dark px-6 py-2 font-bold"
                onClick={downloadSavedCard}
                type="button"
              >
                ↓ {copy.downloadImage}
              </button>
              <button
                className="doodle-button doodle-button--dark px-6 py-2 font-bold"
                onClick={() => void shareCard()}
                type="button"
              >
                ↗ {copy.shareNative}
              </button>
              <button
                className="doodle-button px-6 py-2 font-bold"
                onClick={startOverFromSuccess}
                type="button"
              >
                {copy.home}
              </button>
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
                onClick={() => {
                  setSelectedTreeCardId(null);
                  setSelectedOrnamentIndex(null);
                }}
                ref={treeCanvasRef}
              >
                <div
                  aria-hidden="true"
                  className="letter-tree-canvas__background"
                  style={{
                    backgroundColor: selectedTreeBackground.base,
                    backgroundImage: selectedTreeBackground.image
                      ? 'none'
                      : `repeating-linear-gradient(135deg, transparent 0 1.25rem, ${selectedTreeBackground.stripe} 1.25rem 2.5rem)`,
                    backgroundPosition: 'center',
                    backgroundSize: 'auto',
                  }}
                >
                  {selectedTreeBackground.image && (
                    <img
                      className="letter-tree-canvas__background-image"
                      src={selectedTreeBackground.image}
                      alt=""
                      decoding="async"
                    />
                  )}
                </div>
                <div
                  className="letter-tree-canvas__artwork"
                  ref={treeArtworkRef}
                >
                  <div className="letter-tree-canvas__tree-layer">
                    <img
                      className="letter-tree-canvas__image"
                      src="/christmastree-default.png"
                      alt="ต้นคริสต์มาส"
                      decoding="async"
                      fetchPriority="high"
                    />
                  </div>
                  {treeOrnaments.map((position, index) => (
                    <span
                      className={`letter-tree-ornament ${position.type === 'card' ? 'letter-tree-ornament--card' : ''} ${selectedOrnamentIndex === index ? 'letter-tree-ornament--selected' : ''}`}
                      key={index}
                      onClick={(event) => {
                        event.stopPropagation();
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
                      {position.type === 'card' ? (
                        <img
                          className="letter-tree-card-ornament__image"
                          src={
                            CARD_ORNAMENT_IMAGES[position.value ?? 0] ??
                            CARD_ORNAMENT_IMAGES[0]
                          }
                          alt=""
                          decoding="async"
                        />
                      ) : (
                        TREE_DECORATIONS[
                          position.value ?? index % TREE_DECORATIONS.length
                        ]
                      )}
                      {selectedOrnamentIndex === index && (
                        <button
                          aria-label={copy.deleteSelected}
                          className="letter-object-delete"
                          onClick={(event) => {
                            event.stopPropagation();
                            requestDeleteOrnament(index);
                          }}
                          onPointerDown={(event) => event.stopPropagation()}
                          type="button"
                        >
                          ×
                        </button>
                      )}
                    </span>
                  ))}
                  {treeCards.map((treeCard, index) => (
                    <div
                      aria-label={`${copy.selected} ${index + 1}`}
                      className={`letter-hanging-card ${selectedTreeCardId === treeCard.id ? 'letter-hanging-card--selected' : ''}`}
                      key={treeCard.id}
                      onClick={(event) => {
                        event.stopPropagation();
                        if (dragMoved.current) {
                          dragMoved.current = false;
                          return;
                        }
                        setSelectedTreeCardId(treeCard.id);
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
                          '--card-aspect':
                            treeCard.cardAspectRatio ?? 2480 / 3496,
                        } as CSSProperties
                      }
                    >
                      <span className="letter-hanging-card__inner">
                        <span className="letter-hanging-card__face letter-hanging-card__face--front">
                          <img
                            src={CARD_IMAGES[treeCard.card] ?? CARD_IMAGES[0]}
                            alt=""
                            decoding="async"
                          />
                          <span
                            className="letter-hanging-card__message"
                            style={
                              {
                                left: `${treeCard.messageLeft ?? 50}%`,
                                top: `${treeCard.messageTop ?? 58}%`,
                                '--message-scale':
                                  treeCard.messageFontScale ?? 1,
                              } as CSSProperties
                            }
                          >
                            {treeCard.message}
                          </span>
                        </span>
                      </span>
                      {selectedTreeCardId === treeCard.id && (
                        <>
                          <button
                            aria-label={copy.deleteSelected}
                            className="letter-object-delete letter-object-delete--card"
                            onClick={(event) => {
                              event.stopPropagation();
                              requestDeleteSelectedCard();
                            }}
                            onPointerDown={(event) => event.stopPropagation()}
                            type="button"
                          >
                            ×
                          </button>
                          <button
                            aria-label={copy.editCard}
                            className="letter-object-edit letter-object-edit--card"
                            onClick={(event) => {
                              event.stopPropagation();
                              editTreeCard(treeCard);
                            }}
                            onPointerDown={(event) => event.stopPropagation()}
                            type="button"
                          >
                            <ModeEditIcon fontSize="small" aria-hidden="true" />
                          </button>
                        </>
                      )}
                    </div>
                  ))}
                </div>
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
                  {CARD_ORNAMENT_IMAGES.map((image, index) => (
                    <button
                      aria-label={`${copy.treeDecoration} card ${index + 1}`}
                      className="letter-choice letter-choice--card"
                      key={image}
                      onClick={() => addCardOrnament(index)}
                      type="button"
                    >
                      <img src={image} alt="" />
                      <span>{index + 1}</span>
                    </button>
                  ))}
                </div>
                <div className="letter-choice-group letter-tree-background-group">
                  <h2>{copy.treeBackground}</h2>
                  <div className="letter-choice-grid">
                    {TREE_BACKGROUNDS.map((background, index) => (
                      <button
                        aria-label={`${copy.treeBackground} ${index + 1}`}
                        aria-pressed={treeBackground === index}
                        className={`letter-choice letter-choice--swatch ${treeBackground === index ? 'letter-choice--active' : ''}`}
                        key={background.base}
                        onClick={() => chooseTreeBackground(index)}
                        style={{
                          backgroundColor: background.base,
                          backgroundImage: background.image
                            ? `url(${background.image})`
                            : `repeating-linear-gradient(135deg, transparent 0 0.55rem, ${background.stripe} 0.55rem 1.1rem)`,
                          backgroundPosition: 'center',
                          backgroundSize: background.image ? 'cover' : 'auto',
                        }}
                        type="button"
                      />
                    ))}
                  </div>
                </div>
                <label className="letter-credit-control">
                  {copy.creditLabel}
                  <input
                    aria-label={copy.creditLabel}
                    onChange={(event) => updateCredit(event.target.value)}
                    placeholder={copy.creditPlaceholder}
                    type="text"
                    value={credit}
                  />
                </label>
                <div className="letter-card-size-control">
                  <h2>{copy.cardSize}</h2>
                  {selectedTreeCard ? (
                    <>
                      <input
                        aria-label={copy.cardSize}
                        className="letter-card-size-control__range"
                        max="1.5"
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
                <div className="letter-card-actions">
                  <button
                    className="doodle-button px-4 py-2 font-bold"
                    onClick={resetOrnaments}
                    type="button"
                  >
                    ↻ {copy.resetOrnaments}
                  </button>
                </div>
                <div className="letter-panel-actions">
                  <button
                    className="doodle-button doodle-button--dark px-5 py-2 font-bold"
                    onClick={() => void saveCard()}
                    type="button"
                  >
                    ↓ {copy.saveImage}
                  </button>
                  <button
                    className="doodle-button doodle-button--dark px-5 py-2 font-bold"
                    disabled={!hasSavedCard}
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
      {deleteTarget && (
        <div
          className="letter-delete-dialog"
          role="dialog"
          aria-modal="true"
          aria-labelledby="letter-delete-title"
        >
          <div className="letter-delete-dialog__card">
            <button
              aria-label={copy.cancel}
              className="letter-delete-dialog__close"
              onClick={() => setDeleteTarget(null)}
              type="button"
            >
              ×
            </button>
            <h2 id="letter-delete-title">{copy.deleteTitle}</h2>
            <p>
              {deleteTarget.type === 'all'
                ? copy.clearAllConfirm
                : copy.deleteQuestion}
            </p>
            <div className="letter-delete-dialog__actions">
              <button
                className="doodle-button px-5 py-2 font-bold"
                onClick={() => setDeleteTarget(null)}
                type="button"
              >
                {copy.cancel}
              </button>
              <button
                className="doodle-button doodle-button--danger px-5 py-2 font-bold"
                onClick={confirmDelete}
                type="button"
              >
                {copy.confirmDelete}
              </button>
            </div>
          </div>
        </div>
      )}
      {alertMessage && (
        <div
          className="letter-delete-dialog"
          role="alertdialog"
          aria-modal="true"
        >
          <div className="letter-delete-dialog__card">
            <button
              aria-label={copy.close}
              className="letter-delete-dialog__close"
              onClick={() => setAlertMessage(null)}
              type="button"
            >
              ×
            </button>
            <h2>{copy.saveSuccess}</h2>
            <p>{alertMessage}</p>
            <button
              className="doodle-button doodle-button--dark px-5 py-2 font-bold"
              onClick={() => setAlertMessage(null)}
              type="button"
            >
              {copy.close}
            </button>
          </div>
        </div>
      )}
    </main>
  );
}
