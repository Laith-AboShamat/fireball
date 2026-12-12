import { useNavigate } from 'react-router-dom';
import { Button, Card, RankBar, SectionHead, StatBox } from '../components/ui.jsx';
import { MessageDialog } from '../components/dialogs.jsx';
import { useApp } from '../context/AppContext.jsx';
import { usePlayer } from '../lib/hooks.js';
import { rankOf, attemptsLeft, attemptsTotal, reset } from '../lib/store.js';
import { GAMES } from '../games/config.js';
import { fmt } from '../lib/utils.js';

const when = (t) => new Date(t).toLocaleString('ar', { weekday: 'short', hour: '2-digit', minute: '2-digit' });
const Sub = ({ children }) => <h3 className="mt-7 mb-3 text-xl font-bold">{children}</h3>;
const rowCls = 'flex flex-wrap items-center gap-3 rounded-2xl border border-line bg-panel px-4 py-3';

export default function Profile() {
  const p = usePlayer();
  const { askName, openShare, openChallenge, openModal, toast } = useApp();
  const navigate = useNavigate();

  if (!p.name) {
    return (
      <section className="pt-[clamp(36px,6vw,64px)] text-center">
        <SectionHead en="PLAYER" title="ملفّك الشخصي" />
        <Button size="lg" onClick={() => askName()}>اكتب اسمك وابدأ 🔥</Button>
      </section>
    );
  }

  const rank = rankOf(p.points);
  const confirmReset = () => openModal((close) => (
    <MessageDialog close={close} title="متأكد؟" cta={<>
      <Button onClick={() => { reset(); close(); navigate('/'); toast('تمت إعادة الضبط', 'info'); }}>نعم، امسح</Button>
      <Button variant="ghost" onClick={close}>إلغاء</Button>
    </>}>رح تنمسح كل نقاطك وبياناتك من هذا الجهاز.</MessageDialog>
  ));

  return (
    <section className="mx-auto max-w-[820px] pt-[clamp(36px,6vw,64px)]">
      <div className="flex items-center gap-4.5">
        <div className="grid size-21.5 shrink-0 place-items-center rounded-full bg-panel2 text-[2.6rem]"
          style={{ boxShadow: `0 0 0 3px ${rank.color}, 0 0 40px ${rank.color}` }}>{rank.icon}</div>
        <div>
          <span className="kicker">PLAYER</span>
          <h1 className="m-0 text-[clamp(1.8rem,5vw,2.4rem)] leading-tight font-black">
            {p.name} <button type="button" onClick={() => askName()} title="تعديل الاسم" className="cursor-pointer border-0 bg-transparent text-base opacity-70">✏️</button>
          </h1>
          <div className="font-display text-2xl" style={{ color: rank.color }}>{rank.name}</div>
        </div>
      </div>

      <RankBar />

      <div className="grid grid-cols-2 gap-2.5 md:grid-cols-4">
        <StatBox label="مجموع النقاط" value={fmt(p.points)} />
        <StatBox label="نقاط الأسبوع" value={fmt(p.week.points)} />
        <StatBox label="عدد الألعاب" value={fmt(p.plays)} />
        <StatBox label="محاولات اليوم" value={`${attemptsLeft()}/${attemptsTotal()}`} />
      </div>

      <Sub>أفضل نتائجك</Sub>
      <div className="flex flex-col gap-2">
        {['tap', 'ice', 'stop'].map((id) => {
          const g = GAMES[id], best = p.best[id], data = { game: id, raw: best, label: `${best} ${g.unit}` };
          return (
            <div key={id} className={rowCls}>
              <span className="flex-1 font-bold">{g.icon} {g.name}</span>
              <b className="min-w-15 text-center font-en text-2xl text-fire3">{best || '—'}</b>
              {best ? (
                <>
                  <Button variant="ghost" size="sm" onClick={() => openShare(data)}>شارك</Button>
                  <Button variant="ghost" size="sm" onClick={() => openChallenge(data)}>تحدّى</Button>
                </>
              ) : <Button variant="ghost" size="sm" to={`/play/${id}`}>العب</Button>}
            </div>
          );
        })}
      </div>

      {p.vouchers.length > 0 && (
        <>
          <Sub>جوائزك 🎁</Sub>
          <div className="flex flex-col gap-2">
            {p.vouchers.map((v) => (
              <div key={v.code} className={`${rowCls} border-fire3`}>
                <b className="flex-1">رصيد {v.value}₪</b>
                <code dir="ltr" className="rounded-md bg-white/10 px-2">{v.code}</code>
                <small className="text-muted">{v.status}</small>
              </div>
            ))}
          </div>
        </>
      )}

      <Sub>آخر الألعاب</Sub>
      <div className="flex flex-col gap-2">
        {p.history.length ? p.history.slice(0, 10).map((h) => (
          <div key={h.t} className={rowCls}>
            <span className="flex-1 font-bold">{GAMES[h.game].icon} {GAMES[h.game].name}</span>
            <span>{h.raw} {GAMES[h.game].unit}</span>
            <b className="text-fire3">+{h.pts}{h.mult > 1 ? ' ×2' : ''}</b>
            <small className="text-muted">{when(h.t)}</small>
          </div>
        )) : <Card className="p-4 text-muted">لسّا ما لعبت — <Button to="/arcade" variant="ghost" size="sm">يلّا ابدأ!</Button></Card>}
      </div>

      <div className="mt-6 text-center"><Button variant="danger" size="sm" onClick={confirmReset}>إعادة ضبط البيانات (تجريبي)</Button></div>
    </section>
  );
}
