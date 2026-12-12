import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useApp } from '../context/AppContext.jsx';
import { Button, Can, Spinner } from './ui.jsx';
import { getPlayer, setName, attemptsLeft, rankOf } from '../lib/store.js';
import * as Share from '../lib/share.js';
import { GAMES } from '../games/config.js';
import { centerBurst } from '../lib/utils.js';

const Title = ({ children }) => <h2 className="my-1 font-display text-[2.2rem] leading-tight font-normal">{children}</h2>;

/* ---------------- Nickname (no sign-up) ---------------- */
export function NameDialog({ close, onDone }) {
  const { toast } = useApp();
  const [name, setValue] = useState(getPlayer().name || '');
  const ref = useRef(null);
  useEffect(() => { setTimeout(() => ref.current?.focus(), 100); }, []);
  const submit = (e) => {
    e.preventDefault();
    const n = name.trim();
    if (n.length < 2) { toast('الاسم لازم يكون حرفين على الأقل', 'warn'); return; }
    setName(n);
    close();
    toast(`أهلاً ${n}! عندك ${attemptsLeft()} محاولات اليوم 🔥`, 'ok');
    onDone?.();
  };
  return (
    <div className="text-center">
      <div className="mx-auto mb-1.5 w-11 animate-float drop-shadow-[0_0_20px_rgba(255,90,0,.6)]"><Can /></div>
      <span className="kicker">PLAYER ONE</span>
      <Title>شو اسمك يا بطل؟</Title>
      <p className="text-muted">اكتب اسمك أو لقبك وابدأ فوراً — بدون تسجيل ولا إيميل.</p>
      <form onSubmit={submit} className="mt-4 mb-2.5 flex flex-col gap-2.5">
        <input ref={ref} value={name} onChange={(e) => setValue(e.target.value)} maxLength={18} autoComplete="nickname"
          placeholder="مثلاً: ليث_الخليل" required
          className="w-full rounded-2xl border border-fire2/35 bg-black/40 px-4.5 py-3.5 text-lg text-ink outline-none focus:border-fire2 focus:ring-3 focus:ring-fire2/25" />
        <Button type="submit" size="lg">ولّع! 🔥</Button>
      </form>
      <small className="text-muted">بالمتابعة بتوافق على <Link to="/prizes" onClick={close}>شروط المسابقة</Link>.</small>
    </div>
  );
}

/* ---------------- Rank up ---------------- */
export function RankUpDialog({ close, rank }) {
  useEffect(() => { centerBurst(70); }, []);
  const drawEligible = rank.id === 'ember' || rank.id === 'volcano';
  return (
    <div className="text-center" style={{ '--rc': rank.color }}>
      <span className="kicker">RANK UP</span>
      <div className="animate-float text-[5rem] leading-tight drop-shadow-[0_0_30px_var(--rc)]">{rank.icon}</div>
      <Title>صرت <span className="text-(--rc)">{rank.name}</span>!</Title>
      <p className="text-[#e2d1c4]">{drawEligible ? <>مبروك! صرت مؤهّل لـ <b>سحب الشهر الكبير</b> 🎁</> : 'كمّل لتوصل لرتبة جمرة وتدخل سحب الشهر الكبير.'}</p>
      <Button onClick={close}>يلّا نكمّل 🔥</Button>
    </div>
  );
}

/* ---------------- Generic result / message ---------------- */
export function MessageDialog({ close, kicker, icon, title, children, cta }) {
  return (
    <div className="text-center">
      {kicker && <span className="kicker">{kicker}</span>}
      {icon && <div className="animate-float text-[5rem] leading-tight">{icon}</div>}
      <Title>{title}</Title>
      <div className="mb-4 text-[#e2d1c4]">{children}</div>
      <div className="flex flex-wrap justify-center gap-2.5">{cta || <Button onClick={close}>تمام</Button>}</div>
    </div>
  );
}

/* ---------------- Share card ---------------- */
export function ShareDialog({ game, raw, label }) {
  const { toast } = useApp();
  const p = getPlayer(), g = GAMES[game], rank = rankOf(p.points);
  const link = Share.challengeLink(game, raw, p.name);
  const text = `🔥 سجّلت ${label} بلعبة "${g.name}" على Fireball! اكسر رقمي إذا بتقدر 😏`;
  const [card, setCard] = useState(null);

  useEffect(() => {
    let live = true;
    Share.renderCard({ name: p.name || 'لاعب', rank, gameName: `${g.icon} ${g.name}`, value: raw, unit: g.unit, points: p.points })
      .then((c) => live && setCard(c));
    return () => { live = false; };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const native = async () => {
    if (!card) return;
    try { if (!(await Share.nativeShare(card, text, link))) { Share.download(card); toast('المشاركة المباشرة مش مدعومة — نزّلنا الصورة', 'info'); } }
    catch { /* cancelled */ }
  };
  const insta = async () => {
    if (!card) return;
    try { if (await Share.nativeShare(card, text, link)) return; } catch { return; }
    Share.download(card);
    toast('نزّلنا الصورة 📥 افتح إنستغرام ← ستوري ← اختار الصورة', 'info', 4500);
  };
  const copyLink = async () => ((await Share.copy(link)) ? toast('تم نسخ رابط التحدي ✅', 'ok') : toast('ما قدرنا ننسخ الرابط', 'warn'));

  return (
    <div className="text-center">
      <span className="kicker">SHARE CARD</span>
      <Title>شارك نتيجتك</Title>
      <div className="mx-auto my-3.5 grid aspect-9/16 w-50 place-items-center overflow-hidden rounded-2xl bg-black shadow-[0_20px_50px_-10px_rgba(255,80,0,.5)]">
        {card ? <img src={card.toDataURL('image/png')} alt="بطاقة النتيجة" className="block size-full object-cover" /> : <Spinner />}
      </div>
      <div className="grid grid-cols-2 gap-2.5">
        <Button onClick={native}>📤 مشاركة</Button>
        <Button variant="wa" href={Share.whatsapp(text + '\n' + link)}>واتساب</Button>
        <Button variant="fb" href={Share.facebook(link)}>فيسبوك</Button>
        <Button variant="ig" onClick={insta}>ستوري إنستغرام</Button>
        <Button variant="ghost" onClick={() => card && Share.download(card)}>⬇️ تحميل الصورة</Button>
        <Button variant="ghost" onClick={copyLink}>🔗 نسخ رابط التحدي</Button>
      </div>
    </div>
  );
}

/* ---------------- 1v1 challenge link ---------------- */
export function ChallengeDialog({ game, raw, label }) {
  const { toast } = useApp();
  const p = getPlayer(), g = GAMES[game];
  const link = Share.challengeLink(game, raw, p.name);
  const text = `⚔️ ${p.name} متحدّيك بلعبة "${g.name}" على Fireball! سجّلت ${label} — بتقدر تكسر الرقم؟`;
  const copyLink = async () => ((await Share.copy(link)) ? toast('تم نسخ الرابط ✅', 'ok') : toast('ما قدرنا ننسخ الرابط', 'warn'));
  const native = async () => {
    if (navigator.share) { try { await navigator.share({ text, url: link }); } catch { /* cancelled */ } }
    else { await Share.copy(text + '\n' + link); toast('تم نسخ نص التحدي ✅', 'ok'); }
  };
  return (
    <div className="text-center">
      <span className="kicker">1V1 CHALLENGE</span>
      <Title>تحدّى صاحبك ⚔️</Title>
      <p className="text-muted">ابعت الرابط لصاحبك — رح يلعب نفس اللعبة ويحاول يكسر رقمك <b className="text-ink">{label}</b>.</p>
      <div dir="ltr" className="flex gap-2">
        <input readOnly value={link} className="w-full rounded-2xl border border-fire2/35 bg-black/40 px-3 py-2.5 text-sm text-ink outline-none" />
        <Button onClick={copyLink}>نسخ</Button>
      </div>
      <div className="mt-3 grid grid-cols-2 gap-2.5">
        <Button variant="wa" href={Share.whatsapp(text + '\n' + link)}>ابعت على واتساب</Button>
        <Button variant="ghost" onClick={native}>مشاركة…</Button>
      </div>
    </div>
  );
}
