# Fireball — ولّع طاقتك! (React + Tailwind)

This is the campaign site rebuilt in **React 19 + Vite 7 + Tailwind CSS 4**. It is still frontend-only: player data lives in localStorage.

## Run
```
npm install
npm run dev      # http://localhost:5174
npm run build    # production build → dist/
```

## Structure
```
src/
  main.jsx               HashRouter + AppProvider
  App.jsx                layout + routes; loads images before the first render
  index.css              Tailwind theme (colors, fonts, animations) + a few effects that need CSS
  context/AppContext.jsx modals, toasts, the name prompt, share/challenge/rank-up dialogs
  components/
    ui.jsx               Button, Can, SectionHead, RankBar, RankLadder, PrizeCards, GameCard…
    Layout.jsx           Header, StatusLine, BottomNav (mobile), Footer, BgEmbers
    Modal.jsx, dialogs.jsx
  games/
    config.js            game list + wheel prizes
    TapRush.jsx, IceHunter.jsx, StopTen.jsx, draw.js (canvas drawing)
  pages/                 Home, Arcade, Play, Wheel, Scan, Leaderboard, Prizes, Profile, Challenge
  lib/
    store.js             player state (attempts, ×2 boost, ranks, scans, wheel, simulated leaderboard)
    hooks.js             usePlayer() and useNow()
    scanner.js           camera + photo checks
    share.js             1080×1920 score card + share links
    assets.js            product images
public/assets/can.png    the real can, cut out of the official photo
```

## Images
- `public/assets/can.png`: the can photo used everywhere a can appears.
- `public/assets/poster-1.jpg` … (optional): your own posters for the home gallery. Without them, the gallery shows official photos from fireballenergydrink.com.
- The hero image loads from fireballenergydrink.com (`specmatrix.jpg`).

## Backend work needed later
- A real leaderboard (the current one is simulated in `store.leaderboard()`).
- Server-side can verification (image recognition) and rate limits.
- Prize and voucher issuing, the weekly winners, and the monthly draw.
- Score validation on the server, to stop cheating.
