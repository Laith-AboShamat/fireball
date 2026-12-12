import { useEffect, useRef, useState } from 'react';
import Hud from './Hud.jsx';
import { drawCan, drawRock, rrect } from './draw.js';
import { clamp, vibrate } from '../lib/utils.js';

const DUR = 15000;

/** 2. صيّاد الثلج — catch iced cans, dodge volcanic rocks, speed ramps up. */
export default function IceHunter({ onDone }) {
  const boxRef = useRef(null);
  const cvRef = useRef(null);
  const [hud, setHud] = useState({ t: '15.0', s: 0 });
  const doneRef = useRef(onDone);
  doneRef.current = onDone;

  useEffect(() => {
    const cv = cvRef.current, ctx = cv.getContext('2d');
    const dpr = Math.min(2, devicePixelRatio || 1);
    const W = Math.min(boxRef.current.clientWidth || 360, 520);
    const H = Math.round(Math.min(W * 1.3, innerHeight * 0.6, 640));
    cv.style.width = W + 'px'; cv.style.height = H + 'px';
    cv.width = W * dpr; cv.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const P = { w: W * 0.26, h: 38, x: W / 2, tx: W / 2, y: H - 46 };
    const flakes = Array.from({ length: 45 }, () => ({ x: Math.random() * W, y: Math.random() * H, r: Math.random() * 2 + 0.5, v: Math.random() * 25 + 12 }));
    let items = [], floats = [], score = 0, nextSpawn = 0, raf, shake = 0, flash = 0;
    const start = performance.now();
    let last = start;
    const keys = {};

    const move = (e) => {
      const r = cv.getBoundingClientRect();
      P.tx = clamp((e.clientX - r.left) * (W / r.width), P.w / 2, W - P.w / 2);
    };
    cv.addEventListener('pointerdown', move);
    cv.addEventListener('pointermove', move);
    const kd = (e) => { if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { keys[e.key] = true; e.preventDefault(); } };
    const ku = (e) => { keys[e.key] = false; };
    addEventListener('keydown', kd); addEventListener('keyup', ku);

    function spawn(t) {
      const r = Math.random(), rockP = 0.18 + 0.22 * t;
      const type = r < rockP ? 'rock' : r < rockP + 0.07 ? 'gold' : 'can';
      const s = type === 'rock' ? W * 0.12 : W * 0.075;
      items.push({
        type, s, x: s + Math.random() * (W - s * 2), y: -s * 1.5,
        rot: (Math.random() - 0.5) * 0.6, vr: (Math.random() - 0.5) * 2, vy: 0.85 + Math.random() * 0.35,
        shape: Array.from({ length: 8 }, () => 0.75 + Math.random() * 0.3),
      });
    }

    function loop(now) {
      const dt = Math.min(0.05, (now - last) / 1000); last = now;
      const elapsed = now - start, t = Math.min(1, elapsed / DUR);
      if (keys.ArrowLeft) P.tx -= W * 1.5 * dt;
      if (keys.ArrowRight) P.tx += W * 1.5 * dt;
      P.tx = clamp(P.tx, P.w / 2, W - P.w / 2);
      P.x += (P.tx - P.x) * Math.min(1, dt * 18);

      if (elapsed >= nextSpawn) { spawn(t); nextSpawn = elapsed + (640 - 400 * t) * (0.7 + Math.random() * 0.6); }
      const speed = H * (0.38 + 0.95 * t);
      for (const it of items) {
        it.y += speed * it.vy * dt; it.rot += it.vr * dt;
        const half = it.type === 'rock' ? it.s / 2 : it.s * 1.3;
        if (!it.dead && it.y + half >= P.y - P.h / 2 && it.y - half < P.y + P.h / 2 && Math.abs(it.x - P.x) < P.w / 2 + it.s * 0.25) {
          it.dead = true;
          const pts = it.type === 'rock' ? -20 : it.type === 'gold' ? 30 : 10;
          score = Math.max(0, score + pts);
          floats.push({ x: it.x, y: P.y - 40, txt: (pts > 0 ? '+' : '') + pts, c: pts < 0 ? '#ff4d4d' : it.type === 'gold' ? '#ffd34d' : '#9be7ff', life: 1 });
          if (pts < 0) { shake = 0.3; flash = 0.35; vibrate(90); }
        }
        if (it.y > H + 60) it.dead = true;
      }
      items = items.filter((i) => !i.dead);
      floats.forEach((f) => { f.y -= 60 * dt; f.life -= dt * 1.4; });
      floats = floats.filter((f) => f.life > 0);
      flakes.forEach((f) => { f.y += f.v * dt; if (f.y > H) { f.y = -4; f.x = Math.random() * W; } });

      ctx.save();
      if (shake > 0) { ctx.translate((Math.random() - 0.5) * 14 * shake, (Math.random() - 0.5) * 14 * shake); shake -= dt; }
      const bg = ctx.createLinearGradient(0, 0, 0, H);
      bg.addColorStop(0, '#0c2238'); bg.addColorStop(1, '#03070d');
      ctx.fillStyle = bg; ctx.fillRect(-10, -10, W + 20, H + 20);
      ctx.fillStyle = 'rgba(200,235,255,.6)';
      flakes.forEach((f) => { ctx.beginPath(); ctx.arc(f.x, f.y, f.r, 0, 7); ctx.fill(); });
      for (const it of items) if (it.type === 'rock') drawRock(ctx, it); else drawCan(ctx, it.x, it.y, it.s, it.rot, it.type === 'gold');
      // cooler
      const cx0 = P.x - P.w / 2, cy0 = P.y - P.h / 2;
      const cg = ctx.createLinearGradient(0, cy0, 0, cy0 + P.h);
      cg.addColorStop(0, '#e6f7ff'); cg.addColorStop(1, '#58b6f0');
      ctx.shadowColor = '#7fdbff'; ctx.shadowBlur = 20;
      rrect(ctx, cx0, cy0, P.w, P.h, 9); ctx.fillStyle = cg; ctx.fill();
      ctx.shadowBlur = 0;
      ctx.fillStyle = '#ff5a00'; rrect(ctx, cx0, cy0, P.w, 9, 5); ctx.fill();
      ctx.fillStyle = '#0b2a40'; ctx.font = `900 ${Math.round(P.h * 0.42)}px Anton, Impact, sans-serif`;
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('ICE', P.x, cy0 + P.h * 0.62);
      floats.forEach((f) => {
        ctx.globalAlpha = Math.max(0, f.life); ctx.fillStyle = f.c;
        ctx.font = '900 24px Anton, Impact, sans-serif'; ctx.fillText(f.txt, f.x, f.y);
      });
      ctx.globalAlpha = 1;
      if (flash > 0) { ctx.fillStyle = `rgba(255,40,0,${flash})`; ctx.fillRect(-10, -10, W + 20, H + 20); flash -= dt; }
      ctx.restore();

      setHud({ t: Math.max(0, (DUR - elapsed) / 1000).toFixed(1), s: score });
      if (elapsed >= DUR) { doneRef.current(score, { label: `${score} نقطة` }); return; }
      raf = requestAnimationFrame(loop);
    }
    raf = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(raf);
      cv.removeEventListener('pointerdown', move); cv.removeEventListener('pointermove', move);
      removeEventListener('keydown', kd); removeEventListener('keyup', ku);
    };
  }, []);

  return (
    <div className="flex select-none flex-col items-center gap-3.5">
      <Hud time={hud.t} score={hud.s} unit="نقطة" />
      <div ref={boxRef} className="flex w-full justify-center">
        <canvas ref={cvRef} className="touch-none rounded-2xl shadow-[0_0_0_1px_rgba(127,219,255,.3),0_20px_50px_-20px_rgba(127,219,255,.5)]" />
      </div>
      <p className="m-0 text-sm text-muted">اسحب بإصبعك أو استخدم الأسهم ← → لتحريك الثلاجة</p>
    </div>
  );
}
