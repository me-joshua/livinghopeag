import React, { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { X, ChevronLeft, ChevronRight, Play } from 'lucide-react';
import { lockScroll } from '../site/ui/chrome';
import { useBackToClose } from '../site/lib/useBackToClose';

const PRELOAD_AHEAD = 2; // preload this many photos either side of the one on screen
const SWIPE = 45; // px a finger must travel to change photo
const SWIPE_CLOSE = 90; // px downwards to close

const fullUrl = (file) => file.url || file.fallbackUrl || `https://drive.google.com/uc?export=view&id=${file.id}`;

const GalleryLightbox = ({ files, initialIndex = 0, onClose }) => {
  const [index, setIndex] = useState(initialIndex);
  const [src, setSrc] = useState('');
  const [loading, setLoading] = useState(true);
  const loaded = useRef(new Set()); // URLs already in the browser cache
  const touch = useRef(null);
  const closeRef = useRef(null);
  const stripRef = useRef(null);
  const stripReady = useRef(false);

  const count = files.length;
  const file = files[index];
  const isVideo = file?.type === 'video';

  const go = useCallback((step) => setIndex((i) => (i + step + count) % count), [count]);

  useBackToClose(true, onClose); // phone Back button closes the viewer, not the page

  // Show the current photo; if it fails, fall back once to the alternative URL.
  useEffect(() => {
    if (!file || isVideo) { setLoading(false); return; }
    const url = fullUrl(file);
    setSrc(url);
    setLoading(!loaded.current.has(url));
  }, [file, isVideo]);

  // Warm the cache for neighbouring photos only (not the whole album).
  useEffect(() => {
    for (let step = -PRELOAD_AHEAD; step <= PRELOAD_AHEAD; step += 1) {
      const neighbour = files[(index + step + count) % count];
      if (!neighbour || neighbour.type === 'video') continue;
      const url = fullUrl(neighbour);
      if (loaded.current.has(url)) continue;
      const img = new window.Image();
      img.onload = () => loaded.current.add(url);
      img.src = url;
    }
  }, [index, files, count]);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
      else if (e.key === 'ArrowLeft') go(-1);
      else if (e.key === 'ArrowRight') go(1);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [go, onClose]);

  // Freeze the page behind; move focus in on open, and back to the photo that was tapped on close.
  useEffect(() => {
    const opener = document.activeElement;
    lockScroll(true);
    closeRef.current?.focus({ preventScroll: true });
    return () => {
      lockScroll(false);
      opener?.focus?.({ preventScroll: true });
    };
  }, []);

  // Keep the active thumbnail centred (jump there on open, glide afterwards).
  useEffect(() => {
    const strip = stripRef.current;
    const thumb = strip?.firstElementChild?.children[index];
    if (!thumb) return;
    const left = thumb.offsetLeft - (strip.clientWidth - thumb.offsetWidth) / 2;
    strip.scrollTo({ left, behavior: stripReady.current ? 'smooth' : 'auto' });
    stripReady.current = true;
  }, [index]);

  if (!file) return null;

  // One-finger swipes only: sideways changes photo, down closes. Pinching or panning a zoomed photo does neither.
  const onTouchStart = (e) => {
    const zoomed = (window.visualViewport?.scale || 1) > 1.05;
    touch.current = e.touches.length === 1 && !zoomed
      ? { x: e.touches[0].clientX, y: e.touches[0].clientY }
      : null;
  };
  const onTouchEnd = (e) => {
    const start = touch.current;
    touch.current = null;
    if (!start) return;
    const dx = e.changedTouches[0].clientX - start.x;
    const dy = e.changedTouches[0].clientY - start.y;
    if (Math.abs(dx) > SWIPE && Math.abs(dx) > Math.abs(dy) * 1.2) {
      if (count > 1) go(dx < 0 ? 1 : -1);
    } else if (dy > SWIPE_CLOSE && dy > Math.abs(dx) * 1.5) {
      e.preventDefault(); // don't let the same touch press whatever is behind the viewer
      onClose();
    }
  };

  // Rendered into <body>: inside the page, its transition filter would pin "fixed" to the whole page
  // rather than the screen, and the site header would sit on top of the controls.
  return createPortal(
    <div
      className="viewer"
      role="dialog"
      aria-modal="true"
      aria-label="Photo viewer"
      data-lenis-prevent
      onContextMenu={(e) => e.preventDefault()}
    >
      <div className="viewer-bar">
        <span className="viewer-count" aria-live="polite">{index + 1} / {count}</span>
        <button ref={closeRef} type="button" onClick={onClose} className="viewer-btn" title="Close (Esc)" aria-label="Close">
          <X />
        </button>
      </div>

      <div
        className={`viewer-stage ${count > 1 ? 'has-nav' : ''}`}
        onTouchStart={onTouchStart}
        onTouchEnd={onTouchEnd}
        onTouchCancel={() => { touch.current = null; }}
      >
        <div className="viewer-media">
          {loading && !isVideo && <span className="orbit-loader viewer-spinner" aria-hidden="true"><span /><span /><span /></span>}

          {isVideo && file.previewUrl && (
            <iframe
              key={file.id}
              src={file.previewUrl}
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
              title={`Video ${index + 1}`}
            />
          )}
          {isVideo && !file.previewUrl && <video key={file.id} src={file.fallbackUrl || file.url} controls playsInline />}
          {!isVideo && src && (
            <img
              key={`${file.id}-${src}`}
              src={src}
              alt={file.caption || file.name || `Photo ${index + 1}`}
              className={loading ? 'is-loading' : ''}
              onLoad={() => { loaded.current.add(src); setLoading(false); }}
              onError={() => {
                if (file.fallbackUrl && src !== file.fallbackUrl) setSrc(file.fallbackUrl);
                else setLoading(false);
              }}
              draggable="false"
            />
          )}
        </div>

        {count > 1 && (
          <>
            <button type="button" onClick={() => go(-1)} className="viewer-btn viewer-prev" title="Previous (←)" aria-label="Previous photo"><ChevronLeft /></button>
            <button type="button" onClick={() => go(1)} className="viewer-btn viewer-next" title="Next (→)" aria-label="Next photo"><ChevronRight /></button>
          </>
        )}
      </div>

      {count > 1 && (
        <div className="viewer-strip" ref={stripRef}>
          <div className="viewer-thumbs">
            {files.map((f, i) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setIndex(i)}
                aria-label={`Show photo ${i + 1}`}
                aria-current={i === index}
                className="viewer-thumb"
              >
                <img src={f.thumbnail || fullUrl(f)} alt="" loading="lazy" decoding="async" draggable="false" />
                {f.type === 'video' && <span className="viewer-thumb-play"><Play size={22} fill="currentColor" /></span>}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>,
    document.body,
  );
};

export default GalleryLightbox;
