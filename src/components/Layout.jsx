import { useMemo } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { usePlayer, useNow } from '../lib/hooks.js';
import { rankOf, attemptsLeft, attemptsTotal, boostLeft, canSpin } from '../lib/store.js';
import { fmt, fmtClock, cx } from '../lib/utils.js';

const NAV = [
  { to: '/', label: 'الرئيسية', icon: '🏠' },
  { to: '/arcade', label: 'الألعاب', short: 'العب', icon: '🎮' },
  { to: '/scan', label: 'صوّر العلبة', short: 'صوّر', icon: '📸' },
  { to: '/leaderboard', label: 'الصدارة', icon: '🏆' },
  { to: '/prizes', label: 'الجوائز', icon: '🎁' },
];

/** "/play/*" and "/wheel" highlight the Arcade tab. */
function useSection() {
  const { pathname } = useLocation();
  return pathname.startsWith('/play') || pathname.startsWith('/wheel') ? '/arcade' : pathname;
}

export function Logo({ className }) {
  return (
    <Link to="/" dir="ltr" aria-label="Fireball"
      className={cx('font-en leading-none tracking-wide text-white no-underline [text-shadow:0_0_18px_rgba(255,90,0,.45)]', className)}>
      FIRE<span className="text-fire">BALL</span>
    </Link>
  );
}

function PlayerChip() {
  const p = usePlayer();
  const rank = rankOf(p.points);
  return (
    <NavLink to="/profile"
      className={({ isActive }) => cx('ms-auto flex items-center gap-2 whitespace-nowrap rounded-full border bg-panel2 py-1.5 ps-2 pe-3.5 font-bold text-ink no-underline md:ms-0',
        isActive ? 'border-fire2' : 'border-line')}>
      {p.name ? (
        <>
          <span className="grid size-7.5 place-items-center rounded-full" style={{ background: `${rank.color}40`, boxShadow: `0 0 0 1px ${rank.color}` }}>{rank.icon}</span>
          <span className="max-w-30 truncate">{p.name}</span>
          <span className="font-en tracking-wide text-fire3">{fmt(p.points)}</span>
        </>
      ) : <span>ابدأ اللعب ←</span>}
    </NavLink>
  );
}

export function Header() {
  const section = useSection();
  return (
    <header className="sticky top-0 z-50 flex items-center gap-6 border-b border-line bg-bg/80 px-[clamp(16px,4vw,40px)] py-3 backdrop-blur-md">
      <Logo className="text-[1.7rem]" />
      <nav aria-label="القائمة" className="ms-auto hidden gap-1 md:flex">
        {NAV.map((n) => (
          <Link key={n.to} to={n.to}
            className={cx('rounded-full px-3.5 py-2 font-bold no-underline transition',
              section === n.to ? 'bg-fire2/15 text-white shadow-[inset_0_0_0_1px_rgba(255,110,0,.4)]' : 'text-muted hover:bg-white/5 hover:text-white')}>
            {n.label}
          </Link>
        ))}
      </nav>
      <PlayerChip />
    </header>
  );
}

export function StatusLine() {
  usePlayer();
  useNow(1000);
  const boost = boostLeft();
  return (
    <div className="relative z-2 flex flex-wrap items-center justify-center gap-3 border-b border-fire2/10 bg-linear-to-r from-transparent via-fire2/10 to-transparent px-4 py-1.5 text-xs text-muted md:gap-5.5 md:text-[.82rem] [&_b]:text-ink">
      <span dir="ltr" className="inline-flex items-center gap-1.5 font-en tracking-[.12em] text-ok">
        <i className="size-2 animate-blink rounded-full bg-ok shadow-[0_0_10px_var(--color-ok)]" />STATUS: ONLINE
      </span>
      <span>محاولات اليوم <b>{attemptsLeft()}/{attemptsTotal()}</b></span>
      {boost
        ? <span className="font-bold text-fire3">مضاعف ×2 فعّال <b dir="ltr" className="text-fire3!">{fmtClock(boost)}</b></span>
        : <span>×2 غير مفعّل — <Link to="/scan">صوّر العلبة</Link></span>}
      <span className="hidden md:inline">عجلة الحظ: <b>{canSpin() ? 'جاهزة 🎡' : 'بكرة'}</b></span>
    </div>
  );
}

export function BottomNav() {
  const section = useSection();
  const items = [NAV[0], NAV[1], NAV[2], NAV[3], { to: '/profile', label: 'ملفي', icon: '👤' }];
  return (
    <nav aria-label="تنقل سريع"
      className="fixed inset-x-0 bottom-0 z-60 flex h-[calc(64px+env(safe-area-inset-bottom))] border-t border-line bg-[#0c0604]/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-md md:hidden">
      {items.map((n) => {
        const active = section === n.to, scan = n.to === '/scan';
        return (
          <Link key={n.to} to={n.to}
            className={cx('flex flex-1 flex-col items-center justify-center text-[.72rem] font-bold no-underline', active ? 'text-fire3' : 'text-muted')}>
            <i className={cx('text-xl not-italic leading-tight',
              scan ? '-mt-6.5 grid size-12.5 place-items-center rounded-full border-4 border-bg bg-fire shadow-[0_0_24px_rgba(255,90,0,.7)]' : !active && 'grayscale-[.7]')}>{n.icon}</i>
            <span>{n.short || n.label}</span>
          </Link>
        );
      })}
    </nav>
  );
}

export function Footer() {
  return (
    <footer className="relative z-1 mt-15 border-t border-line bg-linear-to-b from-transparent to-fire1/5 px-5 pt-12 pb-24 text-center md:pb-8">
      <div dir="ltr" className="mb-3.5 font-en tracking-widest text-fire2">#GETFIREDUP &nbsp;•&nbsp; #Fireball &nbsp;•&nbsp; #ولّع_طاقتك</div>
      <Logo className="text-5xl" />
      <p className="mt-1.5 mb-3.5 font-display text-2xl">Fireball.. ولّع طاقتك!</p>
      <div className="mb-3.5 flex flex-wrap justify-center gap-4.5 [&_a]:text-muted">
        <Link to="/prizes">الشروط والجوائز</Link>
        <a href="https://www.fireballenergydrink.com/" target="_blank" rel="noopener noreferrer">الموقع الرسمي</a>
        <a href="#" aria-label="Instagram">Instagram</a>
        <a href="#" aria-label="Facebook">Facebook</a>
        <a href="#" aria-label="TikTok">TikTok</a>
      </div>
      <small className="text-muted">© 2026 Fireball Energy — حملة فلسطين. جميع الحقوق محفوظة.</small>
    </footer>
  );
}

export function BgEmbers() {
  const embers = useMemo(() => Array.from({ length: 26 }, () => ({
    left: Math.random() * 100 + '%',
    size: 2 + Math.random() * 4,
    dur: 6 + Math.random() * 10 + 's',
    delay: -Math.random() * 14 + 's',
  })), []);
  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
      {embers.map((e, i) => (
        <span key={i} className="ember" style={{ left: e.left, width: e.size, height: e.size, animationDuration: e.dur, animationDelay: e.delay }} />
      ))}
    </div>
  );
}
