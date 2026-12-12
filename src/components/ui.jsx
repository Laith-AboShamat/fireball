import { Link } from 'react-router-dom';
import { getProductPhoto } from '../lib/assets.js';
import { canSvgString } from '../lib/canSvg.js';
import { RANKS, rankOf, rankProgress, canSpin } from '../lib/store.js';
import { usePlayer } from '../lib/hooks.js';
import { fmt, cx } from '../lib/utils.js';
import { GAMES } from '../games/config.js';

/* ---------------- Button ---------------- */
const SIZES = {
  sm: 'px-3.5 py-1.5 text-sm',
  md: 'px-5.5 py-2.5 text-base',
  lg: 'px-7 py-3.5 text-lg',
  xl: 'px-11 py-4 text-[1.35rem]',
};
const VARIANTS = {
  fire: 'bg-fire text-[#1a0500] shadow-[0_8px_28px_-8px_rgba(255,80,0,.8),inset_0_1px_0_rgba(255,255,255,.35)] hover:shadow-[0_10px_38px_-6px_rgba(255,90,0,1),inset_0_1px_0_rgba(255,255,255,.35)]',
  ghost: 'bg-white/5 text-ink shadow-[inset_0_0_0_1px_rgba(255,140,60,.35)] hover:bg-fire2/10',
  wa: 'bg-[#1faa55] text-white',
  fb: 'bg-[#1877f2] text-white',
  ig: 'bg-linear-to-tr from-[#f09433] via-[#dc2743] to-[#bc1888] text-white',
  danger: 'bg-white/5 text-[#ff8b8b] shadow-[inset_0_0_0_1px_rgba(255,80,80,.35)]',
};
export function Button({ to, href, variant = 'fire', size = 'md', className, children, ...rest }) {
  const cls = cx(
    'inline-flex cursor-pointer select-none items-center justify-center gap-2 rounded-full text-center font-extrabold no-underline transition duration-150 active:scale-95 disabled:cursor-not-allowed disabled:opacity-45',
    SIZES[size], VARIANTS[variant], className,
  );
  if (to) return <Link to={to} className={cls} {...rest}>{children}</Link>;
  if (href) return <a href={href} target="_blank" rel="noopener noreferrer" className={cls} {...rest}>{children}</a>;
  return <button type="button" className={cls} {...rest}>{children}</button>;
}

/* ---------------- Can (real photo, drawn fallback) ---------------- */
export function Can({ className }) {
  const photo = getProductPhoto();
  if (photo) return <img src={photo.src} alt="علبة Fireball" draggable={false} className={cx('pointer-events-none block h-auto w-full select-none', className)} />;
  return <div className={className} dangerouslySetInnerHTML={{ __html: canSvgString() }} />;
}

/* ---------------- Section heading ---------------- */
export function SectionHead({ en, title, children }) {
  return (
    <div className="mb-6">
      <span className="kicker">// {en}</span>
      <h2 className="my-1 font-display text-[clamp(2rem,4.5vw,2.9rem)] leading-tight font-normal">{title}</h2>
      {children && <p className="m-0 text-muted [&_b]:text-ink">{children}</p>}
    </div>
  );
}

export const Card = ({ className, children, ...rest }) => (
  <div className={cx('rounded-[18px] border border-line bg-panel', className)} {...rest}>{children}</div>
);

export function StatBox({ label, value, className, valueClass }) {
  return (
    <div className={cx('rounded-xl border border-line bg-black/30 p-2.5 text-center', className)}>
      <small className="block text-[.78rem] text-muted">{label}</small>
      <b dir="ltr" className={cx('block font-en text-2xl tracking-wide', valueClass)}>{value}</b>
    </div>
  );
}

/* ---------------- Ranks ---------------- */
export function RankBar({ className }) {
  const p = usePlayer();
  const { cur, nxt, pct, need } = rankProgress(p.points);
  return (
    <Card className={cx('my-5 px-4.5 py-4 text-right', className)}>
      <div className="mb-2 flex justify-between font-extrabold">
        <span>{cur.icon} {cur.name}</span>
        <span>{nxt ? `${nxt.icon} ${nxt.name}` : 'أعلى رتبة 👑'}</span>
      </div>
      <div className="h-3 overflow-hidden rounded-full bg-white/5">
        <i className="block h-full rounded-full bg-fire shadow-[0_0_16px_var(--color-fire2)] transition-[width] duration-700" style={{ width: `${pct}%` }} />
      </div>
      <small className="mt-1.5 block text-muted">
        {nxt ? <>باقي <b className="text-fire3">{fmt(need)}</b> نقطة للرتبة الجاية</> : 'وصلت لقمة البركان!'}
      </small>
    </Card>
  );
}

export function RankLadder() {
  const p = usePlayer();
  const cur = rankOf(p.points);
  return (
    <div className="grid grid-cols-2 gap-3.5 lg:grid-cols-4">
      {RANKS.map((r, i) => {
        const isCur = r.id === cur.id, done = p.points >= r.min;
        return (
          <div key={r.id} style={{ '--rc': r.color }}
            className={cx('relative rounded-[18px] border bg-panel px-3 py-5.5 text-center transition',
              isCur ? 'border-(--rc) shadow-[0_0_0_1px_var(--rc),0_18px_40px_-18px_var(--rc)]' : 'border-line')}>
            {isCur && <span className="absolute -top-3 right-1/2 translate-x-1/2 rounded-full bg-(--rc) px-2.5 text-xs font-extrabold text-[#1a0500]">رتبتك</span>}
            <div className={cx('text-[2.6rem]', !done && 'opacity-70 grayscale-[.6]')}>{r.icon}</div>
            <div className="font-display text-[1.45rem]">{r.name}</div>
            <div className="text-sm text-muted">{r.min ? `${fmt(r.min)}+ نقطة` : 'البداية'}</div>
            {i < RANKS.length - 1 && <span className="absolute top-1/2 -left-3.5 z-10 hidden -translate-y-1/2 font-black text-fire2 lg:block">←</span>}
          </div>
        );
      })}
    </div>
  );
}

/* ---------------- Prizes ---------------- */
const PRIZES = [
  { icon: '🏆', en: 'WEEKLY CHAMPIONS', title: 'أبطال الأسبوع', how: <>أعلى 3 لاعبين بلوحة الصدارة كل <b>خميس الساعة 8 مساءً</b>.</>, items: ['كراتين Fireball مجانية', 'قسائم شحن رصيد/إنترنت (جوال / Ooredoo)', 'إعلان أسمائهم على صفحاتنا'], cls: 'border-fire3/40 bg-linear-160 from-fire3/15 to-panel to-55%' },
  { icon: '🎡', en: 'INSTANT WINS', title: 'الجوائز الفورية', how: <>فوز عشوائي يومي من <b>عجلة الحظ</b>.</>, items: ['مضاعف نقاط ×2', 'محاولات لعب إضافية', 'رصيد اتصال فوري 5–10 ₪'], cls: 'border-line bg-panel' },
  { icon: '🌋', en: 'MONTHLY DRAW', title: 'سحب الشهر الكبير', how: <>بين كل اللاعبين اللي وصلوا رتبة <b>جمرة</b> أو <b>بركان فايربول</b>.</>, items: ['سماعة جيمنج', 'اشتراك جيم', 'باقة منتجات متكاملة'], cls: 'border-[#ff1e3c]/35 bg-linear-160 from-[#ff1e3c]/15 to-panel to-55%' },
];
export function PrizeCards() {
  return (
    <div className="mb-6 grid gap-4 lg:grid-cols-3">
      {PRIZES.map((p) => (
        <div key={p.en} className={cx('rounded-[18px] border p-6', p.cls)}>
          <div className="text-[2.4rem]">{p.icon}</div>
          <span className="kicker">{p.en}</span>
          <h3 className="my-1 font-display text-[1.7rem] font-normal">{p.title}</h3>
          <p className="text-sm text-muted [&_b]:text-ink">{p.how}</p>
          <ul className="m-0 list-none p-0">
            {p.items.map((it) => <li key={it} className="border-t border-dashed border-fire2/20 py-1.5">🔥 {it}</li>)}
          </ul>
        </div>
      ))}
    </div>
  );
}

/* ---------------- Game card ---------------- */
export function GameCard({ g }) {
  const p = usePlayer();
  const best = p.best[g.id];
  const to = g.id === 'wheel' ? '/wheel' : `/play/${g.id}`;
  const badge = g.id === 'wheel' ? (canSpin() ? ['جاهزة!', true] : ['بكرة', false]) : best ? [`أفضل: ${best}`, false] : null;
  return (
    <Link to={to} className={cx(
      'group relative flex flex-col overflow-hidden rounded-[18px] border border-line bg-linear-to-b from-panel2 to-panel px-5 pt-5.5 pb-4.5 text-ink no-underline transition duration-300',
      'hover:-translate-y-1.5 hover:border-fire2 hover:shadow-[0_20px_50px_-20px_rgba(255,80,0,.7)]')}>
      <span className={cx('pointer-events-none absolute -inset-x-[30%] -bottom-[60%] h-[70%] opacity-50 transition group-hover:opacity-100',
        g.id === 'ice' ? 'bg-[radial-gradient(ellipse,rgba(127,219,255,.25),transparent_65%)]' : 'bg-[radial-gradient(ellipse,rgba(255,90,0,.25),transparent_65%)]')} />
      {badge && <span className={cx('absolute top-3.5 left-3.5 z-10 rounded-full px-2.5 py-0.5 text-xs font-extrabold', badge[1] ? 'bg-fire text-[#1a0500]' : 'bg-white/10 text-muted')}>{badge[0]}</span>}
      <div className="mb-3 text-[2.6rem] leading-none drop-shadow-[0_0_14px_rgba(255,120,0,.6)]">{g.icon}</div>
      <span className="kicker">{g.en}</span>
      <h3 className="mt-0.5 mb-1.5 font-display text-[1.7rem] font-normal">{g.name}</h3>
      <p className="mb-3.5 flex-1 text-sm text-muted">{g.desc}</p>
      <div className="relative z-10 flex items-center justify-between text-sm text-muted">
        <span>⏱ {g.dur}</span><span className="font-extrabold text-fire3">العب ←</span>
      </div>
    </Link>
  );
}

export const GamesGrid = () => (
  <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
    {Object.values(GAMES).map((g) => <GameCard key={g.id} g={g} />)}
  </div>
);

export function Spinner() {
  return <div className="size-10 animate-spin rounded-full border-4 border-white/10 border-t-fire2" />;
}
