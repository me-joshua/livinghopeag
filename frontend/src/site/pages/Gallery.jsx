import React, { useEffect, useRef, useState } from 'react';
import { motion, useAnimationFrame, useMotionValue, useReducedMotion } from 'framer-motion';
import { ImageIcon, Move3d } from 'lucide-react';
import GalleryLightbox from '../../components/GalleryLightbox';
import { PageHero, Loading, Empty, Reveal } from '../ui/motion';

const PAGE_SIZE = 30;

/** Draggable 3D carousel ring. Spins slowly on its own, and visitors can grab it to spin it. */
const Ring = ({ items, onOpen }) => {
  const reduce = useReducedMotion();
  const rot = useMotionValue(0);
  const drag = useRef({ active: false, x: 0, v: 0, moved: 0 });
  const [radius, setRadius] = useState(520);
  const n = items.length;

  useEffect(() => {
    const calc = () => {
      const w = window.innerWidth;
      const card = w < 640 ? 150 : 230;
      setRadius(Math.max(card * 1.1, (card * n) / (2 * Math.PI) * 1.15));
    };
    calc();
    window.addEventListener('resize', calc);
    return () => window.removeEventListener('resize', calc);
  }, [n]);

  useAnimationFrame((_, delta) => {
    const d = drag.current;
    if (d.active) return;
    d.v *= 0.95;
    const auto = reduce ? 0 : 0.006;
    rot.set(rot.get() + (auto * delta) + d.v);
  });

  const down = (e) => { drag.current = { active: true, x: e.clientX, v: 0, moved: 0 }; };
  const move = (e) => {
    const d = drag.current;
    if (!d.active) return;
    const dx = e.clientX - d.x;
    d.x = e.clientX; d.v = dx * 0.25; d.moved += Math.abs(dx);
    rot.set(rot.get() + dx * 0.25);
  };
  const up = () => { drag.current.active = false; };

  return (
    <div className="ring-stage" onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up} onPointerLeave={up}>
      <motion.div className="ring" style={{ rotateY: rot }}>
        {items.map((it, i) => (
          <button
            key={it.id}
            type="button"
            className="ring-card"
            style={{ transform: `rotateY(${(360 / n) * i}deg) translateZ(${radius}px)` }}
            onClick={() => { if (drag.current.moved < 8) onOpen(i); }}
            aria-label={it.caption || `Open photo ${i + 1}`}
          >
            <img src={it.thumbnail || it.url} alt={it.alt || ''} loading="lazy" draggable="false" />
          </button>
        ))}
      </motion.div>
      <div className="ring-floor" aria-hidden="true" />
      <p className="ring-hint"><Move3d size={16} /> Drag to spin</p>
    </div>
  );
};

export default function Gallery({ items, loading, loadingMore = false }) {
  const [open, setOpen] = useState(null);
  const [shown, setShown] = useState(PAGE_SIZE);
  const all = Array.isArray(items) ? items : [];
  const ringItems = all.filter((x) => x.type !== 'video').slice(0, 14);
  const openRing = (i) => setOpen(all.indexOf(ringItems[i]));

  return (
    <>
      <PageHero eyebrow="Gallery" title="Glimpses of" accent="grace." lead="Worship, fellowship and everyday life at Living Hope AG." />

      {loading ? <div className="container"><Loading label="Loading gallery" /></div> : all.length === 0 ? (
        <div className="container"><Empty icon={ImageIcon} title="No photos yet" body="Photos from our gatherings will appear here soon." /></div>
      ) : (
        <>
          {ringItems.length >= 6 && <Reveal><Ring items={ringItems} onOpen={openRing} /></Reveal>}
          <section className="section-tight container">
            <div className="masonry">
              {all.slice(0, shown).map((it, i) => (
                <motion.button
                  key={it.id}
                  type="button"
                  className="masonry-item"
                  onClick={() => setOpen(i)}
                  initial={{ opacity: 0, y: 60, rotateX: 25 }}
                  whileInView={{ opacity: 1, y: 0, rotateX: 0 }}
                  viewport={{ once: true, margin: '0px 0px -5% 0px' }}
                  transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1], delay: (i % 3) * 0.06 }}
                  aria-label={it.caption || `Open photo ${i + 1}`}
                >
                  <img src={it.thumbnail || it.url} alt={it.alt || ''} loading="lazy" decoding="async" />
                  {it.caption && <span className="masonry-cap">{it.caption}</span>}
                </motion.button>
              ))}
            </div>
            {loadingMore && <p className="gallery-note">Loading photos from our events…</p>}
            {shown < all.length && (
              <div className="gallery-more">
                <button type="button" className="btn btn-ghost" onClick={() => setShown((n) => n + PAGE_SIZE)}>
                  <span className="btn-label">Show more photos ({all.length - shown} left)</span>
                </button>
              </div>
            )}
          </section>
        </>
      )}
      {open !== null && open >= 0 && <GalleryLightbox files={all} initialIndex={open} onClose={() => setOpen(null)} />}
    </>
  );
}
