import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Check, X } from 'lucide-react';
import { lockScroll } from '../ui/chrome';
import { BOOKS, NT_START } from './books';
import { VERSIONS, bookName } from './versions';

/** A native modal: the browser looks after focus, Escape and Android's Back button. */
const Sheet = ({ open, onClose, label, className, children }) => {
  const ref = useRef(null);
  useEffect(() => {
    if (!open) return undefined;
    const dialog = ref.current;
    dialog.showModal();
    dialog.querySelector('[data-current]')?.scrollIntoView({ block: 'center' });
    lockScroll(true);
    return () => { dialog.close(); lockScroll(false); };
  }, [open]);
  return (
    <dialog
      ref={ref}
      className={`bible-sheet ${className}`}
      aria-label={label}
      data-lenis-prevent
      onClose={() => { if (!ref.current.open) onClose(); }}
      onClick={(e) => { if (e.target === ref.current) onClose(); }}
    >
      {open && children}
    </dialog>
  );
};

const Close = ({ onClose }) => <button type="button" className="bible-close" onClick={onClose} aria-label="Close"><X size={20} /></button>;

const Places = ({ onClose, version, book, chapter, pathTo }) => {
  const [picked, setPicked] = useState(book);
  const [isNew, setIsNew] = useState(BOOKS.indexOf(book) >= NT_START);
  const [step, setStep] = useState('books'); // phones show one step at a time: the books, then the chapters
  const books = isNew ? BOOKS.slice(NT_START) : BOOKS.slice(0, NT_START);
  return (
    <div className="bible-places" data-step={step}>
      <div className="bible-books">
        <div className="bible-sheet-top">
          <div className="bible-tabs">
            {version.testaments.map((name, i) => (
              <button key={name} type="button" lang={version.lang} aria-pressed={isNew === Boolean(i)} onClick={() => setIsNew(Boolean(i))}>{name}</button>
            ))}
          </div>
          <Close onClose={onClose} />
        </div>
        <div className="bible-book-list" lang={version.lang}>
          {books.map((b) => (
            <button key={b.code} data-current={b === book || undefined} type="button" aria-pressed={b === picked} onClick={() => { setPicked(b); setStep('chapters'); }}>{bookName(version, b)}</button>
          ))}
        </div>
      </div>
      <div className="bible-chapters">
        <div className="bible-sheet-top">
          <button type="button" className="bible-all" onClick={() => setStep('books')}><ArrowLeft size={18} /> All books</button>
          <h2 lang={version.lang}>{bookName(version, picked)}</h2>
          <Close onClose={onClose} />
        </div>
        <div className="bible-chapter-grid">
          {Array.from({ length: picked.chapters }, (_, i) => i + 1).map((n) => (
            <Link key={n} to={pathTo({ book: picked, chapter: n })} onClick={onClose} aria-current={picked === book && n === chapter ? 'page' : undefined}>{n}</Link>
          ))}
        </div>
      </div>
    </div>
  );
};

export const PlaceSheet = ({ open, onClose, ...rest }) => (
  <Sheet open={open} onClose={onClose} label="Choose a book and chapter" className="is-places"><Places onClose={onClose} {...rest} /></Sheet>
);

export const VersionSheet = ({ open, onClose, version, onPick }) => (
  <Sheet open={open} onClose={onClose} label="Choose a version" className="is-versions">
    <div className="bible-sheet-top"><h2>Version</h2><Close onClose={onClose} /></div>
    <div className="bible-version-list">
      {VERSIONS.map((v) => (
        <button key={v.id} type="button" aria-pressed={v === version} onClick={() => { onPick(v.id); onClose(); }}>
          <strong lang={v.lang}>{v.label}</strong>
          <span><span lang={v.lang}>{v.name}</span>{v.language && ` · ${v.language}`}</span>
          {v === version && <Check size={20} aria-hidden="true" />}
        </button>
      ))}
    </div>
  </Sheet>
);
