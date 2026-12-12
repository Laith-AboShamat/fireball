import { useEffect, useRef, useState } from 'react';
import { BackLink, PageHead } from './shared.jsx';
import { Button } from '../components/ui.jsx';
import { MessageDialog } from '../components/dialogs.jsx';
import { useApp } from '../context/AppContext.jsx';
import { usePlayer, useNow } from '../lib/hooks.js';
import { canSpin, markSpin, addPoints, addAttempts, addBoost, addVoucher } from '../lib/store.js';
import { WHEEL, pickWheelPrize } from '../games/config.js';
import { drawWheel } from '../games/draw.js';
import { centerBurst, fmtClock } from '../lib/utils.js';

export default function Wheel() {
  usePlayer();
  const now = useNow(1000);
  const { requireName, openModal, showRankUp } = useApp();
  const cvRef = useRef(null);
  const [rot, setRot] = useState(0);
  const [busy, setBusy] = useState(false);

  useEffect(() => { drawWheel(cvRef.current); }, []);

  const midnight = new Date(now); midnight.setHours(24, 0, 0, 0);
  const ready = canSpin();

  const apply = (p) => {
    let body;
    if (p.type === 'pts') { const up = addPoints(p.v); body = <>ربحت <b>{p.v} نقطة</b> 🔥</>; if (up) setTimeout(() => showRankUp(up), 900); }
    else if (p.type === 'att') { addAttempts(p.v); body = <>ربحت <b>{p.v} {p.v > 1 ? 'محاولات' : 'محاولة'} إضافية</b> 🎮</>; }
    else if (p.type === 'boost') { addBoost(p.v); body = <>ربحت <b>مضاعف نقاط ×2</b> لمدة {p.v} دقيقة ⚡</>; }
    else if (p.type === 'voucher') {
      const code = addVoucher(p.v);
      body = <>ربحت <b>رصيد اتصال {p.v}₪</b> 📱<br />كود الجائزة: <code dir="ltr" className="rounded-md bg-white/10 px-2">{code}</code><br /><small>احتفظ بالكود — بنتواصل معك للتسليم.</small></>;
    } else body = 'حظ أوفر المرة الجاية 😅 — ارجع بكرة للفّة جديدة!';
    if (p.type !== 'none') centerBurst(50);
    openModal((close) => (
      <MessageDialog close={close} kicker="DAILY SPIN" icon={p.type === 'none' ? '🍀' : '🎁'} title={p.label}
        cta={<Button to="/arcade" onClick={close}>العب الآن 🔥</Button>}>{body}</MessageDialog>
    ));
  };

  const spin = () => requireName(() => {
    if (busy || !canSpin()) return;
    setBusy(true);
    markSpin();
    const i = pickWheelPrize(), seg = 360 / WHEEL.length;
    const target = 360 - (i * seg + seg / 2) + (Math.random() - 0.5) * seg * 0.6;
    setRot((r) => r + 360 * 6 + (((target - (r % 360)) + 360) % 360));
    setTimeout(() => { setBusy(false); apply(WHEEL[i]); }, 4700);
  });

  return (
    <section className="mx-auto max-w-[720px] pt-6">
      <BackLink />
      <PageHead en="DAILY SPIN" title="🎡 عجلة الحظ اليومية">لفّة مجانية كل يوم — ما بتستهلك من محاولاتك.</PageHead>
      <div className="relative mx-auto my-6 aspect-square w-[min(440px,90vw)]">
        <div className="absolute -top-3.5 left-1/2 z-2 h-0 w-0 -translate-x-1/2 border-x-[18px] border-t-[34px] border-x-transparent border-t-fire4 drop-shadow-[0_4px_8px_rgba(0,0,0,.6)]" />
        <canvas ref={cvRef} style={{ transform: `rotate(${rot}deg)` }}
          className="size-full rounded-full shadow-[0_0_0_6px_#2a0f07,0_0_60px_rgba(255,90,0,.5)] transition-transform duration-[4600ms] ease-[cubic-bezier(.12,.7,.08,1)]" />
        <button type="button" onClick={spin} disabled={!ready || busy}
          className="absolute top-1/2 left-1/2 z-2 aspect-square w-[26%] -translate-1/2 cursor-pointer rounded-full border-4 border-[#2a0f07] bg-fire font-display text-[clamp(1.3rem,4vw,1.9rem)] text-[#1a0500] shadow-[0_0_30px_rgba(255,90,0,.8)] disabled:cursor-default disabled:grayscale-[.8]">
          لفّ!
        </button>
      </div>
      <p className="text-center text-muted">
        {ready ? 'اضغط على "لفّ!" بنص العجلة' : <>استخدمت لفّة اليوم ✅ — اللفّة الجاية بعد <b dir="ltr" className="text-ink">{fmtClock(midnight - now)}</b></>}
      </p>
    </section>
  );
}
