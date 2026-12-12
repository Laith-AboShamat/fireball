import { useEffect, useRef, useState } from 'react';
import { PageHead } from './shared.jsx';
import { Button, Can, StatBox } from '../components/ui.jsx';
import { useApp } from '../context/AppContext.jsx';
import { usePlayer, useNow } from '../lib/hooks.js';
import { CFG, scansLeft, boostActive, boostLeft, isDuplicate, registerScan, getPlayer } from '../lib/store.js';
import * as Scanner from '../lib/scanner.js';
import { centerBurst, fmtClock, vibrate, cx } from '../lib/utils.js';

const Corner = ({ pos }) => (
  <i className={cx('absolute size-10 border-4 border-fire3', {
    tr: 'top-0 right-0 rounded-tr-[14px] border-b-0 border-l-0',
    tl: 'top-0 left-0 rounded-tl-[14px] border-r-0 border-b-0',
    br: 'right-0 bottom-0 rounded-br-[14px] border-t-0 border-l-0',
    bl: 'bottom-0 left-0 rounded-bl-[14px] border-t-0 border-r-0',
  }[pos])} />
);

/** صوّر العلبة واشحن طاقتك */
export default function Scan() {
  usePlayer();
  useNow(1000);
  const { requireName, askName, toast } = useApp();
  const videoRef = useRef(null);
  const shotRef = useRef(null);
  const streamRef = useRef(null);
  const [mode, setMode] = useState('idle'); // idle | live | analyzing | ok | fail
  const [reason, setReason] = useState('');
  const [camFailed, setCamFailed] = useState(false);

  useEffect(() => () => Scanner.stopCamera(streamRef.current), []);

  const stop = () => { Scanner.stopCamera(streamRef.current); streamRef.current = null; };

  const openCam = async () => {
    try {
      streamRef.current = await Scanner.startCamera(videoRef.current);
      setMode('live');
    } catch {
      setCamFailed(true);
      toast('ما قدرنا نفتح الكاميرا — اسمح بالوصول أو ارفع صورة بدالها', 'warn', 4000);
    }
  };

  const process = (canvas) => {
    stop();
    const shot = shotRef.current;
    shot.width = shot.height = 256;
    shot.getContext('2d').drawImage(canvas, 0, 0);
    setMode('analyzing');
    setTimeout(() => {
      const r = Scanner.analyze(canvas);
      if (r.ok && isDuplicate(r.hash)) { r.ok = false; r.reason = 'هاي الصورة مستخدمة قبل 🤨 — صوّر العلبة من جديد.'; }
      if (!r.ok) { setReason(r.reason); setMode('fail'); return; }
      registerScan(r.hash);
      centerBurst(60); vibrate(120);
      setMode('ok');
    }, 1600);
  };

  const onFile = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (!getPlayer().name) { askName(() => toast('جرّب ترفع الصورة مرة ثانية', 'info')); return; }
    try { process(await Scanner.fromFile(file)); } catch { toast('ما قدرنا نقرأ الصورة', 'warn'); }
  };

  const upload = (
    <label className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-white/5 px-5.5 py-2.5 font-extrabold shadow-[inset_0_0_0_1px_rgba(255,140,60,.35)] hover:bg-fire2/10">
      🖼️ ارفع صورة
      <input type="file" accept="image/*" capture="environment" hidden onChange={onFile} />
    </label>
  );

  const showShot = mode === 'analyzing' || mode === 'ok' || mode === 'fail';

  return (
    <section className="mx-auto max-w-[720px] pt-6">
      <PageHead en="CHARGE YOUR ENERGY" title="📸 صوّر العلبة واشحن طاقتك">
        صوّر علبة Fireball حقيقية وخُد <b>+{CFG.SCAN_ATTEMPTS} محاولات</b> و<b>مضاعف ×2</b> لمدة {CFG.SCAN_BOOST_MIN} دقيقة.
      </PageHead>

      <div className="mx-auto grid max-w-[480px] grid-cols-2 gap-2.5">
        <StatBox label="تصويرات متبقية اليوم" value={`${scansLeft()}/${CFG.MAX_SCANS_PER_DAY}`} />
        <StatBox label="المضاعف" value={boostActive() ? `×2 — ${fmtClock(boostLeft())}` : '×1'} valueClass={boostActive() ? 'text-fire' : ''} />
      </div>

      <div className={cx('relative mx-auto my-4 aspect-square w-[min(420px,100%)] overflow-hidden rounded-3xl border border-line bg-[#050302]',
        mode === 'ok' && 'shadow-[0_0_0_3px_var(--color-ok),0_0_50px_rgba(61,220,132,.4)]', mode === 'fail' && 'shadow-[0_0_0_3px_var(--color-bad)]')}>
        <video ref={videoRef} playsInline muted className={cx('absolute inset-0 size-full object-cover', mode !== 'live' && 'hidden')} />
        <canvas ref={shotRef} className={cx('absolute inset-0 size-full object-cover', !showShot && 'hidden')} />
        {mode === 'live' && (
          <div className="pointer-events-none absolute inset-[12%]">
            <Corner pos="tr" /><Corner pos="tl" /><Corner pos="br" /><Corner pos="bl" />
            <span className="absolute inset-x-0 -bottom-8.5 text-center font-bold [text-shadow:0_1px_4px_#000]">خلّي العلبة جوّا الإطار</span>
          </div>
        )}
        {mode === 'idle' && (
          <div className="absolute inset-0 flex flex-col items-center justify-center text-muted">
            <div className="w-14 opacity-40"><Can /></div>
            <p>الكاميرا مسكّرة</p>
          </div>
        )}
        {mode === 'analyzing' && (
          <div className="absolute inset-0 grid place-items-center bg-black/45">
            <i className="absolute inset-x-0 top-0 h-[3px] animate-scanline bg-linear-to-r from-transparent via-fire3 to-transparent shadow-[0_0_18px_var(--color-fire2)]" />
            <b className="rounded-full bg-black/60 px-4 py-2">عم نفحص العلبة…</b>
          </div>
        )}
      </div>

      <div className="mb-5 flex flex-wrap items-center justify-center gap-3">
        {mode === 'idle' && (scansLeft() > 0 ? (
          <>
            {!camFailed && <Button size="lg" onClick={() => requireName(openCam)}>📷 افتح الكاميرا</Button>}
            {upload}
          </>
        ) : (
          <div className="w-full rounded-2xl border border-dashed border-fire2 bg-fire2/5 p-4.5 text-center">
            <h3 className="m-0 text-lg font-bold">استخدمت تصويرات اليوم ✅</h3>
            <p>ارجع بكرة لتشحن طاقتك من جديد.</p>
            <Button to="/arcade">العب الآن</Button>
          </div>
        ))}
        {mode === 'live' && (
          <>
            <button type="button" aria-label="التقط" onClick={() => process(Scanner.grab(videoRef.current))}
              className="size-18.5 cursor-pointer rounded-full border-5 border-white bg-fire shadow-[0_0_30px_rgba(255,90,0,.7)] active:scale-92" />
            <Button variant="ghost" onClick={() => { stop(); setMode('idle'); }}>إلغاء</Button>
          </>
        )}
        {mode === 'fail' && (
          <div className="w-full rounded-2xl border border-bad bg-bad/10 p-4.5 text-center">
            <b className="text-xl">❌ ما نجح التصوير</b>
            <p>{reason}</p>
            <Button onClick={() => setMode('idle')}>حاول مرة ثانية</Button>
          </div>
        )}
        {mode === 'ok' && (
          <div className="w-full rounded-2xl border border-ok bg-ok/10 p-4.5 text-center">
            <b className="text-xl">⚡ تم شحن طاقتك!</b>
            <p>+{CFG.SCAN_ATTEMPTS} محاولات ومضاعف ×2 لمدة {CFG.SCAN_BOOST_MIN} دقيقة. يلّا ورجيهم!</p>
            <Button to="/arcade" size="lg">العب الآن 🔥</Button>
          </div>
        )}
      </div>

      <ul className="mx-auto m-0 max-w-[460px] list-none p-0 text-sm">
        {['العلبة لازم تكون واضحة وبنص الإطار وبإضاءة جيدة.', 'نفس الصورة ما بتنقبل مرتين — كل تصوير لازم يكون جديد.', `حد أقصى ${CFG.MAX_SCANS_PER_DAY} تصويرات باليوم لكل لاعب.`]
          .map((r) => <li key={r} className="mb-1.5 rounded-xl border-r-3 border-fire2 bg-white/5 px-3.5 py-2">{r}</li>)}
      </ul>
    </section>
  );
}
