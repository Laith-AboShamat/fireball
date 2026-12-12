import { useEffect, useState } from 'react';
import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { Header, StatusLine, Footer, BottomNav, BgEmbers } from './components/Layout.jsx';
import { Spinner } from './components/ui.jsx';
import { useApp } from './context/AppContext.jsx';
import { loadAssets } from './lib/assets.js';
import { getPlayer } from './lib/store.js';
import Home from './pages/Home.jsx';
import Arcade from './pages/Arcade.jsx';
import Play from './pages/Play.jsx';
import Wheel from './pages/Wheel.jsx';
import Scan from './pages/Scan.jsx';
import Leaderboard from './pages/Leaderboard.jsx';
import Prizes from './pages/Prizes.jsx';
import Profile from './pages/Profile.jsx';
import Challenge from './pages/Challenge.jsx';

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => { window.scrollTo({ top: 0, behavior: 'instant' }); }, [pathname]);
  return null;
}

export default function App() {
  const [ready, setReady] = useState(false);
  const { askName } = useApp();
  const { pathname } = useLocation();

  useEffect(() => { loadAssets().then(() => setReady(true)); }, []);

  // First visit: ask for a nickname (except when arriving through a challenge link)
  useEffect(() => {
    if (!ready || getPlayer().name || pathname.startsWith('/challenge')) return;
    const t = setTimeout(() => askName(), 700);
    return () => clearTimeout(t);
  }, [ready]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <>
      <BgEmbers />
      <Header />
      <StatusLine />
      <ScrollToTop />
      <main className="relative z-1 mx-auto min-h-[60vh] max-w-[1180px] px-[clamp(16px,4vw,40px)] pb-10">
        {!ready ? (
          <div className="grid min-h-[60vh] place-items-center"><Spinner /></div>
        ) : (
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/arcade" element={<Arcade />} />
            <Route path="/play/:id" element={<Play />} />
            <Route path="/wheel" element={<Wheel />} />
            <Route path="/scan" element={<Scan />} />
            <Route path="/leaderboard" element={<Leaderboard />} />
            <Route path="/prizes" element={<Prizes />} />
            <Route path="/profile" element={<Profile />} />
            <Route path="/challenge/:game/:score/:name" element={<Challenge />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        )}
      </main>
      <Footer />
      <BottomNav />
    </>
  );
}
