import React, { useEffect, useRef, useState } from 'react';
import { ImageIcon } from 'lucide-react';
import GalleryLightbox from '../../components/GalleryLightbox';
import { useColumns } from '../lib/useColumns';
import { PageHero, Loading, Empty, Reveal } from '../ui/motion';

const PAGE_SIZE = 30;

/** Draggable 3D carousel ring. Spins slowly on its own, and visitors can grab it to spin it. */
const Ring = ({ items, onOpen }) => {
  const stage = useRef(null);
  const ring = useRef(null);
  const drag = useRef({ active: false, x: 0, v: 0, moved: 0, angle: 0 });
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

  // Turns only while it is on screen.
  useEffect(() => {
    const auto = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 0.006;
    let raf = 0;
    let last = 0;
    const turn = (now) => {
      if (!ring.current) return; // the page was just left
      raf = requestAnimationFrame(turn);
      const d = drag.current;
      const ms = Math.min(now - last, 50);
      last = now;
      if (!d.active) {
        d.angle += auto * ms + d.v;
        d.v *= 0.95 ** (ms / 16.7);
      }
      ring.current.style.transform = `rotateY(${d.angle.toFixed(3)}deg)`;
    };
    const io = new IntersectionObserver(([e]) => {
      cancelAnimationFrame(raf);
      if (e.isIntersecting) { last = document.timeline.currentTime; raf = requestAnimationFrame(turn); }
    });
    io.observe(stage.current);
    return () => { io.disconnect(); cancelAnimationFrame(raf); };
  }, []);

  const down = (e) => { Object.assign(drag.current, { active: true, x: e.clientX, v: 0, moved: 0 }); };
  const move = (e) => {
    const d = drag.current;
    if (!d.active) return;
    const dx = e.clientX - d.x;
    d.x = e.clientX; d.v = dx * 0.25; d.moved += Math.abs(dx); d.angle += dx * 0.25;
  };
  const up = () => { drag.current.active = false; };

  return (
    <div ref={stage} className="ring-stage" onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up} onPointerLeave={up}>
      <div ref={ring} className="carousel-ring">
        {items.map((it, i) => (
          <button
            key={it.id}
            type="button"
            className="ring-card"
            style={{ transform: `rotateY(${(360 / n) * i}deg) translateZ(${radius}px)` }}
            onClick={() => { if (drag.current.moved < 8) onOpen(i); }}
            aria-label={it.caption || `Open photo ${i + 1}`}
          >
            <img src={it.thumbnail || it.url} alt={it.alt || ''} decoding="async" draggable="false" />
          </button>
        ))}
      </div>
      <div className="ring-floor" aria-hidden="true" />
    </div>
  );
};

/** One photo. It holds a space until it has loaded, so the page does not jump. */
const Photo = ({ item, index, onOpen }) => (
  <button type="button" className="masonry-item" onClick={() => onOpen(index)} aria-label={item.caption || `Open photo ${index + 1}`}>
    <img src={item.thumbnail || item.url} alt={item.alt || ''} loading="lazy" decoding="async" onLoad={(e) => { e.currentTarget.dataset.loaded = ''; }} onError={(e) => { e.currentTarget.dataset.loaded = ''; }} />
    {item.caption && <span className="masonry-cap">{item.caption}</span>}
  </button>
);

export default function Gallery({ items, loading, loadingMore = false }) {
  const [open, setOpen] = useState(null);
  const [shown, setShown] = useState(PAGE_SIZE);
  const cols = useColumns();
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
            <div className="masonry" style={{ '--cols': cols }}>
              {Array.from({ length: cols }, (_, c) => (
                <div className="masonry-col" key={c}>
                  {all.slice(0, shown).map((it, i) => (i % cols === c ? <Photo key={it.id} item={it} index={i} onOpen={setOpen} /> : null))}
                </div>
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
