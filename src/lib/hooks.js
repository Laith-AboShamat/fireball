import { useEffect, useState, useSyncExternalStore } from 'react';
import { subscribe, getVersion, getPlayer } from './store.js';

/** Re-renders whenever the player state changes. */
export function usePlayer() {
  useSyncExternalStore(subscribe, getVersion);
  return getPlayer();
}

/** Re-renders every `ms` (for countdowns / boost timer). */
export function useNow(ms = 1000) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const iv = setInterval(() => setNow(Date.now()), ms);
    return () => clearInterval(iv);
  }, [ms]);
  return now;
}
