/*
 * Player state — frontend only (localStorage).
 * When a backend exists, swap load/save + leaderboard() for API calls; components only use these exports.
 * React components subscribe with usePlayer() (see hooks.js).
 */
import { clamp } from './utils.js';

const KEY = 'fireball.player.v1';
export const CFG = {
  DAILY_FREE: 5,
  SCAN_ATTEMPTS: 5,
  SCAN_BOOST_MIN: 30,
  MAX_SCANS_PER_DAY: 2,
  DUP_HAMMING: 6,
};

export const RANKS = [
  { id: 'spark', name: 'شرارة', min: 0, icon: '✨', color: '#ffd166' },
  { id: 'flame', name: 'لهيب', min: 500, icon: '🔥', color: '#ff8a00' },
  { id: 'ember', name: 'جمرة', min: 1500, icon: '☄️', color: '#ff4500' },
  { id: 'volcano', name: 'بركان فايربول', min: 4000, icon: '🌋', color: '#ff1e3c' },
];

const pad = (n) => String(n).padStart(2, '0');
const dayKey = (d = new Date()) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

/** Weekly round closes every Thursday 20:00 local time. */
export function weekDeadline(now = new Date()) {
  const d = new Date(now);
  d.setHours(20, 0, 0, 0);
  d.setDate(d.getDate() + ((4 - d.getDay() + 7) % 7));
  if (d <= now) d.setDate(d.getDate() + 7);
  return d;
}
const weekKey = () => dayKey(weekDeadline());

function fresh() {
  return {
    id: 'p' + Math.random().toString(36).slice(2, 10),
    name: null,
    createdAt: Date.now(),
    points: 0,
    week: { key: weekKey(), points: 0 },
    best: { tap: 0, ice: 0, stop: 0 },
    plays: 0,
    day: { key: dayKey(), used: 0, bonus: 0, scans: 0, wheel: false },
    boostUntil: 0,
    scanHashes: [],
    vouchers: [],
    history: [],
  };
}
function load() {
  try {
    const raw = JSON.parse(localStorage.getItem(KEY));
    if (raw && raw.id) return Object.assign(fresh(), raw);
  } catch { /* corrupt → fresh */ }
  return fresh();
}

let s = load();
let version = 0;
const listeners = new Set();
export const subscribe = (fn) => { listeners.add(fn); return () => listeners.delete(fn); };
export const getVersion = () => version;
function save() {
  localStorage.setItem(KEY, JSON.stringify(s));
  version++;
  listeners.forEach((fn) => fn());
}

/** Reset daily/weekly counters when the period changes (silent: safe to call during render). */
function roll() {
  const dk = dayKey(), wk = weekKey();
  let changed = false;
  if (s.day.key !== dk) { s.day = { key: dk, used: 0, bonus: 0, scans: 0, wheel: false }; changed = true; }
  if (s.week.key !== wk) { s.week = { key: wk, points: 0 }; changed = true; }
  if (changed) localStorage.setItem(KEY, JSON.stringify(s));
}

export const getPlayer = () => { roll(); return s; };

export const rankOf = (p) => [...RANKS].reverse().find((r) => p >= r.min);
export const nextRank = (p) => RANKS.find((r) => r.min > p) || null;
export function rankProgress(p) {
  const cur = rankOf(p), nxt = nextRank(p);
  if (!nxt) return { cur, nxt, pct: 100, need: 0 };
  return { cur, nxt, pct: Math.round(((p - cur.min) / (nxt.min - cur.min)) * 100), need: nxt.min - p };
}

export const attemptsTotal = () => { roll(); return CFG.DAILY_FREE + s.day.bonus; };
export const attemptsLeft = () => Math.max(0, attemptsTotal() - s.day.used);
export function useAttempt() {
  if (attemptsLeft() <= 0) return false;
  s.day.used++; save(); return true;
}
export function addAttempts(n) { roll(); s.day.bonus += n; save(); }

export const boostLeft = () => Math.max(0, s.boostUntil - Date.now());
export const boostActive = () => boostLeft() > 0;
export function addBoost(min) { s.boostUntil = Math.max(Date.now(), s.boostUntil) + min * 60000; save(); }

export function addPoints(n) {
  roll();
  const before = rankOf(s.points);
  s.points += n;
  s.week.points += n;
  const after = rankOf(s.points);
  save();
  return after.id !== before.id ? after : null;
}

export function submitScore(game, raw) {
  const mult = boostActive() ? 2 : 1;
  const pts = Math.max(0, Math.round(raw * mult));
  const newBest = raw > (s.best[game] || 0);
  if (newBest) s.best[game] = raw;
  s.plays++;
  s.history = [{ game, raw, pts, mult, t: Date.now() }, ...s.history].slice(0, 25);
  const rankUp = addPoints(pts);
  return { raw, pts, mult, newBest, rankUp };
}

export const canSpin = () => { roll(); return !s.day.wheel; };
export function markSpin() { s.day.wheel = true; save(); }
export function addVoucher(v) {
  const code = 'FB-' + v + '-' + Math.random().toString(36).slice(2, 8).toUpperCase();
  s.vouchers = [{ code, value: v, t: Date.now(), status: 'بانتظار التحقق' }, ...s.vouchers];
  save();
  return code;
}

export const scansLeft = () => { roll(); return Math.max(0, CFG.MAX_SCANS_PER_DAY - s.day.scans); };
const hamming = (a, b) => { let d = 0; for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) d++; return d; };
export const isDuplicate = (hash) => s.scanHashes.some((h) => hamming(h.h, hash) <= CFG.DUP_HAMMING);
export function registerScan(hash) {
  roll();
  s.scanHashes = [...s.scanHashes, { h: hash, t: Date.now() }].slice(-200);
  s.day.scans++;
  s.day.bonus += CFG.SCAN_ATTEMPTS;
  s.boostUntil = Math.max(Date.now(), s.boostUntil) + CFG.SCAN_BOOST_MIN * 60000;
  save();
}

export function setName(name) { s.name = name.trim().slice(0, 18); save(); }
export function reset() { localStorage.removeItem(KEY); s = fresh(); save(); }

/* ---- Leaderboard: simulated players until the backend exists ---- */
const BOTS = ['ليث_الخليل', 'نار نابلس', 'سلمى.ف', 'محمود 🔥', 'ياسمين', 'قصي_رام الله', 'The Flash', 'عمر الحلو', 'رهف', 'أسد جنين', 'دينا', 'كرم 77', 'أبو العبد', 'حمودي', 'لين', 'ابن البلد', 'ميرا', 'زيد', 'شهد', 'طارق_بيت لحم', 'جود', 'Speedy', 'نور', 'أحمد الطولكرمي'];
function seeded(seed) {
  let h = 1779033703 ^ seed.length;
  for (let i = 0; i < seed.length; i++) { h = Math.imul(h ^ seed.charCodeAt(i), 3432918353); h = (h << 13) | (h >>> 19); }
  return () => { h = Math.imul(h ^ (h >>> 16), 2246822507); h = Math.imul(h ^ (h >>> 13), 3266489909); return ((h ^= h >>> 16) >>> 0) / 4294967296; };
}
export function leaderboard() {
  roll();
  const rand = seeded(s.week.key);
  const progress = clamp(1 - (weekDeadline().getTime() - Date.now()) / (7 * 86400000), 0.04, 1);
  const rows = BOTS.map((name, i) => {
    const base = 400 + Math.pow(rand(), 1.7) * 4300;
    const pace = 0.8 + rand() * 0.4;
    const weekly = Math.round(base * Math.pow(progress, 0.85) * pace);
    const total = weekly + Math.round(rand() * 7000);
    return { id: 'b' + i, name, weekly, total };
  });
  rows.push({ id: s.id, name: s.name || 'أنت', weekly: s.week.points, total: s.points, me: true });
  rows.sort((a, b) => b.weekly - a.weekly || (a.me ? -1 : 1));
  return rows.map((r, i) => ({ ...r, pos: i + 1, rank: rankOf(r.total) }));
}

/* ---- 1v1 challenge (per browser session) ---- */
const CH_KEY = 'fireball.challenge';
export function getChallenge(game) {
  try {
    const c = JSON.parse(sessionStorage.getItem(CH_KEY));
    return c && (!game || c.g === game) ? c : null;
  } catch { return null; }
}
export const setChallenge = (c) => sessionStorage.setItem(CH_KEY, JSON.stringify(c));
export const clearChallenge = () => sessionStorage.removeItem(CH_KEY);
