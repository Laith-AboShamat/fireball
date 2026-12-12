import { Button, SectionHead } from '../components/ui.jsx';
import { usePlayer, useNow } from '../lib/hooks.js';
import { leaderboard, weekDeadline } from '../lib/store.js';
import { fmt, fmtClock, cx } from '../lib/utils.js';

const COLS = 'grid grid-cols-[36px_1fr_auto_76px] md:grid-cols-[50px_1fr_150px_110px] items-center gap-2.5 px-3 py-2.5 md:px-4 md:py-3';

function Row({ r }) {
  return (
    <div className={cx(COLS, 'border-b border-fire2/10 odd:bg-panel even:bg-bg2',
      r.me && 'bg-linear-to-l! from-fire2/25 to-fire2/5 shadow-[inset_-4px_0_0_var(--color-fire2)]')}>
      <span className="text-center font-en text-xl text-muted">{r.pos}</span>
      <span className="truncate font-bold">{r.name}{r.me && <em className="text-sm not-italic text-fire3"> (أنت)</em>}</span>
      <span className="whitespace-nowrap text-sm" style={{ color: r.rank.color }} title={r.rank.name}>{r.rank.icon} <span className="hidden md:inline">{r.rank.name}</span></span>
      <span dir="ltr" className="text-left font-en text-lg">{fmt(r.weekly)}</span>
    </div>
  );
}

export default function Leaderboard() {
  usePlayer();
  const now = useNow(1000);
  const rows = leaderboard();
  const me = rows.find((r) => r.me);
  const top = rows.slice(0, 3);
  const rest = rows.slice(3, 30);
  const podium = [[top[1], 2, '🥈', 'h-24'], [top[0], 1, '👑', 'h-32.5 from-fire3/50'], [top[2], 3, '🥉', 'h-18']];

  return (
    <section className="pt-[clamp(36px,6vw,64px)]">
      <SectionHead en="GLOBAL LEADERBOARD" title="لوحة الصدارة الأسبوعية">ترتيب واحد لكل فلسطين حسب نقاط الأسبوع. أول 3 بيربحوا!</SectionHead>

      <div className="mb-7.5 flex flex-wrap items-center justify-center gap-3 rounded-2xl border border-line bg-panel p-3">
        <span>الجولة بتسكّر الخميس 8:00 مساءً — باقي</span>
        <b dir="ltr" className="font-en text-2xl tracking-wider text-fire3">{fmtClock(weekDeadline() - now)}</b>
      </div>

      <div className="mx-auto mb-6.5 grid max-w-[620px] grid-cols-3 items-end gap-3">
        {podium.map(([r, place, crown, h]) => r && (
          <div key={r.id} className="text-center">
            <div className="text-[2rem]">{crown}</div>
            <div className="mx-auto mb-1.5 grid size-16 place-items-center rounded-full bg-panel2 text-[1.8rem]"
              style={{ boxShadow: `0 0 0 3px ${r.rank.color}, 0 0 24px ${r.rank.color}` }}>{r.rank.icon}</div>
            <div className={cx('truncate font-extrabold', r.me && 'text-fire3')}>{r.name}</div>
            <div className="font-en text-xl text-fire3">{fmt(r.weekly)}</div>
            <div className={cx('mt-2 grid place-items-center rounded-t-2xl border border-b-0 border-line bg-linear-to-b from-fire2/35 to-fire1/5 font-en text-[2.4rem]', h)}>{place}</div>
          </div>
        ))}
      </div>

      <div className="mx-auto max-w-[760px] overflow-hidden rounded-[18px] border border-line">
        <div className={cx(COLS, 'bg-panel2 text-sm font-bold text-muted')}><span>#</span><span>اللاعب</span><span>الرتبة</span><span>نقاط الأسبوع</span></div>
        {rest.map((r) => <Row key={r.id} r={r} />)}
        {me.pos > 30 && <><div className="bg-panel p-1 text-center text-muted">…</div><Row r={me} /></>}
      </div>

      <div className={cx('sticky bottom-[74px] z-5 mx-auto my-4 flex max-w-[760px] flex-wrap items-center justify-center gap-3 rounded-[18px] border bg-[#140805]/92 px-4.5 py-3 backdrop-blur-md md:bottom-4 md:rounded-full [&_b]:text-fire3',
        me.pos <= 3 ? 'border-ok' : 'border-fire2')}>
        {me.pos <= 3 ? '🔥 إنت حالياً من أول 3! حافظ على مركزك لحد الخميس.' : (
          <>مركزك <b>#{me.pos}</b> — باقي <b>{fmt(rows[2].weekly - me.weekly + 1)}</b> نقطة لتدخل أول 3 <Button to="/arcade" size="sm">العب 🔥</Button></>
        )}
      </div>
      <p className="text-center text-sm text-muted">* لوحة الصدارة تجريبية (بيانات محاكاة) لحين ربط الخادم.</p>
    </section>
  );
}
