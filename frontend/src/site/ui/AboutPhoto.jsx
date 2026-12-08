import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';

/*
 * About page photo card.
 *  - Loads one photo at a time (current + the next one only), never the whole pool.
 *  - Only switches once the next photo is fully downloaded and decoded: no blank frames.
 *  - Tries a backup URL, then skips photos that fail for good.
 *  - The card takes each photo's real shape, so nothing is cropped.
 */
const INTERVAL = 6500;
const MAX_VH = 0.72; // tallest the card may get, as a share of the viewport height
const cache = new Map(); // key -> Promise<{ url, ratio } | null>, shared across visits

const loadOne = (url) => new Promise((resolve) => {
  if (!url) { resolve(null); return; }
  const img = new Image();
  img.decoding = 'async';
  img.onload = () => {
    const ratio = img.naturalWidth && img.naturalHeight ? img.naturalWidth / img.naturalHeight : 0;
    // Drive returns a tiny placeholder for missing files; treat those as failures.
    if (!ratio || img.naturalWidth < 40) { resolve(null); return; }
    (img.decode ? img.decode().catch(() => {}) : Promise.resolve()).then(() => resolve({ url, ratio }));
  };
  img.onerror = () => resolve(null);
  img.src = url;
});

const loadPhoto = (p) => {
  if (!cache.has(p.key)) {
    cache.set(p.key, loadOne(p.src).then((r) => r || (p.fallback ? loadOne(p.fallback) : null)));
  }
  return cache.get(p.key);
};

export default function AboutPhoto({ photos }) {
  const wrap = useRef(null);
  const [box, setBox] = useState({ w: 0, vh: typeof window !== 'undefined' ? window.innerHeight : 800 });
  const [shown, setShown] = useState(null); // { key, url, ratio }
  const [busy, setBusy] = useState(false);
  const failed = useRef(new Set());
  const photosRef = useRef(photos);
  photosRef.current = photos;
  const shownRef = useRef(null);
  shownRef.current = shown;
  const token = useRef(0);

  // Find and load the next working photo after `fromKey` (or the first one).
  const advance = useCallback(async (fromKey) => {
    const my = ++token.current;
    const list = photosRef.current;
    if (!list.length) return;
    const start = fromKey ? list.findIndex((p) => p.key === fromKey) + 1 : 0;
    setBusy(true);
    for (let step = 0; step < list.length; step += 1) {
      const p = list[(start + step) % list.length];
      if (failed.current.has(p.key) || (fromKey && p.key === fromKey && list.length > 1)) continue;
      // eslint-disable-next-line no-await-in-loop
      const r = await loadPhoto(p);
      if (my !== token.current) return; // superseded by a newer request
      if (r) {
        setShown({ key: p.key, url: r.url, ratio: r.ratio });
        setBusy(false);
        // Warm up the one after this, so the next switch is instant.
        const nxt = list.slice((start + step + 1) % list.length).concat(list).find((q) => !failed.current.has(q.key) && q.key !== p.key);
        if (nxt) loadPhoto(nxt).then((x) => { if (!x) failed.current.add(nxt.key); });
        return;
      }
      failed.current.add(p.key);
    }
    setBusy(false);
  }, []);

  // First photo, and recover if the list arrives late or the shown photo disappears.
  useEffect(() => {
    if (!photos.length) return;
    const cur = shownRef.current;
    if (!cur || !photos.some((p) => p.key === cur.key)) advance(null);
  }, [photos, advance]);

  // Auto-advance, paused while the tab is hidden or a load is in flight.
  useEffect(() => {
    if (!shown || photos.length < 2) return undefined;
    const t = setTimeout(() => {
      if (document.visibilityState === 'visible') advance(shown.key);
    }, INTERVAL);
    return () => clearTimeout(t);
  }, [shown, photos.length, advance]);

  useLayoutEffect(() => {
    const el = wrap.current;
    if (!el) return undefined;
    const measure = () => setBox({ w: el.clientWidth, vh: window.innerHeight });
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    window.addEventListener('resize', measure);
    return () => { ro.disconnect(); window.removeEventListener('resize', measure); };
  }, []);

  const ratio = shown?.ratio || 4 / 5;
  const maxH = Math.max(320, box.vh * MAX_VH);
  const width = box.w ? Math.min(box.w, maxH * ratio) : 0;
  const height = width ? width / ratio : 0;
  const usable = photos.filter((p) => !failed.current.has(p.key));
  const pos = shown ? Math.max(0, usable.findIndex((p) => p.key === shown.key)) + 1 : 0;

  return (
    <div ref={wrap} className="about-photo-frame">
      <button
        type="button"
        className={`about-photo ${busy ? 'is-busy' : ''}`}
        onClick={() => shown && photos.length > 1 && advance(shown.key)}
        aria-label="Show another photo"
        style={width ? { width, height } : { width: '100%', aspectRatio: '4 / 5' }}
      >
        <AnimatePresence initial={false}>
          {shown && (
            <motion.img
              key={shown.key}
              src={shown.url}
              alt="Life at Living Hope AG"
              draggable="false"
              initial={{ opacity: 0, scale: 1.04 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
            />
          )}
        </AnimatePresence>
        {!shown && <span className="about-photo-ph" aria-hidden="true" />}
        {usable.length > 1 && shown && (
          <span className="about-photo-count">
            {pos} / {usable.length} <ArrowRight size={13} />
          </span>
        )}
      </button>
    </div>
  );
}
