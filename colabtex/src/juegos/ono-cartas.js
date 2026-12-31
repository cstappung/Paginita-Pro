/* ONO — las cartas: nombres, dibujos y logo.
 *
 * Es el juego que hasta diciembre de 2026 llevaba el nombre de una marca.
 * El nombre visible vive en `NOMBRE_ONO`; por dentro (sala, ranking, logros,
 * reglas de Firebase) el id sigue siendo `uno`, porque cambiarlo dejaría
 * huérfano todo lo ganado.
 *
 * El dibujo es propio: la «O» del nombre, un aro inclinado, enmarca el
 * número, y cada color lleva además una figura (●▲■◆) para quien no los
 * distingue bien. Todo es SVG en unidades de 100×150, así que la carta solo
 * necesita saber su ancho (`--w`): ver `ono-estilo.js`.
 */
import { UNO_NOMBRE_COLOR, sinTilde, colorUno, valorUno, esComodinUno, esMentiraUno } from "./motor.js";

export const NOMBRE_ONO = "ONO";
export const TONO = { R: "#f0323c", A: "#ffb703", V: "#17b35a", Z: "#1f7bff", N: "#8d6bff" };

export const esc = t => String(t == null ? "" : t).replace(/[&<>"]/g, c =>
  ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

const NOMBRE_VALOR = { S: "Salta", I: "Invierte", T: "Salta a todos", D: "Descarta el color" };
const NOMBRE_COMODIN = {
  N: "Comodín", "N+2": "Comodín +2", "N+4": "Comodín +4", "N+6": "Comodín +6", "N+10": "Comodín +10",
  NI4: "Invierte +4", NI8: "Invierte +8", NC: "Ruleta de color", ND: "Descarte total",
  NF: "Ataque final", NM: "Muerte súbita", NS: "Salta", NI: "Invierte", NS2: "Salta a dos",
  NT2: "Diana +2", NW: "Intercambio forzado", NL: "Reto del mentiroso"
};
export function nombreCarta(c) {
  if (!c) return "";
  if (esComodinUno(c)) return NOMBRE_COMODIN[sinTilde(c)] || "Comodín";
  const v = valorUno(c), col = UNO_NOMBRE_COLOR[colorUno(c)] || "";
  return (NOMBRE_VALOR[v] || v) + " " + col;
}
const ORDEN_COLOR = { R: 0, A: 1, V: 2, Z: 3, "": 4 };
const ORDEN_VALOR = ["0", "1", "2", "3", "4", "5", "6", "7", "8", "9", "10", "S", "I", "T", "D", "+2", "+4",
  "N", "NS", "NI", "NS2", "NW", "NL", "NC", "ND", "NF", "NM", "N+2", "NT2", "N+4", "NI4", "N+6", "NI8", "N+10"];
export const rango = c => ORDEN_COLOR[colorUno(c)] * 100 + Math.max(0, ORDEN_VALOR.indexOf(valorUno(c))) + (esMentiraUno(c) ? 0.5 : 0);

/* ---------- los símbolos ----------
   Cada uno cabe en una caja de 60×60 centrada en (0,0). Van con la clase
   `on-g`: relleno o trazo blanco con un borde oscuro por detrás. */
const PROHIBE = (r = 23, g = 8.5) => `<circle r="${r}" fill="none" stroke-width="${g}"/><path d="M${-r * .7} ${r * .7}L${r * .7} ${-r * .7}" stroke-width="${g}"/>`;
const FLECHA = `<path d="M-15 25V6Q-15 -3 -6 -3H2V8L27 -12L2 -31V-20H-10Q-31 -20 -31 2V25Z" transform="translate(3 -4) scale(.86)" class="r" stroke-width="3.5"/>`;
const GIRA = `<g transform="rotate(-8) scale(.92)">${FLECHA}<g transform="rotate(180)">${FLECHA}</g></g>`;
const DOS = `<g transform="translate(-11 -9) scale(.72)">${PROHIBE()}</g><g transform="translate(12 11) scale(.72)">${PROHIBE()}</g>`;
const naipe = (x, y, g, cls = "r") => `<rect x="-11" y="-16" width="22" height="32" rx="4" class="${cls}" stroke-width="3" transform="translate(${x} ${y}) rotate(${g})"/>`;
const TIRA = `${naipe(-14, 3, -22)}${naipe(0, -2, 0)}${naipe(14, 3, 22)}<path d="M-17 21H17M9 13l9 8-9 8" stroke-width="6" fill="none"/>`;
const TODO = `${naipe(-15, 1, -26)}${naipe(15, 1, 26)}${naipe(0, -3, 0)}<path d="M-7 -10L7 4M7 -10L-7 4" stroke-width="6" fill="none" class="s"/>`;
const sector = (a, col) => { const p = q => [Math.cos(q * Math.PI / 180) * 27, Math.sin(q * Math.PI / 180) * 27].map(n => n.toFixed(1)).join(" "); return `<path d="M0 0L${p(a)}A27 27 0 0 1 ${p(a + 45)}Z" fill="${col}" stroke="#fff" stroke-width="2" class="c"/>`; };
const RULETA = [0, 1, 2, 3, 4, 5, 6, 7].map(i => sector(i * 45, [TONO.R, TONO.A, TONO.V, TONO.Z][i % 4])).join("") + `<circle r="7" class="r" stroke-width="2"/><path d="M0 -35L-7 -24H7Z" class="r" stroke-width="2"/>`;
const ESPADAS = `<path d="M-22 -24L14 16M22 -24L-14 16" stroke-width="8" fill="none"/><path d="M4 22L20 8M-4 22L-20 8" stroke-width="6" fill="none"/><path d="M17 19l7 7M-17 19l-7 7" stroke-width="7" fill="none"/>`;
const CALAVERA = `<path d="M0 -27C-17 -27 -25 -16 -25 -3C-25 6 -20 11 -14 14V23H14V14C20 11 25 6 25 -3C25 -16 17 -27 0 -27Z" class="r" stroke-width="3"/><circle cx="-10" cy="-2" r="6.5" class="h"/><circle cx="10" cy="-2" r="6.5" class="h"/><path d="M-5 15V23M5 15V23" stroke-width="3" class="s"/>`;
const DIANA = `<circle r="25" fill="none" stroke-width="6"/><circle r="12" fill="none" stroke-width="6"/><circle r="3" class="r"/>`;
const CAMBIO = `<path d="M-24 -10H14M4 -22L18 -10L4 2" stroke-width="8" fill="none"/><path d="M24 12H-14M-4 0L-18 12L-4 24" stroke-width="8" fill="none"/>`;
const MASCARA = `<path d="M-27 -15C-14 -21 14 -21 27 -15C28 6 17 24 0 25C-17 24 -28 6 -27 -15Z" class="r" stroke-width="3"/><path d="M-17 -4Q-11 -11 -5 -4ZM17 -4Q11 -11 5 -4Z" class="h"/><path d="M-11 9Q0 19 11 9" stroke-width="4" fill="none" class="s"/>`;
const ESTRELLA = `<path d="M0 -27L7.6 -9.2L26.6 -7.6L12.2 5L16.6 23.6L0 13.8L-16.6 23.6L-12.2 5L-26.6 -7.6L-7.6 -9.2Z" class="r" stroke-width="4"/>`;

const txt = (t, tam, y = 0) => `<text y="${(tam * .35 + y).toFixed(1)}" font-size="${tam}" class="t">${t}</text>`;
/* Con un signo menos que ocupar, el +2 respira; el 6 y el 9 llevan raya. */
const numero = v => {
  const n = String(v), tam = n.length === 1 ? 66 : n.length === 2 ? 50 : 40;
  return txt(n, tam) + (n === "6" || n === "9" ? `<path d="M-13 29H13" stroke-width="6"/>` : "");
};
const mini = (g, s = .62, y = -15) => `<g transform="translate(0 ${y}) scale(${s})">${g}</g>`;
const GLIFO = {
  S: PROHIBE(), I: GIRA, T: DOS, D: TIRA, NS: PROHIBE(), NI: GIRA, NS2: DOS, NW: CAMBIO, NL: MASCARA,
  NC: RULETA, ND: TODO, NF: ESPADAS, NM: CALAVERA, N: ESTRELLA,
  NI4: mini(GIRA) + txt("+4", 36, 16), NI8: mini(GIRA) + txt("+8", 36, 16), NT2: mini(DIANA) + txt("+2", 36, 16)
};
const CHICO = { "N+2": "+2", "N+4": "+4", "N+6": "+6", "N+10": "+10", NI4: "+4", NI8: "+8", NT2: "+2" };
const glifo = v => GLIFO[v] || numero(v.replace(/^N/, ""));
/* La figura de cada color, bajo la esquina. */
export const FIGURA = {
  R: `<circle r="4.2"/>`, A: `<path d="M0 -4.8L5 4H-5Z"/>`, V: `<rect x="-3.9" y="-3.9" width="7.8" height="7.8" rx="1"/>`, Z: `<path d="M0 -5.4L5 0L0 5.4L-5 0Z"/>`
};
function esquina(v, col) {
  const t = CHICO[v] || v;
  const g = GLIFO[v] && !CHICO[v] ? `<g transform="translate(14 17) scale(.32)">${GLIFO[v]}</g>`
    : `<text x="14" y="24" font-size="${t.length > 2 ? 15 : t.length > 1 ? 18 : 23}" class="t e">${t}</text>`;
  return g + (FIGURA[col] ? `<g class="f" transform="translate(14 ${GLIFO[v] ? 35 : 33})">${FIGURA[col]}</g>` : "");
}
const ARO = `<ellipse rx="33" ry="44" transform="rotate(-24)" fill="none" class="aro"/>`;
const arco = (a, b, col) => { const p = q => { const r = q * Math.PI / 180; return (33 * Math.cos(r)).toFixed(1) + " " + (44 * Math.sin(r)).toFixed(1); }; return `<path d="M${p(a)}A33 44 0 0 1 ${p(b)}" stroke="${col}" fill="none"/>`; };
const ARO_N = `<g class="aron" transform="rotate(-24)">${arco(182, 268, TONO.R)}${arco(272, 358, TONO.A)}${arco(2, 88, TONO.Z)}${arco(92, 178, TONO.V)}</g>`;

const memo = new Map();
function dentro(c) {
  if (memo.has(c)) return memo.get(c);
  const w = esComodinUno(c), v = valorUno(c), col = colorUno(c), e = esquina(v, col);
  const h = `<svg viewBox="0 0 100 150" aria-hidden="true"><g transform="translate(50 75)">${w ? ARO_N : ARO}<g class="on-g">${glifo(v)}</g></g>`
    + `<g class="on-g esq">${e}</g><g class="on-g esq" transform="rotate(180 50 75)">${e}</g></svg>`
    + (esMentiraUno(c) ? `<u>🎭</u>` : "");
  memo.set(c, h);
  return h;
}
/* Una carta boca arriba. `cls`/`attrs` van en el <span> de fuera. */
export function carta(c, cls = "", attrs = "") {
  const col = esComodinUno(c) ? "N" : colorUno(c);
  return `<span class="on-c c-${col}${esMentiraUno(c) ? " mentira" : ""}${cls ? " " + cls : ""}"${attrs} title="${esc(nombreCarta(c))}">${dentro(c)}</span>`;
}

/* El logo: dos aros partidos en dos colores y la N entre medio. */
export const logo = (cls = "") => `<svg class="on-logo${cls ? " " + cls : ""}" viewBox="0 0 150 64" role="img" aria-label="${NOMBRE_ONO}" translate="no"><g fill="none" stroke-width="13">`
  + `<g transform="translate(31 32) rotate(-18)"><path d="M0 -22A17 22 0 0 0 0 22" stroke="${TONO.R}"/><path d="M0 -22A17 22 0 0 1 0 22" stroke="${TONO.A}"/></g>`
  + `<g transform="translate(119 32) rotate(-18)"><path d="M0 -22A17 22 0 0 0 0 22" stroke="${TONO.V}"/><path d="M0 -22A17 22 0 0 1 0 22" stroke="${TONO.Z}"/></g></g>`
  + `<path d="M58 57V7H69L82 32V7H93V57H82L69 32V57Z" fill="#fff"/></svg>`;
const DORSO = `<svg viewBox="0 0 100 150" aria-hidden="true"><g fill="none" class="ondas"><ellipse cx="50" cy="75" rx="60" ry="82" transform="rotate(-24 50 75)"/><ellipse cx="50" cy="75" rx="48" ry="66" transform="rotate(-24 50 75)"/><ellipse cx="50" cy="75" rx="36" ry="50" transform="rotate(-24 50 75)"/></g><g transform="translate(50 75) rotate(-24) scale(.56) translate(-75 -32)">`
  + logo().replace(/^<svg[^>]*>|<\/svg>$/g, "") + `</g></svg>`;
export const dorso = (cls = "", attrs = "") => `<span class="on-c dorso${cls ? " " + cls : ""}"${attrs}>${DORSO}</span>`;
/* Las dos caras de una carta que gira en el aire. */
export const naipe3d = c => `<span class="on-naipe">${c ? carta(c, "cara") : dorso("cara")}${dorso("cruz")}</span>`;
