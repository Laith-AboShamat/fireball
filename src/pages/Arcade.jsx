import { GamesGrid, RankBar, SectionHead } from '../components/ui.jsx';
import { usePlayer } from '../lib/hooks.js';
import { attemptsLeft, boostActive } from '../lib/store.js';

export default function Arcade() {
  const p = usePlayer();
  return (
    <section className="pt-[clamp(36px,6vw,64px)]">
      <SectionHead en="MINI ARCADE" title="اختار لعبتك">
        باقي معك <b>{attemptsLeft()}</b> محاولات اليوم{boostActive() && <> — <b className="text-fire">مضاعف ×2 فعّال!</b></>}
      </SectionHead>
      <GamesGrid />
      {p.name && <RankBar />}
    </section>
  );
}
