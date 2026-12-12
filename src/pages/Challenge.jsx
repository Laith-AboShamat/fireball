import { useEffect } from 'react';
import { Navigate, useNavigate, useParams } from 'react-router-dom';
import { Button } from '../components/ui.jsx';
import { useApp } from '../context/AppContext.jsx';
import { usePlayer } from '../lib/hooks.js';
import { setChallenge } from '../lib/store.js';
import { GAMES } from '../games/config.js';

/** Landing page for a 1v1 challenge link: /challenge/:game/:score/:name */
export default function Challenge() {
  const { game, score, name } = useParams();
  const p = usePlayer();
  const { requireName } = useApp();
  const navigate = useNavigate();
  const g = GAMES[game];
  const s = parseInt(score, 10);
  const valid = g && g.rules && Number.isFinite(s) && s >= 0 && s <= 100000;
  const n = (name || 'لاعب').slice(0, 18);

  useEffect(() => { if (valid) setChallenge({ g: game, s, n }); }, [valid, game, s, n]);
  if (!valid) return <Navigate to="/" replace />;

  return (
    <section className="mx-auto flex max-w-[640px] flex-col items-center gap-3 py-12.5 text-center">
      <span className="kicker">1V1 CHALLENGE</span>
      <div className="my-2.5 flex items-center gap-4">
        <div className="min-w-30 rounded-2xl border border-fire1 bg-panel2 px-5 py-3 font-extrabold">{n}</div>
        <div className="text-fire font-en text-[2.4rem]">VS</div>
        <div className="min-w-30 rounded-2xl border border-ice bg-panel2 px-5 py-3 font-extrabold">{p.name || 'أنت؟'}</div>
      </div>
      <h1 className="m-0 font-display text-[clamp(2.4rem,7vw,3.6rem)] leading-tight font-normal"><span className="text-fire3">{n}</span> متحدّيك!</h1>
      <p className="text-lg [&_b]:text-fire3">سجّل <b>{s} {g.unit}</b> بلعبة {g.icon} <b>{g.name}</b>. بتقدر تكسر الرقم؟</p>
      <Button size="xl" onClick={() => requireName(() => navigate(`/play/${game}`))}>قبول التحدي 🔥</Button>
      <p className="text-sm text-muted">{g.desc}</p>
    </section>
  );
}
