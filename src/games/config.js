export const GAMES = {
  tap: {
    id: 'tap', name: 'فجّر العلبة', en: 'TAP RUSH', icon: '💥', dur: '10 ثواني', unit: 'ضغطة',
    desc: 'اضغط على العلبة بأسرع ما يمكن خلال 10 ثواني لتوليد طاقة النار.',
    rules: ['كل ضغطة = نقطة واحدة', 'عندك 10 ثواني بس', 'عدّاد الحرارة بيوريك قديش قربت من الانفجار'],
  },
  ice: {
    id: 'ice', name: 'صيّاد الثلج', en: 'ICE HUNTER', icon: '🧊', dur: '15 ثانية', unit: 'نقطة',
    desc: 'التقط علب Fireball المثلّجة وتفادى الصخور البركانية — السرعة بتزيد كل ثانية!',
    rules: ['علبة مثلّجة = 10 نقاط', 'العلبة الذهبية = 30 نقطة', 'صخرة بركانية = خصم 20 نقطة'],
  },
  stop: {
    id: 'stop', name: 'إيقاف النار', en: 'STOP AT 10.00', icon: '⏱️', dur: '3 جولات', unit: 'نقطة',
    desc: 'أوقف العدّاد على 10.00 بالضبط. كل ما كنت أدق، كل ما زادت نقاطك.',
    rules: ['10.00 بالضبط = 250 نقطة', 'الرقم بيختفي بالجولة 2 و 3', '3 جولات بكل محاولة'],
  },
  wheel: {
    id: 'wheel', name: 'عجلة الحظ اليومية', en: 'DAILY SPIN', icon: '🎡', dur: 'لفّة يومياً',
    desc: 'لفّة مجانية كل يوم: نقاط، محاولات إضافية، مضاعف ×2 أو رصيد اتصال.',
  },
};

export const WHEEL = [
  { label: '25 نقطة', type: 'pts', v: 25, w: 22, c: '#ff5a00' },
  { label: '+1 محاولة', type: 'att', v: 1, w: 18, c: '#1d0b07' },
  { label: '50 نقطة', type: 'pts', v: 50, w: 16, c: '#ff8a00' },
  { label: '×2 ربع ساعة', type: 'boost', v: 15, w: 10, c: '#2b0e08' },
  { label: '100 نقطة', type: 'pts', v: 100, w: 8, c: '#ff3d00' },
  { label: '+3 محاولات', type: 'att', v: 3, w: 8, c: '#1d0b07' },
  { label: 'رصيد 5₪', type: 'voucher', v: 5, w: 2, c: '#ffc300' },
  { label: 'حظ أوفر', type: 'none', w: 16, c: '#2b0e08' },
];

export function pickWheelPrize() {
  const total = WHEEL.reduce((a, p) => a + p.w, 0);
  let r = Math.random() * total;
  for (let i = 0; i < WHEEL.length; i++) { r -= WHEEL[i].w; if (r < 0) return i; }
  return 0;
}
