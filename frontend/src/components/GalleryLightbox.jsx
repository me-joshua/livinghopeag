import React, { useCallback, useEffect, useRef, useState } from 'react';
import { X, ChevronLeft, ChevronRight } from 'lucide-react';
import { lockScroll } from '../site/ui/chrome';

const PRELOAD_AHEAD = 2; // preload this many photos either side of the one on screen

const fullUrl = (file) => file.url || file.fallbackUrl || `https://drive.google.com/uc?export=view&id=${file.id}`;

const noSave = {
  userSelect: 'none',
  WebkitUserSelect: 'none',
  pointerEvents: 'none',
};

const GalleryLightbox = ({ files, initialIndex = 0, onClose }) => {
  const [index, setIndex] = useState(initialIndex);
  const [src, setSrc] = useState('');
  const [loading, setLoading] = useState(true);
  const loaded = useRef(new Set()); // URLs already in the browser cache
  const touchStart = useRef(null);
  const closeRef = useRef(null);
  const stripRef = useRef(null);

  const count = files.length;
  const file = files[index];
  const isVideo = file?.type === 'video';

  const go = useCallback((step) => setIndex((i) => (i + step + count) % count), [count]);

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

  // Keyboard: Esc closes, arrows navigate.
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
      else if (e.key === 'ArrowLeft') go(-1);
      else if (e.key === 'ArrowRight') go(1);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [go, onClose]);

  // Freeze the page behind the lightbox (also pauses smooth-scroll).
  useEffect(() => {
    lockScroll(true);
    closeRef.current?.focus();
    return () => lockScroll(false);
  }, []);

  // Keep the active thumbnail in view.
  useEffect(() => {
    stripRef.current?.children[index]?.scrollIntoView({ block: 'nearest', inline: 'center', behavior: 'smooth' });
  }, [index]);

  if (!file) return null;

  const onTouchEnd = (e) => {
    if (touchStart.current === null) return;
    const dx = e.changedTouches[0].clientX - touchStart.current;
    touchStart.current = null;
    if (Math.abs(dx) > 50) go(dx < 0 ? 1 : -1);
  };

  return (
    <div
      className="fixed inset-0 z-[200] bg-black bg-opacity-95 flex flex-col select-none"
      role="dialog"
      aria-modal="true"
      aria-label="Photo viewer"
      data-lenis-prevent
      onContextMenu={(e) => e.preventDefault()}
      onTouchStart={(e) => { touchStart.current = e.touches[0].clientX; }}
      onTouchEnd={onTouchEnd}
    >
      <div className="flex items-center justify-between p-4 bg-black bg-opacity-50 backdrop-blur-sm">
        <span className="text-white text-lg font-semibold">{index + 1} / {count}</span>
        <button
          ref={closeRef}
          onClick={onClose}
          className="p-2 hover:bg-white hover:bg-opacity-10 rounded-lg transition-colors"
          title="Close (Esc)"
          aria-label="Close"
        >
          <X className="h-6 w-6 text-white" />
        </button>
      </div>

      <div className="flex-1 flex items-center justify-center p-4 relative min-h-0">
        {count > 1 && (
          <button
            onClick={() => go(-1)}
            className="absolute z-20 p-2 md:p-3 bg-black bg-opacity-50 hover:bg-opacity-70 rounded-full transition-all transform hover:scale-110 left-1/2 -translate-x-[120%] bottom-2 md:left-4 md:bottom-auto md:top-1/2 md:translate-x-0 md:-translate-y-1/2"
            title="Previous (←)"
            aria-label="Previous photo"
          >
            <ChevronLeft className="h-6 w-6 md:h-8 md:w-8 text-white" />
          </button>
        )}

        <div className="max-w-7xl max-h-full w-full h-full flex items-center justify-center">
          {loading && !isVideo && (
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
              <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-white" />
            </div>
          )}

          {isVideo ? (
            <iframe
              src={file.previewUrl}
              className="w-full h-full max-h-[70vh] rounded-lg"
              frameBorder="0"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
              title={`Video ${index + 1}`}
            />
          ) : (
            <img
              key={`${file.id}-${src}`}
              src={src}
              alt={file.caption || file.name || `Photo ${index + 1}`}
              className={`max-w-full max-h-[70vh] object-contain rounded-lg transition-opacity duration-300 ${loading ? 'opacity-0' : 'opacity-100'}`}
              onLoad={() => { loaded.current.add(src); setLoading(false); }}
              onError={() => {
                if (file.fallbackUrl && src !== file.fallbackUrl) setSrc(file.fallbackUrl);
                else setLoading(false);
              }}
              onDragStart={(e) => e.preventDefault()}
              style={noSave}
            />
          )}
        </div>

        {count > 1 && (
          <button
            onClick={() => go(1)}
            className="absolute z-20 p-2 md:p-3 bg-black bg-opacity-50 hover:bg-opacity-70 rounded-full transition-all transform hover:scale-110 right-1/2 translate-x-[120%] bottom-2 md:right-4 md:bottom-auto md:top-1/2 md:translate-x-0 md:-translate-y-1/2"
            title="Next (→)"
            aria-label="Next photo"
          >
            <ChevronRight className="h-6 w-6 md:h-8 md:w-8 text-white" />
          </button>
        )}
      </div>

      {count > 1 && (
        <div className="bg-black bg-opacity-50 backdrop-blur-sm p-4 overflow-x-auto">
          <div ref={stripRef} className="flex space-x-2 min-w-max mx-auto justify-center">
            {files.map((f, i) => (
              <button
                key={f.id}
                onClick={() => setIndex(i)}
                aria-label={`Show photo ${i + 1}`}
                aria-current={i === index}
                className={`relative flex-shrink-0 w-20 h-20 rounded-lg overflow-hidden transition-all ${
                  i === index ? 'ring-4 ring-blue-500 scale-110' : 'opacity-60 hover:opacity-100 hover:scale-105'
                }`}
              >
                <img
                  src={f.thumbnail || fullUrl(f)}
                  alt=""
                  loading="lazy"
                  decoding="async"
                  className="w-full h-full object-cover"
                  onDragStart={(e) => e.preventDefault()}
                  style={noSave}
                />
                {f.type === 'video' && (
                  <span className="absolute inset-0 flex items-center justify-center bg-black bg-opacity-30">
                    <svg className="h-8 w-8 text-white" fill="currentColor" viewBox="0 0 20 20" aria-hidden="true">
                      <path d="M6.3 2.841A1.5 1.5 0 004 4.11V15.89a1.5 1.5 0 002.3 1.269l9.344-5.89a1.5 1.5 0 000-2.538L6.3 2.84z" />
                    </svg>
                  </span>
                )}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default GalleryLightbox;
