import { Button } from '../components/ui.jsx';
import { CFG, scansLeft, canSpin } from '../lib/store.js';

export function NoAttempts() {
  const scans = scansLeft() > 0;
  return (
    <div className="mt-2.5 w-full rounded-2xl border border-dashed border-fire2 bg-fire2/5 p-4.5 text-center">
      <h3 className="m-0 mb-1 text-lg font-bold">خلصت محاولاتك اليوم 🥵</h3>
      <p className="[&_b]:text-fire3">
        {scans ? <>صوّر علبة Fireball وخُد <b>+{CFG.SCAN_ATTEMPTS} محاولات</b> ومضاعف ×2 فوراً.</> : 'استخدمت كل تصويرات اليوم — ارجعلنا بكرة بمحاولات جديدة!'}
      </p>
      <div className="mt-2.5 flex flex-wrap justify-center gap-2.5">
        {scans && <Button to="/scan">📸 صوّر العلبة</Button>}
        {canSpin() && <Button to="/wheel" variant="ghost">🎡 لفّ العجلة</Button>}
      </div>
    </div>
  );
}

export const PageHead = ({ en, title, children }) => (
  <div>
    <span className="kicker">{en}</span>
    <h1 className="m-0 font-display text-[clamp(2.2rem,6vw,3.2rem)] leading-tight font-normal">{title}</h1>
    {children && <p className="text-muted [&_b]:text-ink">{children}</p>}
  </div>
);

export const BackLink = ({ to = '/arcade', children = '→ كل الألعاب' }) => (
  <Button to={to} variant="ghost" size="sm" className="mb-2.5 shadow-none! bg-transparent! px-0! text-muted!">{children}</Button>
);

export const Stage = ({ children, className = '' }) => (
  <div className={`relative mt-4 min-h-[420px] overflow-hidden rounded-3xl border border-line bg-panel bg-[radial-gradient(500px_300px_at_50%_0%,rgba(255,90,0,.14),transparent_70%)] p-[clamp(16px,4vw,28px)] ${className}`}>
    {children}
  </div>
);
