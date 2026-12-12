import { useEffect, useState } from 'react';
import { cx } from '../lib/utils.js';

/** Presentational modal. `onClose` is called by the X button and backdrop click. */
export default function Modal({ onClose, wide, locked, children }) {
  const [shown, setShown] = useState(false);
  useEffect(() => {
    const r = requestAnimationFrame(() => setShown(true));
    const esc = (e) => e.key === 'Escape' && !locked && onClose();
    addEventListener('keydown', esc);
    return () => { cancelAnimationFrame(r); removeEventListener('keydown', esc); };
  }, [locked, onClose]);

  return (
    <div
      className={cx('fixed inset-0 z-100 grid place-items-center overflow-y-auto bg-black/70 p-4 backdrop-blur-sm transition-opacity duration-200', shown ? 'opacity-100' : 'opacity-0')}
      onClick={(e) => e.target === e.currentTarget && !locked && onClose()}
    >
      <div role="dialog" aria-modal="true"
        className={cx('relative max-h-[calc(100vh-32px)] w-full overflow-y-auto rounded-3xl border border-fire2/40 bg-linear-to-b from-[#24120c] to-[#120907] px-6 py-7 shadow-[0_30px_80px_-20px_rgba(255,60,0,.5)] transition-transform duration-250',
          wide ? 'max-w-[560px]' : 'max-w-[440px]', shown ? 'translate-y-0 scale-100' : 'translate-y-5 scale-[.97]')}>
        {!locked && (
          <button type="button" onClick={onClose} aria-label="إغلاق"
            className="absolute top-3 left-3 size-8.5 cursor-pointer rounded-full border-0 bg-white/10 text-ink">✕</button>
        )}
        {children}
      </div>
    </div>
  );
}
