import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Maximize, RotateCcw } from 'lucide-react';
import { applyPageMeta } from '../seo';
import { useBackToClose } from '../lib/useBackToClose';
import { lockScroll } from '../ui/chrome';
import VERSES from '../promise/verses.json';
import '../promise/promise.css';

/* Promise verses, for one shared screen in church: someone calls a number, their card is turned over.
   Unlisted: not in the menu, PAGES (seo.js) or the sitemap. vercel.json serves /promise directly. */

const KEY = 'lhag-promise';
const EASE = [0.16, 1, 0.3, 1];
const CARD_HEIGHT = 0.88; // of the window, same as .promise-card in promise.css
const FLIP_MS = 1500; // a stray second click must not close the card before it has turned over
const photoUrl = (verse) => `/images/promise/${verse.photo}.webp`;

/** Which verse is behind each number. A new order every round, so nobody can know their verse beforehand. */
const newRound = () => {
  const order = VERSES.map((_, i) => i);
  for (let i = order.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [order[i], order[j]] = [order[j], order[i]];
  }
  return { order, opened: [] };
};

/** The round is kept on this device, so refreshing the page does not lose it. */
const savedRound = () => {
  try {
    const { order, opened } = JSON.parse(localStorage.getItem(KEY));
    const complete = order.length === VERSES.length && VERSES.every((_, i) => order.includes(i));
    if (complete && Array.isArray(opened)) return { order, opened };
  } catch { /* nothing saved, or storage blocked */ }
  return newRound();
};

const VerseCard = ({ number, verse, from, onClose }) => {
  const calm = useReducedMotion();
  const card = useRef(null);
  const box = useRef(null);

  // The largest text that fits the card
  useLayoutEffect(() => {
    const fit = () => {
      const el = box.current;
      if (!el) return;
      for (let s = 1.3; s > 0.4; s -= 0.03) {
        el.style.setProperty('--s', s.toFixed(2));
        if (el.scrollHeight <= el.clientHeight && el.scrollWidth <= el.clientWidth) break;
      }
    };
    fit();
    document.fonts.ready.then(fit);
    window.addEventListener('resize', fit);
    return () => window.removeEventListener('resize', fit);
  }, []);

  useEffect(() => { card.current?.focus({ preventScroll: true }); }, []);

  const start = from && !calm
    ? {
      x: from.left + from.width / 2 - window.innerWidth / 2,
      y: from.top + from.height / 2 - window.innerHeight / 2,
      scale: from.height / (window.innerHeight * CARD_HEIGHT),
    }
    : { opacity: 0 };

  return (
    <motion.div className="promise-overlay" onClick={onClose} initial={{ backgroundColor: 'rgba(3, 8, 23, 0)' }} animate={{ backgroundColor: 'rgba(3, 8, 23, 0.9)' }} exit={{ opacity: 0, transition: { duration: 0.25 } }} transition={{ duration: 0.5 }}>
      <motion.div
        ref={card}
        className="promise-card"
        role="dialog"
        aria-modal="true"
        aria-label={`Number ${number}: ${verse.ref.en}`}
        tabIndex={-1}
        initial={start}
        animate={{ x: 0, y: 0, scale: 1, opacity: 1 }}
        transition={{ duration: 0.7, ease: EASE }}
      >
        <motion.div className="promise-turn" initial={{ rotateY: calm ? 180 : 0 }} animate={{ rotateY: 180 }} transition={{ duration: 0.9, delay: 0.55, ease: [0.45, 0, 0.2, 1] }}>
          <div className="promise-front" aria-hidden="true">
            <img src="/images/logo/lhag-logo-intro.webp" alt="" />
            <span>{number}</span>
          </div>
          <div className="promise-back">
            <img className="promise-photo" src={photoUrl(verse)} alt="" />
            <span className="promise-number" aria-hidden="true">{number}</span>
            <div className="promise-words" ref={box}>
              <div className="promise-verse" lang="ml"><p>{verse.ml}</p><cite>{verse.ref.ml}</cite></div>
              <div className="promise-verse" lang="en"><p>{verse.en}</p><cite>{verse.ref.en}</cite></div>
            </div>
          </div>
        </motion.div>
      </motion.div>
    </motion.div>
  );
};

export default function PromisePage() {
  const [round, setRound] = useState(savedRound);
  const [open, setOpen] = useState(null); // { number, from }
  const [typed, setTyped] = useState('');
  const [asking, setAsking] = useState(false);
  const openedAt = useRef(0);
  const tiles = useRef([]);

  const total = VERSES.length;
  const left = total - round.opened.length;

  useEffect(() => {
    applyPageMeta({ path: '/promise', title: 'Promise Verses | Living Hope AG Oman', description: 'Choose a number and receive a promise from the Bible.' });
  }, []);
  useEffect(() => {
    try { localStorage.setItem(KEY, JSON.stringify(round)); } catch { /* storage blocked */ }
  }, [round]);

  // Fetch everything at the start, so cards still open if the connection drops during the service.
  useEffect(() => {
    const photos = VERSES.map((verse) => { const img = new Image(); img.src = photoUrl(verse); return img; });
    ['400 1em Literata', '700 1em Manjari', '400 1em Manjari'].forEach((font) => document.fonts.load(font, font.includes('Manjari') ? 'അ1' : 'a').catch(() => {}));
    return () => photos.splice(0);
  }, []);

  const show = useCallback((number) => {
    openedAt.current = Date.now();
    setTyped('');
    setAsking(false);
    setOpen({ number, from: tiles.current[number - 1]?.getBoundingClientRect() });
    setRound((r) => (r.opened.includes(number) ? r : { ...r, opened: [...r.opened, number] }));
  }, []);
  const close = useCallback(() => setOpen(null), []);
  const closeOnceTurned = useCallback(() => { if (Date.now() - openedAt.current > FLIP_MS) setOpen(null); }, []);

  const isOpen = !!open;
  useBackToClose(isOpen, close);
  useEffect(() => { lockScroll(isOpen); return () => lockScroll(false); }, [isOpen]);

  // Keyboard: type a number and press Enter. Enter, Space or Escape closes the card.
  useEffect(() => {
    const onKey = (e) => {
      if (e.ctrlKey || e.metaKey || e.altKey || e.repeat) return;
      if (/^\d$/.test(e.key)) {
        setTyped((t) => {
          const next = Number(t + e.key);
          return next >= 1 && next <= total ? String(next) : e.key.replace('0', '');
        });
      } else if (e.key === 'Backspace') setTyped((t) => t.slice(0, -1));
      else if (e.key === 'Enter' && typed) { e.preventDefault(); show(Number(typed)); }
      else if (e.key === 'Escape') { setTyped(''); setAsking(false); if (!typed) close(); }
      else if (isOpen && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); closeOnceTurned(); }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [typed, isOpen, show, close, closeOnceTurned, total]);

  const startAgain = () => { setRound(newRound()); setAsking(false); };
  const toggleFullscreen = () => {
    if (document.fullscreenElement) document.exitFullscreen();
    else document.documentElement.requestFullscreen().catch(() => {});
  };

  return (
    <div className="promise">
      <header className="promise-top">
        <Link to="/" className="promise-logo" aria-label="Living Hope AG home"><img src="/images/logo/lhag-logo-nav@2x.png" alt="" /></Link>
        <div className="promise-heading">
          <h1>Promise Verses</h1>
          <p>{left ? 'Choose a number' : 'Every card has been opened'}</p>
        </div>
        <div className="promise-tools">
          {asking ? (
            <>
              <span>Close all cards and shuffle?</span>
              <button type="button" className="is-yes" onClick={startAgain}>Yes, start again</button>
              <button type="button" onClick={() => setAsking(false)}>No</button>
            </>
          ) : (
            <>
              <span>{left} left</span>
              <button type="button" onClick={() => setAsking(true)} disabled={left === total}><RotateCcw size={17} aria-hidden="true" />Start again</button>
              {document.fullscreenEnabled && <button type="button" onClick={toggleFullscreen} aria-label="Full screen" title="Full screen"><Maximize size={17} /></button>}
            </>
          )}
        </div>
      </header>

      <ol className="promise-grid">
        {VERSES.map((_, i) => {
          const number = i + 1;
          const used = round.opened.includes(number);
          return (
            <li key={number}>
              <button
                type="button"
                ref={(el) => { tiles.current[i] = el; }}
                className={`promise-tile ${used ? 'is-used' : ''} ${typed === String(number) ? 'is-typed' : ''}`}
                aria-label={used ? `Number ${number}, already opened` : `Number ${number}`}
                onClick={() => show(number)}
              >
                {number}
              </button>
            </li>
          );
        })}
      </ol>

      {typed && <p className="promise-typed" role="status"><strong>{typed}</strong>Press Enter to open</p>}

      <AnimatePresence>
        {open && <VerseCard key={open.number} number={open.number} from={open.from} verse={VERSES[round.order[open.number - 1]]} onClose={closeOnceTurned} />}
      </AnimatePresence>
    </div>
  );
}
