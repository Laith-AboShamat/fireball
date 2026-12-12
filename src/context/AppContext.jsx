import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import Modal from '../components/Modal.jsx';
import { NameDialog, ShareDialog, ChallengeDialog, RankUpDialog } from '../components/dialogs.jsx';
import { getPlayer } from '../lib/store.js';
import { cx } from '../lib/utils.js';

const AppCtx = createContext(null);
export const useApp = () => useContext(AppCtx);

/**
 * App-wide UI services: modal stack, toasts and common dialogs.
 *   openModal((close) => <jsx/>, { wide, locked })
 *   toast(text, 'ok' | 'warn' | 'info', ms)
 *   requireName(fn)  — asks for a nickname first if the player has none
 *   openShare / openChallenge({ game, raw, label }), showRankUp(rank)
 */
export function AppProvider({ children }) {
  const [modals, setModals] = useState([]);
  const [toasts, setToasts] = useState([]);
  const idRef = useRef(0);
  const location = useLocation();

  const closeModal = useCallback((id) => setModals((m) => m.filter((x) => x.id !== id)), []);
  const openModal = useCallback((render, opts = {}) => {
    const id = ++idRef.current;
    const close = () => closeModal(id);
    setModals((m) => [...m, { id, render, opts, close }]);
    return close;
  }, [closeModal]);

  const toast = useCallback((text, type = 'info', ms = 2600) => {
    const id = ++idRef.current;
    setToasts((t) => [...t, { id, text, type }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), ms);
  }, []);

  const requireName = useCallback((then) => {
    if (getPlayer().name) { then?.(); return; }
    openModal((close) => <NameDialog close={close} onDone={then} />);
  }, [openModal]);
  const askName = useCallback((then) => openModal((close) => <NameDialog close={close} onDone={then} />), [openModal]);

  const openShare = useCallback((data) => openModal((close) => <ShareDialog close={close} {...data} />, { wide: true }), [openModal]);
  const openChallenge = useCallback((data) => openModal((close) => <ChallengeDialog close={close} {...data} />), [openModal]);
  const showRankUp = useCallback((rank) => openModal((close) => <RankUpDialog close={close} rank={rank} />), [openModal]);

  // close dialogs on navigation
  useEffect(() => { setModals([]); }, [location.pathname]);
  useEffect(() => {
    document.body.style.overflow = modals.length ? 'hidden' : '';
  }, [modals.length]);

  const value = useMemo(() => ({ openModal, toast, requireName, askName, openShare, openChallenge, showRankUp }),
    [openModal, toast, requireName, askName, openShare, openChallenge, showRankUp]);

  return (
    <AppCtx.Provider value={value}>
      {children}
      {modals.map((m) => (
        <Modal key={m.id} onClose={m.close} wide={m.opts.wide} locked={m.opts.locked}>{m.render(m.close)}</Modal>
      ))}
      <div aria-live="polite" className="pointer-events-none fixed top-20 left-1/2 z-200 flex w-max max-w-[92vw] -translate-x-1/2 flex-col items-center gap-2">
        {toasts.map((t) => (
          <div key={t.id} className={cx('rounded-full border bg-[#241009] px-5 py-2.5 text-center font-bold shadow-[0_10px_30px_rgba(0,0,0,.5)]',
            t.type === 'ok' ? 'border-ok' : t.type === 'warn' ? 'border-bad' : 'border-fire2')}>{t.text}</div>
        ))}
      </div>
    </AppCtx.Provider>
  );
}
