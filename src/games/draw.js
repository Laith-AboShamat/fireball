/* Canvas drawing helpers shared by Ice Hunter and the wheel. */
import { getProductPhoto } from '../lib/assets.js';
import { WHEEL } from './config.js';

export function rrect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
}

/** Real can photo (or drawn fallback). Gold cans get a golden tint + glow. */
export function drawCan(ctx, x, y, w, rot, gold) {
  ctx.save();
  ctx.translate(x, y); ctx.rotate(rot);
  const photo = getProductPhoto();
  if (photo) {
    const ph = w * (photo.naturalHeight / photo.naturalWidth);
    ctx.shadowColor = gold ? '#ffcc33' : '#7fdbff'; ctx.shadowBlur = gold ? 28 : 12;
    ctx.drawImage(photo, -w / 2, -ph / 2, w, ph);
    if (gold) { ctx.globalCompositeOperation = 'source-atop'; ctx.shadowBlur = 0; ctx.fillStyle = 'rgba(255,190,0,.45)'; ctx.fillRect(-w / 2, -ph / 2, w, ph); }
    ctx.restore();
    return;
  }
  const h = w * 2.6;
  const g = ctx.createLinearGradient(-w / 2, 0, w / 2, 0);
  if (gold) { g.addColorStop(0, '#6b3f00'); g.addColorStop(0.35, '#ffd96b'); g.addColorStop(0.6, '#ffb300'); g.addColorStop(1, '#5a3300'); ctx.shadowColor = '#ffcc33'; ctx.shadowBlur = 18; }
  else { g.addColorStop(0, '#030303'); g.addColorStop(0.3, '#3a3a3a'); g.addColorStop(0.5, '#111'); g.addColorStop(1, '#222'); }
  rrect(ctx, -w / 2, -h / 2, w, h, w * 0.12); ctx.fillStyle = g; ctx.fill();
  ctx.shadowBlur = 0;
  ctx.fillStyle = '#d9d9d9';
  rrect(ctx, -w / 2, -h / 2, w, h * 0.05, w * 0.1); ctx.fill();
  rrect(ctx, -w / 2, h / 2 - h * 0.045, w, h * 0.045, w * 0.1); ctx.fill();
  ctx.rotate(-Math.PI / 2);
  ctx.textBaseline = 'middle'; ctx.textAlign = 'center';
  ctx.font = `${Math.round(w * 0.56)}px Anton, Impact, sans-serif`;
  ctx.fillStyle = gold ? '#3a1d00' : '#ff7a00';
  ctx.fillText('FIREBALL', 0, 0);
  ctx.restore();
}

export function drawRock(ctx, it) {
  ctx.save();
  ctx.translate(it.x, it.y); ctx.rotate(it.rot);
  const r = it.s / 2;
  ctx.beginPath();
  it.shape.forEach((k, i) => {
    const a = (i / it.shape.length) * Math.PI * 2;
    const px = Math.cos(a) * r * k, py = Math.sin(a) * r * k;
    if (i) ctx.lineTo(px, py); else ctx.moveTo(px, py);
  });
  ctx.closePath();
  const g = ctx.createRadialGradient(-r * 0.3, -r * 0.3, 2, 0, 0, r);
  g.addColorStop(0, '#5a4a44'); g.addColorStop(1, '#1a1210');
  ctx.fillStyle = g; ctx.shadowColor = '#ff3d00'; ctx.shadowBlur = 12; ctx.fill();
  ctx.shadowBlur = 0;
  ctx.strokeStyle = '#ff6a00'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(-r * 0.5, -r * 0.1); ctx.lineTo(0, r * 0.1); ctx.lineTo(r * 0.2, -r * 0.4); ctx.moveTo(0, r * 0.1); ctx.lineTo(r * 0.1, r * 0.5); ctx.stroke();
  ctx.restore();
}

export function drawWheel(canvas) {
  const size = 520, dpr = Math.min(2, devicePixelRatio || 1);
  canvas.width = canvas.height = size * dpr;
  const ctx = canvas.getContext('2d');
  ctx.scale(dpr, dpr);
  const c = size / 2, r = c - 8, seg = (Math.PI * 2) / WHEEL.length;
  WHEEL.forEach((p, i) => {
    const a0 = -Math.PI / 2 + i * seg, a1 = a0 + seg;
    ctx.beginPath(); ctx.moveTo(c, c); ctx.arc(c, c, r, a0, a1); ctx.closePath();
    ctx.fillStyle = p.c; ctx.fill();
    ctx.strokeStyle = 'rgba(255,190,90,.35)'; ctx.lineWidth = 2; ctx.stroke();
    ctx.save();
    const mid = a0 + seg / 2, flip = Math.cos(mid) < -0.01;
    ctx.translate(c, c); ctx.rotate(flip ? mid + Math.PI : mid);
    ctx.textAlign = flip ? 'left' : 'right'; ctx.textBaseline = 'middle';
    ctx.fillStyle = ['#ffc300', '#ff8a00'].includes(p.c) ? '#1a0703' : '#fff2e0';
    ctx.font = '800 24px Cairo, sans-serif';
    ctx.fillText(p.label, flip ? -(r - 22) : r - 22, 0);
    ctx.restore();
  });
  ctx.beginPath(); ctx.arc(c, c, r, 0, Math.PI * 2); ctx.lineWidth = 8; ctx.strokeStyle = '#ff7a00'; ctx.stroke();
  for (let i = 0; i < 24; i++) {
    const a = (i / 24) * Math.PI * 2;
    ctx.beginPath(); ctx.arc(c + Math.cos(a) * (r - 1), c + Math.sin(a) * (r - 1), 4, 0, 7);
    ctx.fillStyle = i % 2 ? '#ffe08a' : '#fff'; ctx.fill();
  }
}
