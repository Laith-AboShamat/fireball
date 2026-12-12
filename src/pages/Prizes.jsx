import { PrizeCards, RankBar, SectionHead } from '../components/ui.jsx';
import { usePlayer } from '../lib/hooks.js';
import { CFG, RANKS } from '../lib/store.js';
import { fmt, cx } from '../lib/utils.js';

const TERMS = [
  'الجولة الأسبوعية بتسكّر كل خميس الساعة 8:00 مساءً، وبتنعلن أسماء الفائزين على صفحاتنا.',
  'الترتيب حسب صافي نقاط الأسبوع لكل اللاعبين بدون تقسيمات جغرافية.',
  `كل لاعب عنده ${CFG.DAILY_FREE} محاولات مجانية يومياً + لفّة عجلة حظ وحدة.`,
  `تصوير العلبة: حد أقصى ${CFG.MAX_SCANS_PER_DAY} مرات يومياً، ونفس الصورة ما بتنقبل مرتين.`,
  'أي محاولة تحايل أو استخدام برامج آلية بتلغي النقاط والجوائز.',
  'تسليم الجوائز بيتم بعد التحقق من هوية الفائز عبر صفحاتنا الرسمية.',
];

export default function Prizes() {
  const p = usePlayer();
  const eligible = p.points >= RANKS[2].min;
  return (
    <section className="pt-[clamp(36px,6vw,64px)]">
      <SectionHead en="REWARDS" title="الجوائز والمسابقات">جوائز بسيطة وقوية — كل أسبوع وكل يوم وكل شهر.</SectionHead>
      <PrizeCards />
      <div className={cx('mb-7.5 rounded-[18px] p-5.5', eligible ? 'border border-ok bg-linear-160 from-ok/10 to-panel to-60%' : 'border border-dashed border-fire2 bg-panel')}>
        <h3 className="m-0 text-lg font-bold">{eligible ? '✅ إنت مؤهّل لسحب الشهر الكبير!' : '🔒 سحب الشهر: لسّا مش مؤهّل'}</h3>
        <p className="[&_b]:text-fire3">
          {eligible ? 'اسمك داخل السحب العشوائي آخر الشهر. كمّل لعب لتحافظ على مركزك بالصدارة.' : <>وصّل رتبة <b>جمرة ☄️</b> ({fmt(RANKS[2].min)} نقطة) لتدخل السحب.</>}
        </p>
        <RankBar />
      </div>
      <SectionHead en="TERMS" title="الشروط باختصار" />
      <ul className="ps-5 text-[#e2d1c4]">{TERMS.map((t) => <li key={t} className="mb-2">{t}</li>)}</ul>
    </section>
  );
}
