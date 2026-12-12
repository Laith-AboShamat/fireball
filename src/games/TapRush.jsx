import { useEffect, useRef, useState } from 'react';
import Hud from './Hud.jsx';
import { Can } from '../components/ui.jsx';
import { clamp, emberBurst, vibrate, cx } from '../lib/utils.js';

const DUR = 10000;

/** 1. فجّر العلبة — max taps in 10 seconds. */
export default function TapRush({ onDone }) {
  const [taps, setTaps] = useState(0);
  const [left, setLeft] = useState(DUR);
  const [pop, setPop] = useState(0);
  const st = useRef({ taps: 0, last: 0, over: false });
  const doneRef = useRef(onDone);
  doneRef.current = onDone;

  const tap = (e) => {
    e.preventDefault?.();
    const s = st.current;
    if (s.over) return;
    const now = performance.now();
    if (now - s.last < 40) return; // ignore auto-clicker speed (>25/s)
    s.last = now;
    s.taps++;
    setTaps(s.taps);
    setPop((p) => p + 1);
    emberBurst(e.clientX || innerWidth / 2, e.clientY || innerHeight / 2, 5);
    if (s.taps % 25 === 0) vibrate(30);
  };

  useEffect(() => {
    const s = st.current;
    s.over = false;
    const start = performance.now();
    let raf;
    const tick = (now) => {
      const l = Math.max(0, DUR - (now - start));
      setLeft(l);
      if (l <= 0) { s.over = true; doneRef.current(s.taps, { label: `${s.taps} ضغطة` }); return; }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    const key = (e) => { if (e.code === 'Space' || e.key === 'Enter') tap(e); };
    addEventListener('keydown', key);
    return () => { cancelAnimationFrame(raf); removeEventListener('keydown', key); };
  }, []);

  return (
    <div className="flex select-none flex-col items-center gap-3.5">
      <Hud time={(left / 1000).toFixed(1)} score={taps} unit="ضغطة" />
      <div className="relative h-4.5 w-full max-w-[520px] overflow-hidden rounded-full bg-white/5">
        <div className="h-full bg-linear-to-r from-fire3 via-fire2 to-fire1 shadow-[0_0_20px_var(--color-fire2)] transition-[width] duration-100"
          style={{ width: `${clamp((taps / 90) * 100, 0, 100)}%` }} />
        <span className="absolute inset-0 grid place-items-center text-[.72rem] font-extrabold text-white/70">حرارة</span>
      </div>
      <button type="button" key={pop} onPointerDown={tap} aria-label="اضغط على العلبة"
        className={cx('w-[min(130px,34vw)] cursor-pointer touch-manipulation border-0 bg-transparent p-2.5 drop-shadow-[0_0_30px_rgba(255,90,0,.6)] [-webkit-tap-highlight-color:transparent]',
          pop > 0 && 'animate-tap-pop')}>
        <Can />
      </button>
      <p className="m-0 text-sm text-muted">اضغط بسرعة! 👆</p>
    </div>
  );
}
