import { useEffect, useRef } from 'react';

let pendingBack = null;

/**
 * Lets the phone's Back button/gesture close an overlay instead of leaving the page.
 * Adds one history entry while `open`, and removes it again when the overlay is closed another way.
 * Links inside the overlay should use `replace` so they take over that entry.
 */
export const useBackToClose = (open, onClose) => {
  const close = useRef(onClose);
  useEffect(() => { close.current = onClose; });

  useEffect(() => {
    if (!open) return undefined;
    if (pendingBack) { clearTimeout(pendingBack); pendingBack = null; } // re-opened at once: reuse the entry
    else window.history.pushState({ ...window.history.state, overlay: true }, '');

    const onPop = () => { if (!window.history.state?.overlay) close.current(); };
    window.addEventListener('popstate', onPop);
    return () => {
      window.removeEventListener('popstate', onPop);
      if (!window.history.state?.overlay) return;
      pendingBack = setTimeout(() => {
        pendingBack = null;
        if (window.history.state?.overlay) window.history.back();
      }, 0);
    };
  }, [open]);
};
