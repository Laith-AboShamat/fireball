/* Drawn fallback of the real can (used only if public/assets/can.png is missing). */
export function canSvgString() {
  const lines = Array.from({ length: 18 }, (_, i) => `<rect x="12" y="${44 + i * 10}" width="${10 + ((i * 7) % 6)}" height="1.6"/>`).join('');
  return `<svg viewBox="0 0 100 300" xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;display:block">
  <defs>
    <linearGradient id="fbBody" x1="0" x2="1"><stop offset="0" stop-color="#030303"/><stop offset=".18" stop-color="#1a1a1a"/><stop offset=".32" stop-color="#3a3a3a"/><stop offset=".46" stop-color="#121212"/><stop offset=".85" stop-color="#0b0b0b"/><stop offset="1" stop-color="#2a2a2a"/></linearGradient>
    <linearGradient id="fbMetal" x1="0" x2="1"><stop offset="0" stop-color="#5a5a5a"/><stop offset=".3" stop-color="#f2f2f2"/><stop offset=".55" stop-color="#9c9c9c"/><stop offset=".8" stop-color="#e0e0e0"/><stop offset="1" stop-color="#4a4a4a"/></linearGradient>
    <linearGradient id="fbFire" x1="0" x2="1"><stop offset="0" stop-color="#ffc21a"/><stop offset=".22" stop-color="#ff7a00"/><stop offset=".46" stop-color="#e01e00"/></linearGradient>
  </defs>
  <path d="M14 14 Q50 6 86 14 L92 26 L8 26 Z" fill="url(#fbMetal)"/>
  <ellipse cx="50" cy="13" rx="36" ry="5" fill="url(#fbMetal)"/>
  <rect x="8" y="24" width="84" height="256" rx="5" fill="url(#fbBody)"/>
  <rect x="8" y="27" width="84" height="7" fill="#7a0d05"/>
  <text x="50" y="32.6" text-anchor="middle" font-family="Arial, sans-serif" font-weight="700" font-size="5.2" fill="#ff8a6a">Ginseng &amp; Caffeine &amp; Vitamins</text>
  <g fill="#fff" opacity=".18">${lines}</g>
  <g transform="translate(50 146) rotate(-90)">
    <text x="0" y="0" text-anchor="middle" font-family="Anton, Impact, sans-serif" font-size="48"><tspan fill="url(#fbFire)">FIRE</tspan><tspan fill="#fff">BALL</tspan></text>
    <text x="0" y="16" text-anchor="middle" font-family="Arial, sans-serif" font-weight="700" font-size="10.5" fill="#fff" letter-spacing="5.2">ENERGY DRINK</text>
  </g>
  <rect x="17" y="250" width="66" height="15" rx="2.5" fill="#f4f4f4"/>
  <text x="50" y="261.3" text-anchor="middle" font-family="Arial, sans-serif" font-weight="900" font-size="7.4" fill="#111">GET FIRED UP</text>
  <rect x="8" y="276" width="84" height="12" rx="4" fill="url(#fbMetal)"/>
</svg>`;
}
