/* Las ilustraciones de las fichas del menú del casino, para la versión
   simple (sin 3D): SVG con su animación en CSS. */
export const ARTE_AVION = `<svg viewBox="0 0 320 170" aria-hidden="true" class="jg-cs-arte">
  <defs><linearGradient id="csCielo" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0d0f33"/><stop offset=".7" stop-color="#3b1d63"/><stop offset="1" stop-color="#8a2c6a"/></linearGradient>
  <linearGradient id="csEstela" x1="0" y1="1" x2="1" y2="0"><stop offset="0" stop-color="#ff3d6e" stop-opacity=".05"/><stop offset="1" stop-color="#ff3d6e" stop-opacity=".55"/></linearGradient></defs>
  <rect width="320" height="170" fill="url(#csCielo)"/>
  <g fill="#fff" class="jg-cs-estrellas"><circle cx="40" cy="22" r="1.2"/><circle cx="96" cy="44" r=".9"/><circle cx="150" cy="18" r="1.4"/><circle cx="214" cy="36" r="1"/><circle cx="276" cy="16" r="1.3"/><circle cx="300" cy="58" r=".8"/><circle cx="20" cy="70" r=".8"/></g>
  <path d="M0 168 C 120 166, 200 140, 268 46 L 268 170 L 0 170 Z" fill="url(#csEstela)"/>
  <path d="M0 168 C 120 166, 200 140, 268 46" fill="none" stroke="#ff5c7c" stroke-width="4" stroke-linecap="round"/>
  <g class="jg-cs-avioncito" transform="translate(268 46) rotate(-38)">
    <path d="M-26 -5 Q-10 -9 16 -6 Q26 -4 28 0 Q26 4 16 6 Q-10 9 -26 5 Z" fill="#e8304a"/>
    <path d="M-2 -5 L-14 -24 L-6 -24 L10 -5 Z M-2 5 L-14 22 L-6 22 L10 5 Z" fill="#b81d34"/>
    <path d="M-24 -4 L-32 -15 L-26 -15 L-18 -4 Z" fill="#b81d34"/>
    <path d="M8 -4 Q16 -4 19 0 L8 0 Z" fill="#9fe3ff"/>
    <ellipse cx="29" cy="0" rx="2" ry="12" fill="#fff" opacity=".55" class="jg-cs-helice"/>
  </g>
  <text x="22" y="56" class="jg-cs-arte-mult">×2,48</text>
</svg>`;
export const ARTE_PINGUINO = `<svg viewBox="0 0 320 170" aria-hidden="true" class="jg-cs-arte">
  <defs><linearGradient id="csHielo" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8fd3ff"/><stop offset=".55" stop-color="#d9f2ff"/><stop offset=".56" stop-color="#1f6fb2"/><stop offset="1" stop-color="#0b3a6b"/></linearGradient></defs>
  <rect width="320" height="170" fill="url(#csHielo)"/>
  <path d="M0 94 L30 70 L52 84 L84 56 L120 94 Z M200 94 L238 62 L262 80 L292 60 L320 80 L320 94 Z" fill="#f4fbff" opacity=".9"/>
  <g class="jg-cs-olas" fill="none" stroke="#7cc4f5" stroke-width="2" opacity=".6"><path d="M0 120 q20 -6 40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0"/><path d="M-20 146 q20 -6 40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0"/></g>
  <g fill="#eef9ff" stroke="#bfe6ff" stroke-width="2">
    <ellipse cx="54" cy="128" rx="34" ry="9"/><ellipse cx="140" cy="128" rx="28" ry="8"/><ellipse cx="216" cy="128" rx="26" ry="7.5"/><ellipse cx="288" cy="128" rx="24" ry="7"/>
  </g>
  <g font-weight="800" font-size="12" text-anchor="middle" fill="#0b3a6b"><text x="140" y="112">×1,21</text><text x="216" y="112">×1,51</text><text x="288" y="112">×1,89</text></g>
  <g class="jg-cs-pingu" transform="translate(54 104)">
    <ellipse cx="0" cy="2" rx="13" ry="17" fill="#1b1d2b"/><ellipse cx="0" cy="6" rx="8.5" ry="12" fill="#fff"/>
    <circle cx="-4" cy="-7" r="2.4" fill="#fff"/><circle cx="4" cy="-7" r="2.4" fill="#fff"/><circle cx="-3.6" cy="-6.8" r="1.2" fill="#111"/><circle cx="4.4" cy="-6.8" r="1.2" fill="#111"/>
    <path d="M-3 -3 L3 -3 L0 1 Z" fill="#ff9f1c"/><path d="M-9 18 l-5 3 h8 Z M9 18 l5 3 h-8 Z" fill="#ff9f1c"/>
  </g>
</svg>`;

export const ARTE_RULETA = `<svg viewBox="0 0 320 170" aria-hidden="true" class="jg-cs-arte">
  <defs><radialGradient id="csPano" cx=".5" cy=".4" r=".8"><stop offset="0" stop-color="#1d7a4f"/><stop offset="1" stop-color="#073a24"/></radialGradient>
  <radialGradient id="csCono" cx=".45" cy=".4" r=".6"><stop offset="0" stop-color="#ffe6a3"/><stop offset=".5" stop-color="#c8902c"/><stop offset="1" stop-color="#5a3510"/></radialGradient></defs>
  <rect width="320" height="170" fill="url(#csPano)"/>
  <g transform="translate(160 92)">
    <circle r="74" fill="#3b200c"/><circle r="70" fill="#7a4419"/><circle r="64" fill="#140c08"/>
    <g class="jg-cs-rueda">
      ${Array.from({ length: 37 }, (_, i) => { const a0 = (i / 37) * 6.2832, a1 = ((i + 1) / 37) * 6.2832, c = i === 0 ? "#1f9d55" : i % 2 ? "#d4213d" : "#16141c";
        return `<path d="M${(58 * Math.sin(a0)).toFixed(1)} ${(-58 * Math.cos(a0)).toFixed(1)} A58 58 0 0 1 ${(58 * Math.sin(a1)).toFixed(1)} ${(-58 * Math.cos(a1)).toFixed(1)} L${(36 * Math.sin(a1)).toFixed(1)} ${(-36 * Math.cos(a1)).toFixed(1)} A36 36 0 0 0 ${(36 * Math.sin(a0)).toFixed(1)} ${(-36 * Math.cos(a0)).toFixed(1)}Z" fill="${c}"/>`; }).join("")}
      <circle r="36" fill="url(#csCono)"/>
      <path d="M0 -26V26M-26 0H26" stroke="#ffe6a3" stroke-width="4" stroke-linecap="round"/><circle r="7" fill="#ffd36b" stroke="#7a4b12" stroke-width="2"/>
    </g>
    <g class="jg-cs-bolita"><circle cx="0" cy="-61" r="4.2" fill="#fff"/></g>
  </g>
  <g font-weight="900" font-size="15" fill="#fff"><rect x="14" y="16" width="34" height="26" rx="6" fill="#d4213d"/><text x="31" y="34" text-anchor="middle">17</text>
  <rect x="272" y="16" width="34" height="26" rx="6" fill="#16141c" stroke="#ffffff33"/><text x="289" y="34" text-anchor="middle">8</text></g>
</svg>`;
const naipeSvg = (x, y, r, v, p, rojo) => `<g transform="translate(${x} ${y}) rotate(${r})"><rect x="-26" y="-37" width="52" height="74" rx="6" fill="#fffdf6" stroke="#00000033"/>
  <text x="-19" y="-19" font-size="15" font-weight="900" fill="${rojo ? "#d4213d" : "#16141c"}">${v}</text><text x="0" y="14" font-size="30" text-anchor="middle" fill="${rojo ? "#d4213d" : "#16141c"}">${p}</text></g>`;
export const ARTE_BLACKJACK = `<svg viewBox="0 0 320 170" aria-hidden="true" class="jg-cs-arte">
  <defs><radialGradient id="csBjPano" cx=".5" cy="0" r="1.1"><stop offset="0" stop-color="#16805a"/><stop offset=".7" stop-color="#0b4a35"/><stop offset="1" stop-color="#05261b"/></radialGradient></defs>
  <rect width="320" height="170" fill="url(#csBjPano)"/>
  <path d="M30 0 A140 120 0 0 0 290 0" fill="none" stroke="#ffd36b55" stroke-width="2"/>
  <text x="160" y="58" text-anchor="middle" font-size="11" font-weight="800" letter-spacing="2" fill="#ffd36baa">BLACKJACK PAGA 3 A 2</text>
  <g class="jg-cs-naipes">${naipeSvg(128, 112, -10, "A", "♠", false)}${naipeSvg(170, 108, 8, "K", "♥", true)}</g>
  <g class="jg-cs-fichitas">${[0, 1, 2, 3].map(i => `<ellipse cx="252" cy="${140 - i * 6}" rx="22" ry="8" fill="${i % 2 ? "#ffcf3d" : "#c62d42"}" stroke="#fff" stroke-dasharray="4 4" stroke-width="2"/>`).join("")}</g>
  <text x="60" y="140" text-anchor="middle" font-size="26" font-weight="900" fill="#fff" class="jg-cs-arte-21">21</text>
</svg>`;
export const ARTE_POKER = `<svg viewBox="0 0 320 170" aria-hidden="true" class="jg-cs-arte">
  <defs><linearGradient id="csVp" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1a1052"/><stop offset="1" stop-color="#05031a"/></linearGradient></defs>
  <rect width="320" height="170" fill="url(#csVp)"/>
  <rect x="8" y="8" width="304" height="154" rx="12" fill="none" stroke="#ff4fd8" stroke-width="2" class="jg-cs-neon"/>
  <g font-size="10" font-weight="800" fill="#ffe36b"><text x="20" y="30">ESCALERA REAL</text><text x="300" y="30" text-anchor="end">800</text>
  <text x="20" y="44" fill="#8fe8ff">ESCALERA DE COLOR</text><text x="300" y="44" text-anchor="end" fill="#8fe8ff">50</text></g>
  <g class="jg-cs-vpcartas">${[["10", "♥"], ["J", "♥"], ["Q", "♥"], ["K", "♥"], ["A", "♥"]].map(([v, p], i) => naipeSvg(64 + i * 48, 108, 0, v, p, true)).join("")}</g>
</svg>`;
export const ARTE_PLINKO = `<svg viewBox="0 0 320 170" aria-hidden="true" class="jg-cs-arte">
  <defs><linearGradient id="csPl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0f1a3d"/><stop offset="1" stop-color="#1b0f33"/></linearGradient></defs>
  <rect width="320" height="170" fill="url(#csPl)"/>
  <g fill="#e9e6ff">${Array.from({ length: 7 }, (_, f) => Array.from({ length: f + 3 }, (_, j) => `<circle cx="${160 + (j - (f + 2) / 2) * 22}" cy="${22 + f * 17}" r="2.6"/>`).join("")).join("")}</g>
  <g font-size="8.5" font-weight="900" text-anchor="middle">${[5.5, 2.1, 1.1, 1, 0.5, 1, 1.1, 2.1, 5.5].map((m, j) => { const c = ["#ff2d55", "#ff6a3d", "#ff9f2e", "#ffc93d", "#ffe34d"][Math.min(4, 4 - Math.abs(j - 4))];
    return `<rect x="${160 + (j - 4) * 22 - 10}" y="140" width="20" height="16" rx="4" fill="${c}"/><text x="${160 + (j - 4) * 22}" y="151.5" fill="#2a0a10">${String(m).replace(".", ",")}</text>`; }).join("")}</g>
  <circle r="5.5" fill="#ff4f8b" class="jg-cs-plbola"/>
</svg>`;
