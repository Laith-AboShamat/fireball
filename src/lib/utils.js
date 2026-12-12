export const fmt = (n) => Number(n || 0).toLocaleString('en-US');
export const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

export function fmtClock(ms) {
  const s = Math.max(0, Math.floor(ms / 1000));
  const d = Math.floor(s / 86400), h = Math.floor((s % 86400) / 3600), m = Math.floor((s % 3600) / 60), sec = s % 60;
  const p = (n) => String(n).padStart(2, '0');
  return d > 0 ? `${d}d ${p(h)}:${p(m)}:${p(sec)}` : h > 0 ? `${p(h)}:${p(m)}:${p(sec)}` : `${p(m)}:${p(sec)}`;
}

export function vibrate(ms) {
  try { navigator.vibrate && navigator.vibrate(ms); } catch { /* not supported */ }
}

/** Fire-particle burst at screen coordinates (DOM, outside React for speed). */
export function emberBurst(x, y, n = 18, colors = ['#ff3d00', '#ff7a00', '#ffc300', '#fff1a8']) {
  for (let i = 0; i < n; i++) {
    const p = document.createElement('span');
    p.className = 'burst';
    const a = Math.random() * Math.PI * 2, d = 40 + Math.random() * 110;
    p.style.left = x + 'px';
    p.style.top = y + 'px';
    p.style.background = colors[i % colors.length];
    p.style.boxShadow = `0 0 10px ${colors[i % colors.length]}`;
    p.style.setProperty('--dx', Math.cos(a) * d + 'px');
    p.style.setProperty('--dy', Math.sin(a) * d - 40 + 'px');
    document.body.appendChild(p);
    setTimeout(() => p.remove(), 900);
  }
}
export const centerBurst = (n = 40) => emberBurst(innerWidth / 2, innerHeight / 2, n);

export const cx = (...c) => c.filter(Boolean).join(' ');
