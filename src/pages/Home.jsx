import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Button, Can, Card, GamesGrid, PrizeCards, RankLadder, SectionHead } from '../components/ui.jsx';
import { usePlayer, useNow } from '../lib/hooks.js';
import { CFG, attemptsLeft, weekDeadline } from '../lib/store.js';
import { HERO_PHOTO, getPosters } from '../lib/assets.js';
import { fmt, fmtClock } from '../lib/utils.js';

const TICKER = ['#GETFIREDUP', 'FIREBALL', 'ولّع طاقتك', 'BORN FROM FIRE'];
const CITIES = ['رام الله والبيرة', 'نابلس', 'الخليل', 'جنين', 'بيت لحم', 'طولكرم', 'قلقيلية', 'أريحا'];
const STEPS = [
  ['اكتب اسمك', 'بدون تسجيل معقّد — اسمك أو لقبك وبتبلّش فوراً.'],
  ['العب واجمع نقاط', `${CFG.DAILY_FREE} محاولات مجانية كل يوم + لفّة عجلة الحظ.`],
  ['صوّر العلبة', 'محاولات إضافية ومضاعف ×2 لتسبق الكل.'],
  ['تصدّر واربح', 'أول 3 كل خميس بيربحوا كراتين Fireball ورصيد.'],
];

function HeroVisual() {
  const [photoOk, setPhotoOk] = useState(true);
  const badge = 'absolute z-2 rounded-full border bg-[#140805]/85 px-3.5 py-1.5 text-sm font-extrabold animate-float-slow';
  return (
    <div className="relative order-first grid h-[380px] place-items-center md:order-none md:h-[clamp(380px,48vw,540px)]">
      {photoOk ? (
        <img src={HERO_PHOTO} alt="علبة Fireball Energy Drink" fetchPriority="high" onError={() => setPhotoOk(false)}
          className="hero-photo-mask relative h-full w-auto max-w-full animate-hero-glow rounded-[28px] object-cover shadow-[0_30px_80px_-20px_rgba(255,70,0,.65),0_0_0_1px_rgba(255,120,40,.25)]" />
      ) : (
        <>
          <div className="absolute aspect-square w-[70%] animate-pulse-soft rounded-full bg-[radial-gradient(circle,rgba(255,100,0,.45),rgba(255,40,0,.1)_50%,transparent_70%)]" />
          <div className="hero-ring absolute aspect-square w-[78%] animate-spin-slow rounded-full blur-[2px]" />
          <div className="relative w-[clamp(110px,13vw,160px)] animate-float drop-shadow-[0_0_40px_rgba(255,90,0,.5)]"><Can /></div>
        </>
      )}
      <span className={`${badge} top-[18%] right-[4%] border-fire2 shadow-[0_0_24px_rgba(255,90,0,.35)]`}>×2 نقاط</span>
      <span className={`${badge} bottom-[20%] left-[2%] border-ice shadow-[0_0_24px_rgba(127,219,255,.3)] [animation-delay:-2s]`}>+5 محاولات</span>
    </div>
  );
}

export default function Home() {
  const p = usePlayer();
  const now = useNow(1000);
  const posters = getPosters();

  return (
    <>
      {/* HERO */}
      <section className="grid items-center gap-7.5 pt-5 pb-7.5 text-center md:grid-cols-[1.15fr_.85fr] md:pt-[clamp(30px,6vw,70px)] md:text-right">
        <div>
          <span className="kicker">IGNITE THE CORE • BORN FROM FIRE</span>
          <h1 className="mt-2.5 mb-3.5 font-display text-[clamp(3rem,8vw,6.2rem)] leading-[1.05] font-normal">
            Fireball..<br />
            <em className="text-fire-v not-italic drop-shadow-[0_6px_30px_rgba(255,80,0,.45)]">ولّع طاقتك!</em>
          </h1>
          <p className="mx-auto max-w-[560px] text-lg text-[#e9d8cb] md:mx-0 [&_b]:text-fire3">
            ألعاب سريعة 10–15 ثانية، نقاط، رتب نارية وجوائز كل أسبوع. صوّر علبتك واحصل على <b>محاولات إضافية</b> و<b>مضاعف نقاط ×2</b>.
          </p>
          <div className="my-6 flex flex-wrap justify-center gap-3 md:justify-start">
            <Button to="/arcade" size="lg">{p.name ? 'كمّل اللعب' : 'ابدأ اللعب الآن'} 🔥</Button>
            <Button to="/scan" size="lg" variant="ghost">📸 صوّر العلبة</Button>
          </div>
          <div className="flex flex-wrap justify-center gap-3.5 md:justify-start">
            {[[attemptsLeft(), 'محاولات اليوم'], [fmt(p.points), 'نقاطك'], [fmtClock(weekDeadline() - now), 'تنتهي الجولة الأسبوعية']].map(([v, l]) => (
              <Card key={l} className="flex-1 rounded-2xl px-4 py-2.5 md:min-w-27.5 md:flex-none">
                <b dir="ltr" className="block text-center font-en text-xl tracking-wide text-fire3 md:text-right md:text-2xl">{v}</b>
                <span className="text-xs text-muted">{l}</span>
              </Card>
            ))}
          </div>
        </div>
        <HeroVisual />
      </section>

      {/* TICKER */}
      <div dir="ltr" className="-mx-[clamp(16px,4vw,40px)] my-2.5 -rotate-[1.5deg] overflow-hidden whitespace-nowrap bg-fire py-2.5 text-[#160400] shadow-[0_10px_40px_-10px_rgba(255,70,0,.7)]">
        <div className="inline-flex animate-marquee gap-6.5 font-en text-[1.4rem] tracking-wide">
          {Array.from({ length: 6 }).flatMap((_, k) => TICKER.flatMap((t, i) => [
            <span key={`${k}${i}`} className={t === 'ولّع طاقتك' ? 'font-display tracking-normal' : ''}>{t}</span>,
            <span key={`${k}${i}d`}>•</span>,
          ]))}
        </div>
      </div>

      {/* PRODUCT GALLERY */}
      {posters.length > 0 && (
        <section className="pt-[clamp(36px,6vw,64px)]">
          <SectionHead en="GET FIRED UP" title="Fireball.. نار من جوّا">مشروب الطاقة بالجينسنغ والكافيين — بارد من برّا، نار من جوّا.</SectionHead>
          <div className="grid auto-cols-[72%] grid-flow-col gap-4 overflow-x-auto pb-2 snap-x snap-mandatory md:auto-cols-auto md:grid-flow-row md:grid-cols-[repeat(auto-fit,minmax(210px,1fr))]">
            {posters.map((src) => (
              <figure key={src} className="m-0 aspect-4/5 snap-center overflow-hidden rounded-[18px] border border-line bg-black transition duration-300 hover:-translate-y-1.5 hover:-rotate-[.5deg] hover:shadow-[0_24px_50px_-20px_rgba(255,80,0,.8)]">
                <img src={src} alt="Fireball Energy Drink" loading="lazy" className="block size-full object-cover" />
              </figure>
            ))}
          </div>
        </section>
      )}

      {/* ARCADE */}
      <section className="pt-[clamp(36px,6vw,64px)]">
        <SectionHead en="MINI ARCADE" title="باقة الألعاب السريعة">أربع ألعاب قصيرة، سهلة وممتعة وبتنلعب مرة ورا مرة.</SectionHead>
        <GamesGrid />
      </section>

      {/* SCAN BANNER */}
      <section className="pt-[clamp(36px,6vw,64px)]">
        <Link to="/scan" className="grid w-full items-center gap-5 overflow-hidden rounded-[26px] border border-fire2/40 bg-[radial-gradient(600px_300px_at_10%_50%,rgba(255,120,0,.25),transparent_60%),linear-gradient(135deg,#2a0f07,#140806)] p-[clamp(22px,4vw,40px)] text-center text-ink no-underline md:grid-cols-[1.4fr_.6fr] md:text-right">
          <div>
            <span className="kicker">CHARGE YOUR ENERGY</span>
            <h2 className="my-1 font-display text-[clamp(1.8rem,4vw,2.7rem)] font-normal">صوّر العلبة واشحن طاقتك ⚡</h2>
            <p className="text-[#e8d4c6] [&_b]:text-fire3">
              افتح الكاميرا من الموقع وصوّر علبة Fireball الحقيقية: <b>+{CFG.SCAN_ATTEMPTS} محاولات</b> فوراً و<b>مضاعف ×2</b> لمدة {CFG.SCAN_BOOST_MIN} دقيقة.
            </p>
            <span className="mt-2 inline-flex rounded-full bg-fire px-5.5 py-2.5 font-extrabold text-[#1a0500]">افتح الكاميرا 📸</span>
          </div>
          <div className="hidden place-items-center md:grid">
            <div className="relative w-30 overflow-hidden rounded-[18px] border-2 border-dashed border-[#ffc878]/50 px-7.5 py-3.5">
              <Can />
              <i className="absolute inset-x-0 top-0 h-[3px] animate-scanline bg-linear-to-r from-transparent via-fire3 to-transparent shadow-[0_0_18px_var(--color-fire2)]" />
            </div>
          </div>
        </Link>
      </section>

      {/* HOW IT WORKS */}
      <section className="pt-[clamp(36px,6vw,64px)]">
        <SectionHead en="HOW IT WORKS" title="كيف بتلعب؟" />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {STEPS.map(([t, d], i) => (
            <Card key={t} className="p-5.5">
              <b className="text-fire font-en text-[2.6rem] leading-none">{i + 1}</b>
              <h3 className="mt-2 mb-1 text-lg font-bold">{t}</h3>
              <p className="m-0 text-sm text-muted">{d}</p>
            </Card>
          ))}
        </div>
      </section>

      {/* RANKS */}
      <section className="pt-[clamp(36px,6vw,64px)]">
        <SectionHead en="FIRE RANKS" title="الرتب النارية">كل ما زادت نقاطك بتطلع رتبتك وبتبيّن جنب اسمك بلوحة الصدارة.</SectionHead>
        <RankLadder />
      </section>

      {/* PRIZES */}
      <section className="pt-[clamp(36px,6vw,64px)]">
        <SectionHead en="REWARDS" title="الجوائز" />
        <PrizeCards />
        <div className="text-center"><Button to="/leaderboard" variant="ghost">شوف لوحة الصدارة 🏆</Button></div>
      </section>

      {/* WHERE TO BUY */}
      <section className="pt-[clamp(36px,6vw,64px)]">
        <SectionHead en="STREET" title="وين تلاقي Fireball؟">متوفّر بالسوبرماركتات والمحلات — اطلبه مبرّد!</SectionHead>
        <div className="flex flex-wrap justify-center gap-2.5">
          {CITIES.map((c) => <span key={c} className="rounded-full border border-line bg-panel px-4 py-2">📍 {c}</span>)}
        </div>
        <p className="mt-3 text-center text-sm text-muted">خريطة نقاط البيع التفصيلية قريباً.</p>
      </section>
    </>
  );
}
