import { useEffect, useRef, useState } from 'react';
import { Button } from '../components/ui.jsx';
import { centerBurst, vibrate, cx } from '../lib/utils.js';

const FADE = [null, 7, 5]; // the number disappears at this second (rounds 2 and 3)

/** 3. إيقاف النار — stop the counter at exactly 10.00, three rounds. */
export default function StopTen({ onDone }) {
  const [round, setRound] = useState(0);
  const [display, setDisplay] = useState('0.00');
  const [hidden, setHidden] = useState(false);
  const [state, setState] = useState('ready'); // ready | running | stopped
  const [msg, setMsg] = useState('جاهز...');
  const [dots, setDots] = useState([null, null, null]); // points per round
  const [total, setTotal] = useState(0);
  const [perfect, setPerfect] = useState(false);
  const r = useRef({ t0: 0, raf: 0, to: 0, running: false, total: 0, shown: [], round: 0 });
  const doneRef = useRef(onDone);
  doneRef.current = onDone;

  function startRound(n) {
    const s = r.current;
    s.round = n;
    setRound(n); setDisplay('0.00'); setHidden(false); setPerfect(false); setState('ready');
    setMsg(FADE[n] ? `الجولة ${n + 1}: الرقم بيختفي عند ${FADE[n]}.00 😈` : `الجولة ${n + 1}: أوقف على 10.00 بالضبط`);
    s.to = setTimeout(() => {
      s.t0 = performance.now(); s.running = true; setState('running');
      const tick = (now) => {
        const v = (now - s.t0) / 1000;
        if (FADE[n] && v >= FADE[n]) setHidden(true);
        setDisplay(v.toFixed(2));
        if (v >= 13) { stop(); return; }
        s.raf = requestAnimationFrame(tick);
      };
      s.raf = requestAnimationFrame(tick);
    }, 1000);
  }

  function stop() {
    const s = r.current;
    if (!s.running) return;
    s.running = false; cancelAnimationFrame(s.raf);
    const v = (performance.now() - s.t0) / 1000, txt = v.toFixed(2);
    const isPerfect = txt === '10.00';
    const pts = isPerfect ? 250 : Math.max(0, Math.round(150 - Math.abs(v - 10) * 300));
    if (isPerfect) { centerBurst(50); vibrate(150); }
    s.total += pts; s.shown.push(txt);
    setDisplay(txt); setHidden(false); setPerfect(isPerfect); setState('stopped');
    setTotal(s.total);
    setDots((d) => d.map((x, i) => (i === s.round ? pts : x)));
    setMsg(isPerfect ? '🔥 مثالي! 10.00 بالضبط' : `${txt} ← +${pts} نقطة`);
    const next = s.round + 1;
    s.to = setTimeout(() => (next < 3 ? startRound(next) : doneRef.current(s.total, { label: `${s.total} نقطة`, detail: s.shown.join(' • ') })), 1500);
  }

  useEffect(() => {
    const s = r.current;
    Object.assign(s, { total: 0, shown: [], running: false });
    startRound(0);
    const key = (e) => { if (e.code === 'Space' || e.key === 'Enter') { e.preventDefault(); stop(); } };
    addEventListener('keydown', key);
    return () => { cancelAnimationFrame(s.raf); clearTimeout(s.to); removeEventListener('keydown', key); };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div className="flex select-none flex-col items-center gap-3.5 py-2.5">
      <div className="flex gap-2.5">
        {dots.map((d, i) => (
          <span key={i} className={cx('grid h-8 min-w-13.5 place-items-center rounded-full px-2 text-sm font-extrabold',
            d === null ? (i === round ? 'bg-fire2/20 text-ink shadow-[inset_0_0_0_1px_var(--color-fire2)]' : 'bg-white/5 text-muted')
              : d > 0 ? 'bg-ok/20 text-ok' : 'bg-bad/15 text-bad')}>
            {d === null ? i + 1 : `+${d}`}
          </span>
        ))}
      </div>
      <div dir="ltr" className={cx('font-en text-[clamp(5rem,20vw,8.5rem)] leading-none tabular-nums transition duration-300',
        perfect ? 'text-ok [text-shadow:0_0_50px_var(--color-ok)]' : state === 'stopped' ? 'text-fire3 [text-shadow:0_0_40px_rgba(255,90,0,.7)]' : 'text-white [text-shadow:0_0_40px_rgba(255,90,0,.7)]',
        hidden && 'stop-hidden')}>
        {display}
      </div>
      <div className="text-muted">الهدف <b className="font-en text-xl text-fire3">10.00</b></div>
      <div className="min-h-[1.8em] font-extrabold">{msg}</div>
      <Button size="xl" disabled={state !== 'running'} onPointerDown={(e) => { e.preventDefault(); stop(); }}>أوقف النار ✋</Button>
      <div>المجموع: <b className="font-en text-2xl text-fire3">{total}</b></div>
    </div>
  );
}
