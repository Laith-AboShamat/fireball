/*
 * "صوّر العلبة واشحن طاقتك" — camera capture + client-side checks.
 * Placeholder verification only (perceptual hash against re-used photos, quality + colour heuristic).
 * Production: verify on the server with an image-recognition model + per-account rate limits.
 */
export async function startCamera(video) {
  if (!navigator.mediaDevices?.getUserMedia) throw new Error('unsupported');
  const stream = await navigator.mediaDevices.getUserMedia({
    video: { facingMode: { ideal: 'environment' }, width: { ideal: 1280 }, height: { ideal: 1280 } },
    audio: false,
  });
  video.srcObject = stream;
  await video.play();
  return stream;
}
export const stopCamera = (stream) => stream?.getTracks().forEach((t) => t.stop());

/** Center-square crop of a video/image into a 256px canvas. */
export function grab(src) {
  const sw = src.videoWidth || src.naturalWidth || src.width, sh = src.videoHeight || src.naturalHeight || src.height;
  const side = Math.min(sw, sh);
  const c = document.createElement('canvas');
  c.width = c.height = 256;
  c.getContext('2d').drawImage(src, (sw - side) / 2, (sh - side) / 2, side, side, 0, 0, 256, 256);
  return c;
}

export function fromFile(file) {
  return new Promise((res, rej) => {
    const img = new Image();
    img.onload = () => { res(grab(img)); URL.revokeObjectURL(img.src); };
    img.onerror = rej;
    img.src = URL.createObjectURL(file);
  });
}

function aHash(canvas) {
  const c = document.createElement('canvas');
  c.width = c.height = 8;
  const x = c.getContext('2d');
  x.drawImage(canvas, 0, 0, 8, 8);
  const d = x.getImageData(0, 0, 8, 8).data, g = [];
  for (let i = 0; i < d.length; i += 4) g.push(0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2]);
  const avg = g.reduce((a, b) => a + b, 0) / g.length;
  return g.map((v) => (v > avg ? '1' : '0')).join('');
}

export function analyze(canvas) {
  const c = document.createElement('canvas');
  c.width = c.height = 64;
  const x = c.getContext('2d');
  x.drawImage(canvas, 0, 0, 64, 64);
  const d = x.getImageData(0, 0, 64, 64).data;
  let sum = 0, sum2 = 0, warm = 0, n = 0;
  for (let i = 0; i < d.length; i += 4) {
    const r = d[i], g = d[i + 1], b = d[i + 2];
    const l = 0.299 * r + 0.587 * g + 0.114 * b;
    sum += l; sum2 += l * l; n++;
    if (r > 110 && r > g * 1.25 && r > b * 1.45) warm++;
  }
  const mean = sum / n, std = Math.sqrt(sum2 / n - mean * mean), warmRatio = warm / n;
  const hash = aHash(canvas);
  if (mean < 25) return { ok: false, hash, reason: 'الصورة معتمة كثير — جرّب بإضاءة أفضل.' };
  if (std < 14) return { ok: false, hash, reason: 'الصورة مش واضحة أو فاضية — قرّب العلبة من الكاميرا.' };
  if (warmRatio < 0.03) return { ok: false, hash, reason: 'ما قدرنا نتعرّف على علبة Fireball — خلّي العلبة بنص الإطار وواضحة.' };
  return { ok: true, hash };
}
