import { useCallback, useEffect, useState } from 'react';
import { Navigate, useParams } from 'react-router-dom';
import { Button, RankBar, StatBox } from '../components/ui.jsx';
import { BackLink, NoAttempts, PageHead, Stage } from './shared.jsx';
import { useApp } from '../context/AppContext.jsx';
import { usePlayer } from '../lib/hooks.js';
import { attemptsLeft, boostActive, useAttempt as spendAttempt, submitScore, getChallenge, clearChallenge } from '../lib/store.js';
import { GAMES } from '../games/config.js';
import TapRush from '../games/TapRush.jsx';
import IceHunter from '../games/IceHunter.jsx';
import StopTen from '../games/StopTen.jsx';
import { centerBurst, fmt, cx } from '../lib/utils.js';

const COMPONENTS = { tap: TapRush, ice: IceHunter, stop: StopTen };
const COUNT = ['3', '2', '1', 'ولّع!'];

function Countdown({ onEnd }) {
  const [i, setI] = useState(0);
  useEffect(() => {
    if (i >= COUNT.length) { onEnd(); return; }
    const t = setTimeout(() => setI(i + 1), i === COUNT.length - 1 ? 550 : 700);
    return () => clearTimeout(t);
  }, [i, onEnd]);
  if (i >= COUNT.length) return null;
  return (
    <div className="absolute inset-0 grid place-items-center">
      <span key={i} className={cx('text-fire animate-cd-pop drop-shadow-[0_0_30px_rgba(255,90,0,.6)]', i === 3 ? 'font-display text-[6.5rem] md:text-[9rem]' : 'font-en text-[6.5rem] md:text-[9rem]')}>{COUNT[i]}</span>
    </div>
  );
}

export default function Play() {
  const { id } = useParams();
  const g = GAMES[id];
  const Game = COMPONENTS[id];
  const p = usePlayer();
  const { requireName, openShare, openChallenge, showRankUp } = useApp();
  const [phase, setPhase] = useState('intro'); // intro | countdown | playing | result
  const [result, setResult] = useState(null);
  const [runId, setRunId] = useState(0);

  useEffect(() => { setPhase('intro'); setResult(null); }, [id]);

  const finish = useCallback((raw, meta) => {
    const res = submitScore(id, raw);
    const ch = getChallenge(id);
    const challenge = ch ? { ...ch, win: raw > ch.s } : null;
    if (challenge?.win) clearChallenge();
    setResult({ ...res, meta, challenge });
    setPhase('result');
    if (res.newBest || res.mult > 1) centerBurst(30);
    if (res.rankUp) setTimeout(() => showRankUp(res.rankUp), 600);
  }, [id, showRankUp]);

  const startCountdown = useCallback(() => setPhase('playing'), []);

  if (!g || !Game) return <Navigate to="/arcade" replace />;
  const ch = getChallenge(id);
  const left = attemptsLeft();

  const start = () => requireName(() => {
    if (!spendAttempt()) return;
    setResult(null);
    setRunId((r) => r + 1);
    setPhase('countdown');
  });

  return (
    <section className="mx-auto max-w-[720px] pt-6">
      <BackLink />
      <PageHead en={g.en} title={`${g.icon} ${g.name}`} />
      {ch && (
        <div className="mt-3 rounded-2xl border border-[#ff3c3c]/45 bg-linear-to-l from-[#ff1e3c]/20 to-fire2/15 px-4.5 py-3 font-bold [&_b]:text-fire3">
          ⚔️ <b>{ch.n}</b> متحدّيك! سجّل <b>{ch.s}</b> {g.unit} — اكسر الرقم!
        </div>
      )}

      <Stage>
        {phase === 'intro' && (
          <div className="flex flex-col items-center gap-3.5 text-center">
            <p className="m-0 text-lg">{g.desc}</p>
            <ul className="m-0 w-full max-w-[460px] list-none p-0 text-right">
              {g.rules.map((r) => <li key={r} className="mb-1.5 rounded-xl border-r-3 border-fire2 bg-white/5 px-3.5 py-2">{r}</li>)}
            </ul>
            <div className="grid w-full max-w-[480px] grid-cols-3 gap-2.5">
              <StatBox label="أفضل نتيجة" value={p.best[id] || '—'} />
              <StatBox label="محاولات متبقية" value={left} />
              <StatBox label="المضاعف" value={boostActive() ? '×2 🔥' : '×1'} valueClass={boostActive() ? 'text-fire' : ''} />
            </div>
            {left > 0 ? (
              <>
                <Button size="xl" onClick={start}>ابدأ اللعب 🔥</Button>
                <small className="text-muted">كل لعبة بتستهلك محاولة وحدة</small>
              </>
            ) : <NoAttempts />}
          </div>
        )}

        {phase === 'countdown' && <Countdown onEnd={startCountdown} />}
        {phase === 'playing' && <Game key={runId} onDone={finish} />}

        {phase === 'result' && result && (
          <div className="flex flex-col items-center gap-2.5 text-center">
            <span className="kicker">RESULT</span>
            <div className="font-display text-[clamp(2.4rem,8vw,3.6rem)] leading-tight">{result.meta.label}</div>
            {result.meta.detail && <div dir="ltr" className="text-muted">{result.meta.detail}</div>}
            <div dir="ltr" className="flex items-center gap-2.5 font-en text-[2.6rem] text-fire3">
              +{fmt(result.pts)} <small className="font-body text-base text-muted">نقطة</small>
              {result.mult > 1 && <span className="animate-pulse-soft rounded-full bg-fire px-3 py-0.5 text-lg text-[#1a0500]">×2</span>}
            </div>
            {result.newBest && <div className="rounded-full bg-fire3/15 px-4 py-1.5 font-extrabold text-fire3">🏆 رقم قياسي شخصي جديد!</div>}
            {result.challenge && (
              <div className={cx('rounded-2xl border px-4.5 py-3 font-bold', result.challenge.win ? 'border-ok bg-ok/15' : 'border-bad bg-bad/10')}>
                {result.challenge.win
                  ? <>🏆 كسرت رقم <b>{result.challenge.n}</b>! ({result.raw} مقابل {result.challenge.s}) — ابعتله النتيجة!</>
                  : <>😤 ما كسرت رقم <b>{result.challenge.n}</b> ({result.raw} مقابل {result.challenge.s}) — جرّب كمان مرة!</>}
              </div>
            )}
            <RankBar className="w-full max-w-[480px]" />
            <div className="flex flex-wrap justify-center gap-2.5">
              {left > 0 && <Button onClick={start}>العب كمان ({left}) 🔁</Button>}
              <Button variant="ghost" onClick={() => openShare({ game: id, raw: result.raw, label: result.meta.label })}>شارك النتيجة 📤</Button>
              <Button variant="ghost" onClick={() => openChallenge({ game: id, raw: result.raw, label: result.meta.label })}>تحدّى صاحبك ⚔️</Button>
              <Button variant="ghost" to="/leaderboard">لوحة الصدارة 🏆</Button>
            </div>
            {left <= 0 && <NoAttempts />}
          </div>
        )}
      </Stage>
    </section>
  );
}
