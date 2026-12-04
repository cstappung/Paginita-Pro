/* Los fondos de la tienda de Navidad: la escena que va encima del
 * degradado (`capaFondo` en perfil-vista.js la mete dentro de la capa
 * `.jg-fanim`, un contenedor de tamaño: todo se mide en cqw/cqh). El CSS
 * está en juegos.html, bloque «Fondos de Navidad» (clases `nvf-*`,
 * keyframes `nf*`).
 *
 * Lo que se mueve es HTML (nieve, humo, fuego, calcetines, regalos en la
 * cinta, patinadores, la aurora, el trineo, las luces del árbol), nunca una
 * pieza dentro de un SVG (ver «Lobby performance» en
 * docs/claude/juegos/salon.md).
 *
 * Una diferencia con los de Halloween: aquí el humo sale de *esa*
 * chimenea y las luces cuelgan de *ese* árbol, así que el dibujo y lo que
 * se mueve encima tienen que coincidir en cualquier proporción. Por eso
 * van juntos en una caja (`.nvf-caja`) que siempre mide 4:1 —abajo y al
 * centro, al menos tan ancha como la tarjeta: lo que sobra se corta arriba
 * o a los lados, como un `slice`— y lo de encima se coloca en % de esa
 * caja con las mismas coordenadas del dibujo (`en(x, y)`, viewBox 400×100).
 */

const svg = (vb, cuerpo) => `<svg viewBox="${vb}" aria-hidden="true">${cuerpo}</svg>`;
/* La caja 4:1: el dibujo (`preserveAspectRatio="none"`: la caja ya tiene su
   proporción) y lo que se mueve encima. */
const caja = (dibujo, encima = "", cls = "") => `<i class="nvf-caja ${cls}"><svg class="nvf-dib" viewBox="0 0 400 100" preserveAspectRatio="none" aria-hidden="true">${dibujo}</svg>${encima}</i>`;
/* Un punto del dibujo (x de 0 a 400, y de 0 a 100) como posición en la caja. */
const en = (x, y, extra = "") => `left:${(x / 4).toFixed(2)}%;top:${y}%;${extra}`;

const COLORES = ["#ef4444", "#22c55e", "#facc15", "#3b82f6", "#ec4899", "#f97316"];

/* ---- Piezas ---- */
const nieve = `<i class="nvf-nieve"></i><i class="nvf-nieve n2"></i>`;
const luna = cls => `<i class="nvf-luna ${cls || ""}"></i>`;
const humo = (x, y, r = 0) => `<i class="nvf-humo" style="${en(x, y, `--r:${r}s`)}"><b></b><b></b><b></b></i>`;
const foco = (x, y, i, k = 1) => `<i class="nvf-foco" style="${en(x, y, `--c:${COLORES[i % COLORES.length]};--r:-${(i * .37 % 2.2).toFixed(2)}s;--k:${k}`)}"></i>`;
/* Una fila de focos que cuelga entre dos puntos (catenaria aproximada). */
const guirnalda = (x1, y1, x2, y2, comba, n, i0 = 0) => {
  let d = `M${x1} ${y1}Q${(x1 + x2) / 2} ${(y1 + y2) / 2 + comba * 2} ${x2} ${y2}`, focos = "";
  for (let i = 1; i < n; i++) {
    const t = i / n, x = (1 - t) ** 2 * x1 + 2 * (1 - t) * t * (x1 + x2) / 2 + t * t * x2;
    const y = (1 - t) ** 2 * y1 + 2 * (1 - t) * t * ((y1 + y2) / 2 + comba * 2) + t * t * y2;
    focos += foco(x, +(y + 1.4).toFixed(1), i + i0);
  }
  return { d, focos };
};

const REGALO = (c, cinta, w = 12, h = 10) => svg(`0 0 ${w + 2} ${h + 5}`, `<rect x="1" y="5" width="${w}" height="${h - 1}" rx="1" fill="${c}"/><rect x="${w / 2 - .4}" y="5" width="2.8" height="${h - 1}" fill="${cinta}"/>` +
  `<rect x=".4" y="3.4" width="${w + 1.2}" height="2.6" rx=".6" fill="${c}" stroke="#0002" stroke-width=".3"/><rect x="${w / 2 - .4}" y="3.4" width="2.8" height="2.6" fill="${cinta}"/>` +
  `<path d="M${w / 2 + 1} 3.6C${w / 2 - 2} -.6 ${w / 2 - 5} 1.6 ${w / 2 + 1} 3.6C${w / 2 + 4} -.6 ${w / 2 + 7} 1.6 ${w / 2 + 1} 3.6Z" fill="${cinta}"/>`);
const CALCETIN = (c) => svg("0 0 20 30", `<path d="M4 0H15V16L18 20C20 23 18 28 13 28H8C4 28 3 24 6 22L4 18Z" fill="${c}" stroke="#450a0a" stroke-width=".8"/><rect x="3" y="0" width="13" height="6" rx="1.4" fill="#f8fafc"/>` +
  `<path d="M6 12h7M6 15h7" stroke="#fff" stroke-width="1.2" stroke-dasharray="1.6 1.4" opacity=".7"/>`);
const ENGRANAJE = (c) => svg("-12 -12 24 24", `<path d="${Array.from({ length: 10 }, (_, i) => { const a = i * Math.PI / 5, b = a + Math.PI / 10; return `${i ? "L" : "M"}${(11 * Math.cos(a - .14)).toFixed(1)} ${(11 * Math.sin(a - .14)).toFixed(1)}L${(11 * Math.cos(a + .14)).toFixed(1)} ${(11 * Math.sin(a + .14)).toFixed(1)}L${(8 * Math.cos(b)).toFixed(1)} ${(8 * Math.sin(b)).toFixed(1)}`; }).join("")}Z" fill="${c}"/><circle r="3.4" fill="#2a1a10"/><circle r="5.8" fill="none" stroke="#0003" stroke-width="1"/>`);
const LAMPARA = svg("0 0 20 40", `<path d="M10 0V22" stroke="#1c1917" stroke-width=".8"/><path d="M3 30C3 24 6 22 10 22S17 24 17 30Z" fill="#14532d"/><ellipse cx="10" cy="31" rx="4" ry="2.4" fill="#fef3c7"/>`);
const PATINADOR = (c, bufanda) => svg("0 0 20 34", `<circle cx="10" cy="5" r="3.4" fill="#1e293b"/><path d="M7 2.6C8 0 13 0 13.4 2.8Z" fill="${c}"/><circle cx="13.6" cy="1.6" r="1.2" fill="#fff"/>` +
  `<path d="M7 9C7 8 13 8 13 9L14 19H6Z" fill="${c}"/><path d="M7.4 9.6L14 11L17 9" stroke="${bufanda}" stroke-width="1.6" fill="none" stroke-linecap="round"/>` +
  `<path d="M7 10L2 15M13 10L18 13" stroke="${c}" stroke-width="2" stroke-linecap="round"/>` +
  `<path d="M8 19L6 26L3 30M12 19L14 25L17 28" stroke="#1e293b" stroke-width="2.2" stroke-linecap="round" fill="none"/><path d="M1 31H7M15 29.4L20 27" stroke="#cbd5e1" stroke-width="1" stroke-linecap="round"/>`);
/* El trineo de cerca (Vuelo de Nochebuena), en silueta contra la luna:
   cada pieza es su propio SVG quieto y lo que se mueve es la caja HTML que
   lo lleva. Las patas del reno son dos SVG más (`.pa`, estiradas; `.pb`,
   recogidas) y lo que galopa es la caja que alterna cuál se ve. */
const SIL = "#0b1026";
const TRINEO = svg("0 -6 44 32", `<g fill="${SIL}">` +
  `<path d="M1 23H34C38 23 40 19 38 16" fill="none" stroke="${SIL}" stroke-width="1.6" stroke-linecap="round"/><path d="M8 21V23M28 20V23" stroke="${SIL}" stroke-width="1.2"/>` +
  `<path d="M3 21V12C3 9 6 8 8 10L10 13H27C30 13 32 11 32 8H34C34 15 31 20 26 20H5Z"/>` +
  `<circle cx="8" cy="5" r="5.4"/><path d="M6 0L8-2.4L10 0Z"/>` +
  `<path d="M14 13V7C14 4 17 3 19 4C21 3 23 5 22 7L21 13Z"/><circle cx="19.6" cy="1.4" r="2.6"/><path d="M17 0.6C17.4-3.4 21.4-4.6 23.6-2.4L25.6-1.2L23.4-.6L22 .4Z"/><circle cx="26" cy="-1" r="1.1"/>` +
  `<path d="M19 6.6C21 9.6 22.4 10 24 9.4" fill="none" stroke="${SIL}" stroke-width="1.6" stroke-linecap="round"/></g>`);
const BRAZO = svg("0 0 10 4", `<path d="M1 2H8" stroke="${SIL}" stroke-width="1.8" stroke-linecap="round"/><circle cx="8.6" cy="2" r="1.3" fill="${SIL}"/>`);
const RENO = svg("0 -6 32 30", `<g fill="${SIL}">` +
  `<path d="M5 10C5 7 9 6 15 6C20 6 23 7 23 10C23 13 20 14 15 14C9 14 5 13 5 10Z"/>` +
  `<path d="M20 8L24 2C25 0 28 0 28.5 2L27.4 4.4L29.6 5.4C30.2 6.4 29.2 7.2 28 6.8L25.6 6.6L23 11Z"/><path d="M5.4 9L2 7.2L3.6 10.6Z"/></g>` +
  `<path d="M25 1L23-4M24-1.6L21.4-3.2M26.6 .6L28-4.6M27.6-2.4L30.2-3.6M23-4L22.6-5.6M28-4.6L29.4-5.6" stroke="${SIL}" stroke-width=".9" stroke-linecap="round" fill="none"/>` +
  `<path d="M22 8.6L23.6 12.6" stroke="#facc15" stroke-width="1.1"/><circle cx="23.8" cy="13" r=".9" fill="#facc15"/>`);
const PATAS = d => svg("0 -6 32 30", `<g stroke="${SIL}" stroke-width="1.5" stroke-linecap="round" fill="none">${d.map(x => `<path d="${x}"/>`).join("")}</g>`);
const PASO_A = PATAS(["M21 12L26 16L28.4 15.2", "M19.4 12.6L23.4 18", "M8 12L3 15L.8 14.2", "M9.6 12.6L6 18"]);
const PASO_B = PATAS(["M21 12L22.4 16L20.4 19", "M19.4 13L19 17L17.4 19.4", "M8 12.4L9 16.4L11 19", "M9.6 13L11 17L12.6 19.4"]);
/* Dónde va cada reno en el grupo del vuelo (% del grupo) y cómo se reparten
   las riendas: del pescante del trineo al pecho de cada uno. */
const RENOS = [[34, 24], [50, 18], [66, 12], [82, 6]];
const RIENDAS = [[23, 52]].concat(RENOS.map(([x, y]) => [x + 9.6, y + 28]));

/* ---- Pueblo nevado ---- */
const PINO = (x, y, k, c = "#0f2a1d") => `<path transform="translate(${x} ${y}) scale(${k})" d="M0-22L-7-11H-4L-10-2H-5L-12 7H12L5-2H10L4-11H7Z" fill="${c}"/><path transform="translate(${x} ${y}) scale(${k})" d="M0-22L-3-16L0-17L3-16ZM-7-11L-3-10L-1-12M10-2L6-1L4-3M-12 7L-6 5L-3 7" fill="#f8fafc" stroke="#f8fafc" stroke-width=".8" stroke-linejoin="round"/>`;
const PUEBLO = `<path d="M0 60C60 50 120 56 180 52S300 44 400 54V100H0Z" fill="#9db4d8" opacity=".5"/>` +
  PINO(20, 66, .9, "#1a3552") + PINO(130, 60, .7, "#1a3552") + PINO(372, 62, .8, "#1a3552") +
  `<path d="M0 82C80 74 160 80 240 76S350 72 400 78V100H0Z" fill="#eef4fb"/>` +
  /* La casa de la izquierda, la grande del centro y la iglesia. */
  `<g fill="#1e2a44"><rect x="48" y="62" width="34" height="20"/><rect x="72" y="48" width="6" height="12"/><rect x="216" y="54" width="52" height="26"/><rect x="254" y="38" width="7" height="14"/>` +
  `<rect x="312" y="56" width="30" height="24"/><rect x="320" y="34" width="14" height="24"/><path d="M327 18L318 36H336Z"/></g>` +
  `<g fill="#f8fafc"><path d="M44 63L65 48L86 63L82 64L65 52L48 64Z"/><path d="M211 55L242 34L273 55L268 56L242 39L216 56Z"/><path d="M308 57L327 46L346 57L342 58L327 50L312 58Z"/><path d="M316 36L327 17L338 36L334 36L327 23L320 36Z"/>` +
  `<rect x="71" y="46.6" width="8" height="2.4" rx="1"/><rect x="253" y="36.6" width="9" height="2.4" rx="1"/></g>` +
  `<g class="nvf-vent" fill="#fcd34d"><rect x="54" y="67" width="7" height="6" rx="1"/><rect x="69" y="67" width="7" height="6" rx="1"/><rect x="224" y="60" width="9" height="8" rx="1"/><rect x="251" y="60" width="9" height="8" rx="1"/>` +
  `<rect x="237" y="66" width="8" height="14" rx="1" fill="#f59e0b"/><circle cx="327" cy="42" r="3"/><rect x="321" y="64" width="12" height="16" rx="6"/></g>` +
  `<path d="M216 58H268" stroke="#ef4444" stroke-width="1.2" stroke-dasharray="2 2"/>` +
  PINO(110, 84, 1.1) + PINO(160, 82, .8) + PINO(292, 82, 1) + PINO(388, 86, 1.2) +
  `<path d="M170 84V66M166 66H174" stroke="#1e2a44" stroke-width="1.4"/>`;

/* ---- Junto a la chimenea ---- */
const SALA = `<rect x="0" y="88" width="400" height="12" fill="#3f1d0b"/><path d="M0 88H400" stroke="#1c0a03" stroke-width="1"/><path d="M0 93H400M0 97H400" stroke="#2a1206" stroke-width=".5"/>` +
  /* La ventana con la noche de afuera. */
  `<rect x="34" y="14" width="66" height="50" rx="2" fill="#5b2a14"/><rect x="38" y="18" width="58" height="42" fill="#13244a"/><path d="M67 18V60M38 39H96" stroke="#5b2a14" stroke-width="2.4"/>` +
  `<path d="M38 52C50 48 70 50 96 47V60H38Z" fill="#dbe7f5"/><path d="M30 64H104V68H30Z" fill="#6b3a1c"/>` +
  /* La chimenea de piedra, la repisa con su guirnalda y las velas. */
  `<path d="M146 40H254V88H146Z" fill="#7c5a48"/><path d="M146 50H254M146 62H254M146 74H254M170 40V50M200 40V50M230 40V50M160 50V62M190 50V62M220 50V62M246 50V62M154 62V74M246 62V74M160 74V88M240 74V88" stroke="#5b3d2e" stroke-width=".8"/>` +
  `<path d="M166 88V62C166 54 176 52 200 52S234 54 234 62V88Z" fill="#120806"/>` +
  `<path d="M176 86L226 82M178 82L224 86" stroke="#3f1d0b" stroke-width="4" stroke-linecap="round"/>` +
  `<rect x="138" y="34" width="124" height="7" rx="1.4" fill="#4a2410"/><rect x="138" y="34" width="124" height="2" fill="#6b3a1c"/>` +
  `<path d="M140 41C160 47 180 47 200 42C220 47 240 47 260 41" fill="none" stroke="#166534" stroke-width="5" stroke-linecap="round"/>` +
  `<path d="M140 41C160 47 180 47 200 42C220 47 240 47 260 41" fill="none" stroke="#22c55e" stroke-width="1.6" stroke-dasharray="1.4 2.2"/>` +
  `<rect x="150" y="24" width="4" height="10" fill="#fef3c7"/><rect x="246" y="22" width="4" height="12" fill="#fef3c7"/><rect x="196" y="20" width="8" height="14" rx="1" fill="#b91c1c"/><circle cx="200" cy="18" r="3.4" fill="#facc15"/>` +
  /* El arbolito de la derecha, con sus regalos. */
  `<path d="M340 12L322 40H330L316 62H326L310 84H370L354 62H364L350 40H358Z" fill="#14532d"/><path d="M338 12l2-6 2 6 6 1-5 3 2 6-5-4-5 4 2-6-5-3z" fill="#facc15"/>` +
  `<g fill="#b91c1c"><rect x="318" y="80" width="14" height="10" rx="1"/><rect x="350" y="78" width="16" height="12" rx="1" fill="#1d4ed8"/><rect x="334" y="83" width="12" height="7" rx="1" fill="#15803d"/></g>`;

/* ---- El taller de los duendes ---- */
const TALLER = `<g fill="#3b2414"><rect x="0" y="22" width="130" height="3"/><rect x="270" y="22" width="130" height="3"/><rect x="0" y="46" width="130" height="3"/><rect x="270" y="46" width="130" height="3"/></g>` +
  /* Juguetes en los estantes: osito, tambor, cohete, caballito, tren, muñeca. */
  `<g transform="translate(20 22)"><circle cx="0" cy="-8" r="4" fill="#b45309"/><circle cx="-3.4" cy="-11.4" r="1.6" fill="#b45309"/><circle cx="3.4" cy="-11.4" r="1.6" fill="#b45309"/><ellipse cx="0" cy="-2.6" rx="5" ry="3.4" fill="#92400e"/></g>` +
  `<g transform="translate(52 22)"><rect x="-6" y="-9" width="12" height="9" rx="1" fill="#dc2626"/><path d="M-6-9L6 0M6-9L-6 0" stroke="#facc15" stroke-width=".8"/><ellipse cx="0" cy="-9" rx="6" ry="1.6" fill="#fef3c7"/></g>` +
  `<g transform="translate(90 22)"><path d="M0-18C3-14 4-8 3 0H-3C-4-8-3-14 0-18Z" fill="#e5e7eb"/><circle cy="-10" r="1.6" fill="#3b82f6"/><path d="M-3-4L-6 0H-3ZM3-4L6 0H3Z" fill="#dc2626"/></g>` +
  `<g transform="translate(300 46)"><path d="M-10 0C-6-3 6-3 10 0" fill="none" stroke="#7c2d12" stroke-width="1.6"/><path d="M-6-2V-8H5L7-12L8-8V-2" fill="#f59e0b"/><circle cx="6" cy="-13" r="2.4" fill="#f59e0b"/></g>` +
  `<g transform="translate(345 46)"><rect x="-14" y="-7" width="10" height="6" fill="#16a34a"/><rect x="-3" y="-9" width="12" height="8" fill="#dc2626"/><rect x="5" y="-13" width="3" height="4" fill="#1c1917"/><circle cx="-11" cy="-1" r="1.6" fill="#1c1917"/><circle cx="-6" cy="-1" r="1.6" fill="#1c1917"/><circle cx="0" cy="-1" r="1.6" fill="#1c1917"/><circle cx="6" cy="-1" r="1.6" fill="#1c1917"/></g>` +
  `<g transform="translate(380 22)"><circle cy="-13" r="3" fill="#fcd9b6"/><path d="M-4-10H4L6 0H-6Z" fill="#7c3aed"/><path d="M-3-15C-2-18 2-18 3-15" fill="#facc15"/></g>` +
  /* La cinta transportadora con sus rodillos. */
  `<rect x="0" y="78" width="400" height="5" fill="#1c1917"/><rect x="0" y="83" width="400" height="5" fill="#44403c"/>` +
  Array.from({ length: 21 }, (_, i) => `<circle cx="${i * 20 + 6}" cy="85.6" r="1.6" fill="#a8a29e"/>`).join("") +
  `<path d="M20 88V100M200 88V100M380 88V100" stroke="#292524" stroke-width="4"/>` +
  `<path d="M150 0V12M250 0V12" stroke="#1c1917" stroke-width=".6"/>`;

/* ---- Pista de hielo ---- */
const PISTA = PINO(18, 60, 1.2, "#0f2a1d") + PINO(48, 56, .9, "#12321f") + PINO(76, 60, 1.1, "#0f2a1d") + PINO(322, 58, 1, "#0f2a1d") + PINO(352, 54, 1.3, "#12321f") + PINO(386, 60, 1, "#0f2a1d") +
  `<path d="M0 66C80 60 160 64 240 61S350 60 400 64V100H0Z" fill="#e6eef8"/>` +
  `<ellipse cx="200" cy="84" rx="170" ry="14" fill="#a5d8f3"/><ellipse cx="200" cy="84" rx="170" ry="14" fill="none" stroke="#f8fafc" stroke-width="2"/>` +
  `<path d="M60 82C120 78 160 86 220 80M150 90C200 86 260 92 320 86" stroke="#fff" stroke-width=".8" opacity=".7" fill="none"/>` +
  `<g fill="#1e293b"><rect x="40" y="44" width="2.4" height="30"/><rect x="358" y="44" width="2.4" height="30"/><rect x="36" y="42" width="10" height="4" rx="1"/><rect x="354" y="42" width="10" height="4" rx="1"/></g>`;

/* ---- La aurora del Polo Norte ---- */
const POLO = `<path d="M0 66L40 44L70 58L110 30L150 56L190 40L230 60L270 34L310 52L350 38L400 56V100H0Z" fill="#1a2a4a"/>` +
  `<path d="M110 30L100 38L108 36L114 40L122 37ZM270 34L262 41L270 39L276 43L282 40ZM350 38L344 43L350 42L356 45Z" fill="#e2e8f0"/>` +
  `<path d="M0 74C70 66 150 72 230 66S350 64 400 70V100H0Z" fill="#dbe7f5"/>` +
  /* El reno en la loma, mirando la aurora. */
  `<g transform="translate(300 64)" fill="#0b1426"><path d="M-10 0C-10-4-6-6 0-6C6-6 9-5 9-2C9 1 6 2 0 2C-6 2-10 2-10 0Z"/><path d="M-8 1V9M-5 2V9M5 2V9M8 1V9" stroke="#0b1426" stroke-width="1.6"/><path d="M7-4L10-12C11-14 14-14 14-12L12-6Z"/><path d="M11-13L9-19M10-17L7-19M13-13L16-19M15-17L18-18" stroke="#0b1426" stroke-width="1"/></g>` +
  `<rect x="70" y="62" width="22" height="14" fill="#2a1a10"/><path d="M66 63L81 52L96 63Z" fill="#f8fafc"/><rect class="nvf-vent" x="76" y="66" width="6" height="5" fill="#fcd34d"/>` +
  PINO(20, 86, 1.3, "#0a1f17") + PINO(46, 90, 1, "#0a1f17") + PINO(140, 88, 1.2, "#0a1f17") + PINO(220, 86, 1.4, "#0a1f17") + PINO(372, 88, 1.3, "#0a1f17");

/* ---- Nochebuena (el premio con los trece) ---- */
const ARBOL = `<path d="M0 86C100 80 300 80 400 86V100H0Z" fill="#e2e8f0" opacity=".9"/>` +
  `<path d="M200 10L178 34H188L168 54H180L156 76H244L220 54H232L212 34H222Z" fill="#14532d" stroke="#052e16" stroke-width=".8"/>` +
  `<path d="M200 10L190 22M178 34L196 32M168 54L194 51M156 76L196 73" stroke="#166534" stroke-width="2" opacity=".8"/>` +
  `<path d="M186 30C196 34 206 33 214 28M176 48C192 54 210 52 226 46M166 68C186 74 214 74 236 66" fill="none" stroke="#facc15" stroke-width="1.2" opacity=".85"/>` +
  `<rect x="194" y="76" width="12" height="8" fill="#5b2a14"/>` +
  `<g><rect x="160" y="78" width="18" height="12" rx="1" fill="#b91c1c"/><rect x="167.4" y="78" width="3" height="12" fill="#facc15"/>` +
  `<rect x="212" y="76" width="22" height="14" rx="1" fill="#1d4ed8"/><rect x="221.4" y="76" width="3" height="14" fill="#fef3c7"/>` +
  `<rect x="182" y="82" width="12" height="8" rx="1" fill="#15803d"/><rect x="236" y="82" width="12" height="8" rx="1" fill="#a21caf"/><rect x="146" y="83" width="12" height="7" rx="1" fill="#f59e0b"/></g>` +
  PINO(40, 88, 1.2, "#0f2a1d") + PINO(80, 90, .9, "#0f2a1d") + PINO(330, 88, 1.1, "#0f2a1d") + PINO(372, 90, 1.3, "#0f2a1d");
const FOCOS_ARBOL = [[194, 24], [206, 26], [186, 38], [200, 40], [214, 37], [180, 50], [192, 52], [208, 51], [220, 48],
  [174, 62], [186, 66], [200, 67], [214, 66], [226, 61], [166, 72], [234, 71]];

export const ESCENAS_NV = {
  nevada: luna("l-nev") + `<i class="nvf-fugaz"></i>` +
    caja(PUEBLO, humo(75, 46) + humo(257.5, 36, -1.6)) + nieve,
  chimenea: `<i class="nvf-ladrillo"></i>` + caja(SALA,
    `<i class="nvf-nieve-v" style="${en(38, 18, "width:14.5%;height:42%")}"></i>` +
    `<i class="nvf-resplandor" style="${en(200, 70)}"></i>` +
    [[188, 0], [200, 1], [212, 2]].map(([x, i]) => `<i class="nvf-llama ${"abc"[i]}" style="${en(x, 86)}"></i>`).join("") +
    Array.from({ length: 6 }, (_, i) => `<i class="nvf-chispa" style="${en(186 + i * 6, 82, `--r:-${(i * .55).toFixed(2)}s`)}"></i>`).join("") +
    [[160, "#dc2626"], [184, "#16a34a"], [216, "#dc2626"], [240, "#1d4ed8"]].map(([x, c], i) => `<i class="nvf-calcetin" style="${en(x, 40, `--r:-${i * .7}s`)}">${CALCETIN(c)}</i>`).join("") +
    [[152, 22], [248, 20]].map(([x, y], i) => `<i class="nvf-vela" style="${en(x, y, `--r:-${i * .4}s`)}"></i>`).join("") +
    [[150, 44], [164, 46], [178, 46], [192, 44], [208, 44], [222, 46], [236, 46], [250, 44], [334, 26], [344, 36], [328, 46], [346, 56], [330, 66], [354, 72]].map(([x, y], i) => foco(x, y, i, .8)).join("")),
  taller: `<i class="nvf-tablas"></i>` +
    `<i class="nvf-lampara" style="left:37.5%;--r:0s">${LAMPARA}</i><i class="nvf-lampara" style="left:62.5%;--r:-1.4s">${LAMPARA}</i>` +
    caja(TALLER,
      `<i class="nvf-engranaje" style="${en(170, 28, "--d:6s")}">${ENGRANAJE("#a16207")}</i><i class="nvf-engranaje r" style="${en(194, 40, "--d:4s;--s:.7")}">${ENGRANAJE("#ca8a04")}</i>` +
      `<i class="nvf-engranaje r" style="${en(226, 24, "--d:5s;--s:.85")}">${ENGRANAJE("#78716c")}</i>` +
      `<i class="nvf-cinta" style="${en(0, 56, "width:100%;height:22%")}"><b>${[["#dc2626", "#facc15"], ["#16a34a", "#fef3c7"], ["#1d4ed8", "#f472b6"], ["#a21caf", "#facc15"], ["#f59e0b", "#dc2626"], ["#0891b2", "#fff"]].concat([["#dc2626", "#facc15"], ["#16a34a", "#fef3c7"], ["#1d4ed8", "#f472b6"], ["#a21caf", "#facc15"], ["#f59e0b", "#dc2626"], ["#0891b2", "#fff"]]).map(([c, k], i) => `<i style="--w:${[2.6, 2.1, 2.4, 1.9, 2.5, 2.2][i % 6]}%">${REGALO(c, k)}</i>`).join("")}</b></i>`) +
    Array.from({ length: 7 }, (_, i) => `<i class="nvf-magia" style="--x:${12 + i * 13}%;--y:${18 + (i * 29) % 40}%;--r:-${(i * .6).toFixed(1)}s"></i>`).join(""),
  patinaje: (() => {
    const g = guirnalda(-10, 4, 410, 4, 9, 22);
    return `<svg class="nvf-cuerda" viewBox="0 0 400 100" preserveAspectRatio="none" aria-hidden="true"><path d="${g.d}" fill="none" stroke="#0f172a" stroke-width=".8" vector-effect="non-scaling-stroke"/></svg>` +
      `<i class="nvf-focos">${g.focos}</i>` +
      caja(PISTA, `<i class="nvf-farola" style="${en(41, 44)}"></i><i class="nvf-farola" style="${en(359, 44)}"></i>` +
        `<i class="nvf-pista" style="${en(40, 66, "width:80%;height:30%")}">` +
        [["#dc2626", "#fef3c7", 9, 0, 70], ["#1d4ed8", "#facc15", 12, -4, 40], ["#16a34a", "#f472b6", 15, -9, 10]].map(([c, b, d, r, y]) => `<i class="nvf-patina" style="--d:${d}s;--r:${r}s;top:${y}%">${PATINADOR(c, b)}</i>`).join("") + `</i>`) + nieve;
  })(),
  boreal: `<i class="nvf-aurora"></i><i class="nvf-aurora a2"></i><i class="nvf-aurora a3"></i><i class="nvf-fugaz"></i><i class="nvf-polar"></i>` +
    caja(POLO) + `<i class="nvf-nieve n2"></i>`,
  polonorte: `<i class="nvf-aurora a2 tenue"></i><i class="nvf-fugaz"></i>` + luna("l-vuelo") +
    `<i class="nvf-nube"></i>` +
    Array.from({ length: 6 }, (_, i) => `<i class="nvf-magia" style="--x:${8 + i * 15}%;--y:${8 + (i * 37) % 46}%;--r:-${(i * .7).toFixed(1)}s"></i>`).join("") +
    `<i class="nvf-vuelo">` +
      `<i class="nvf-estela">${Array.from({ length: 12 }, (_, i) => `<b style="--r:-${(i * .25).toFixed(2)}s;--y:${((i * 7) % 5 - 2) * .9}cqh;--k:${.6 + (i * 3 % 5) * .15}"></b>`).join("")}</i>` +
      `<svg class="nvf-riendas" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d="M${RIENDAS.map(p => p.join(" ")).join("L")}" fill="none" stroke="#0b1026" stroke-width="1" vector-effect="non-scaling-stroke"/></svg>` +
      `<i class="nvf-trineo2">${TRINEO}<i class="nvf-brazo">${BRAZO}</i></i>` +
      RENOS.map(([x, y], i) => `<i class="nvf-reno${i === 3 ? " rodolfo" : ""}" style="left:${x}%;top:${y}%;--r:-${(i * .17).toFixed(2)}s">${RENO}<i class="pa">${PASO_A}</i><i class="pb">${PASO_B}</i></i>`).join("") +
    `</i>` +
    `<i class="nvf-nube n2"></i>`,
  nochebuena: `<i class="nvf-rayos"></i>` + caja(ARBOL,
    `<i class="nvf-estrella" style="${en(200, 9)}"></i>` + FOCOS_ARBOL.map(([x, y], i) => foco(x, y, i, 1.1)).join("") +
    `<i class="nvf-resplandor b" style="${en(200, 84)}"></i>`) + nieve
};
