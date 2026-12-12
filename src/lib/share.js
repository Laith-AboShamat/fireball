/* Score card image (canvas) + share / challenge links. */
import { fmt } from './utils.js';
import { getProductPhoto } from './assets.js';
import { canSvgString } from './canSvg.js';

const baseUrl = () => location.href.split('#')[0];
export const challengeLink = (game, raw, name) =>
  `${baseUrl()}#/challenge/${game}/${raw}/${encodeURIComponent(name || 'لاعب')}`;

function svgImage(svg) {
  return new Promise((res) => {
    const img = new Image();
    img.onload = () => res(img);
    img.onerror = () => res(null);
    img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg.replace('<svg ', '<svg width="200" height="600" '));
  });
}

export async function renderCard({ name, rank, gameName, value, unit, points }) {
  try { await document.fonts.ready; } catch { /* ignore */ }
  const W = 1080, H = 1920;
  const c = document.createElement('canvas');
  c.width = W; c.height = H;
  const x = c.getContext('2d');

  const bg = x.createLinearGradient(0, 0, 0, H);
  bg.addColorStop(0, '#1d0805'); bg.addColorStop(0.55, '#0b0403'); bg.addColorStop(1, '#030101');
  x.fillStyle = bg; x.fillRect(0, 0, W, H);
  const glow = x.createRadialGradient(W / 2, 760, 40, W / 2, 760, 620);
  glow.addColorStop(0, 'rgba(255,110,0,.55)'); glow.addColorStop(1, 'rgba(255,60,0,0)');
  x.fillStyle = glow; x.fillRect(0, 0, W, H);
  for (let i = 0; i < 90; i++) {
    x.fillStyle = ['#ff3d00', '#ff8a00', '#ffc300'][i % 3];
    x.globalAlpha = Math.random() * 0.7 + 0.2;
    x.beginPath(); x.arc(Math.random() * W, Math.random() * H, Math.random() * 5 + 1, 0, 7); x.fill();
  }
  x.globalAlpha = 1;
  x.strokeStyle = 'rgba(255,120,0,.07)'; x.lineWidth = 30;
  for (let i = -H; i < W; i += 120) { x.beginPath(); x.moveTo(i, H); x.lineTo(i + H, 0); x.stroke(); }

  x.textAlign = 'center'; x.textBaseline = 'middle';
  const tg = x.createLinearGradient(0, 140, 0, 300);
  tg.addColorStop(0, '#ffd000'); tg.addColorStop(1, '#ff3d00');
  x.fillStyle = tg; x.font = '150px Anton, Impact, sans-serif';
  x.fillText('FIREBALL', W / 2, 220);
  x.direction = 'rtl';
  x.fillStyle = '#fff'; x.font = '84px Lalezar, Cairo, sans-serif';
  x.fillText('ولّع طاقتك!', W / 2, 360);

  const photo = getProductPhoto();
  const img = photo || (await svgImage(canSvgString()));
  if (img) {
    const ch = 660, cw = photo ? (ch * photo.naturalWidth) / photo.naturalHeight : ch / 3;
    x.save(); x.shadowColor = '#ff5a00'; x.shadowBlur = 90;
    x.translate(W / 2, 765); x.rotate(photo ? 0 : -0.1);
    x.drawImage(img, -cw / 2, -ch / 2, cw, ch);
    x.restore();
  }

  x.fillStyle = 'rgba(0,0,0,.55)';
  x.strokeStyle = 'rgba(255,122,0,.6)'; x.lineWidth = 4;
  const px = 90, py = 1140, pw = W - 180, ph = 600;
  x.beginPath(); x.roundRect(px, py, pw, ph, 40); x.fill(); x.stroke();

  x.fillStyle = '#fff'; x.font = '900 88px Cairo, sans-serif';
  x.fillText(name, W / 2, py + 95);
  x.fillStyle = rank.color; x.font = '800 54px Cairo, sans-serif';
  x.fillText(`${rank.icon} ${rank.name}`, W / 2, py + 190);
  x.fillStyle = '#ffb27a'; x.font = '700 48px Cairo, sans-serif';
  x.fillText(gameName, W / 2, py + 280);
  const sg = x.createLinearGradient(0, py + 320, 0, py + 520);
  sg.addColorStop(0, '#fff3b0'); sg.addColorStop(1, '#ff7a00');
  x.fillStyle = sg; x.font = '220px Anton, Impact, sans-serif';
  x.direction = 'ltr';
  x.fillText(String(value), W / 2, py + 420);
  x.direction = 'rtl';
  x.fillStyle = '#fff'; x.font = '700 44px Cairo, sans-serif';
  x.fillText(unit + (points ? `  •  ${fmt(points)} نقطة إجمالي` : ''), W / 2, py + 545);

  x.fillStyle = '#ffc300'; x.font = '76px Lalezar, Cairo, sans-serif';
  x.fillText('اكسر رقمي إذا بتقدر 🔥', W / 2, 1810);
  x.direction = 'ltr';
  x.fillStyle = 'rgba(255,255,255,.6)'; x.font = '700 34px Cairo, sans-serif';
  x.fillText('#GETFIREDUP', W / 2, 1880);
  return c;
}

const toBlob = (canvas) => new Promise((res) => canvas.toBlob(res, 'image/png'));

export async function nativeShare(canvas, text, url) {
  const blob = await toBlob(canvas);
  const file = new File([blob], 'fireball-score.png', { type: 'image/png' });
  if (navigator.canShare?.({ files: [file] })) { await navigator.share({ files: [file], text: text + '\n' + url }); return true; }
  if (navigator.share) { await navigator.share({ text, url }); return true; }
  return false;
}

export function download(canvas) {
  const a = document.createElement('a');
  a.href = canvas.toDataURL('image/png');
  a.download = 'fireball-score.png';
  a.click();
}

export async function copy(text) {
  try { await navigator.clipboard.writeText(text); return true; }
  catch {
    const t = document.createElement('textarea'); t.value = text; document.body.appendChild(t); t.select();
    const ok = document.execCommand('copy'); t.remove(); return ok;
  }
}

export const whatsapp = (text) => `https://wa.me/?text=${encodeURIComponent(text)}`;
export const facebook = (url) => `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`;
