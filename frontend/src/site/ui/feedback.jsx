import React, { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { AlertTriangle, Check, X } from 'lucide-react';

const ERROR_WORDS = /\b(fail(ed)?|error|could not|unable|invalid)\b/i;

/**
 * Non-blocking replacements for window.alert / window.confirm.
 *
 *   const { notify, askConfirm, feedbackHost } = useFeedback();
 *   notify('Saved!');                         // toast (turns red automatically for "Failed…" / "Error…")
 *   if (!(await askConfirm('Delete it?'))) return;
 *   …render {feedbackHost} once, near the root.
 */
export function useFeedback() {
  const [toasts, setToasts] = useState([]);
  const [dialog, setDialog] = useState(null);
  const nextId = useRef(0);

  const dismiss = useCallback((id) => setToasts((list) => list.filter((t) => t.id !== id)), []);

  const notify = useCallback((message, type) => {
    const id = (nextId.current += 1);
    const kind = type || (ERROR_WORDS.test(message) ? 'error' : 'success');
    setToasts((list) => [...list.slice(-3), { id, message, kind }]);
    setTimeout(() => dismiss(id), kind === 'error' ? 6000 : 3500);
  }, [dismiss]);

  const askConfirm = useCallback((message, confirmLabel = 'Delete') => (
    new Promise((resolve) => setDialog({ message, confirmLabel, resolve }))
  ), []);

  const answer = (value) => {
    dialog?.resolve(value);
    setDialog(null);
  };

  useEffect(() => {
    if (!dialog) return undefined;
    const onKey = (e) => { if (e.key === 'Escape') { dialog.resolve(false); setDialog(null); } };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [dialog]);

  const feedbackHost = (
    <>
      <div className="toast-stack" role="status" aria-live="polite">
        <AnimatePresence>
          {toasts.map((t) => (
            <motion.div
              key={t.id}
              className={`toast is-${t.kind}`}
              initial={{ opacity: 0, y: 16, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, x: 40 }}
              transition={{ duration: 0.25 }}
            >
              {t.kind === 'error' ? <AlertTriangle size={18} /> : <Check size={18} />}
              <span>{t.message}</span>
              <button type="button" onClick={() => dismiss(t.id)} aria-label="Dismiss"><X size={14} /></button>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      <AnimatePresence>
        {dialog && (
          <motion.div className="confirm-backdrop" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => answer(false)}>
            <motion.div
              className="confirm-box glass"
              role="alertdialog"
              aria-modal="true"
              aria-label={dialog.message}
              initial={{ opacity: 0, scale: 0.94, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96 }}
              onClick={(e) => e.stopPropagation()}
            >
              <AlertTriangle className="confirm-icon" />
              <p>{dialog.message}</p>
              <div className="confirm-actions">
                <button type="button" className="btn btn-ghost" onClick={() => answer(false)} autoFocus><span className="btn-label">Cancel</span></button>
                <button type="button" className="btn btn-solid" onClick={() => answer(true)}><span className="btn-label">{dialog.confirmLabel}</span></button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );

  return { notify, askConfirm, feedbackHost };
}
