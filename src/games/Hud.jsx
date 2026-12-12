/** Timer + score boxes shown above a game. */
export default function Hud({ time, score, unit }) {
  const box = 'flex items-baseline gap-1.5 rounded-2xl border border-line bg-black/40 px-4 py-1.5';
  const num = 'min-w-[2.6ch] text-center font-en text-[2rem] tracking-wide text-fire3';
  return (
    <div className="flex w-full max-w-[520px] justify-between">
      <div className={box}><b dir="ltr" className={num}>{time}</b><small className="text-muted">ثانية</small></div>
      <div className={box}><b dir="ltr" className={num}>{score}</b><small className="text-muted">{unit}</small></div>
    </div>
  );
}
