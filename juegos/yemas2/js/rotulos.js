// Lo pintado sobre las paredes y el piso: letreros, afiches, tiza, manchas de
// yema y grietas. Todo va en una sola lámina, así cuesta un solo dibujo.

import * as THREE from 'three';
import { Laminas } from './ambiente.js';
import { dado } from './cosas.js';
import { ZONAS, PUERTAS, MAQUINAS, BEBIDAS } from './mapa.js';

const P = Math.PI, IMP = 'Impact, "Arial Narrow Bold", "Haettenschweiler", sans-serif', SER = 'Georgia, "Times New Roman", serif', MANO = '"Segoe Print", "Bradley Hand", "Comic Sans MS", cursive';

// Desgaste: come alfa en motas y rayones para que nada se vea recién impreso.
export function gasta(g, w, h, r, cuanto = 1) {
  g.globalCompositeOperation = 'destination-out';
  for (let i = 0; i < 260 * cuanto; i++) { g.fillStyle = `rgba(0,0,0,${0.15 + r() * 0.6})`; const s = r() ** 4 * 9 + 0.6; g.beginPath(); g.ellipse(r() * w, r() * h, s * (1 + r()), s * 0.6, r() * P, 0, P * 2); g.fill(); }
  for (let i = 0; i < 16 * cuanto; i++) { g.strokeStyle = `rgba(0,0,0,${0.2 + r() * 0.4})`; g.lineWidth = 0.5 + r() * 1.5; const x = r() * w, y = r() * h; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (r() - 0.5) * 60, y + (r() - 0.3) * 50); g.stroke(); }
  g.globalCompositeOperation = 'source-over';
}
export function sucio(g, w, h, r, color = '60,38,18') { // óxido y polvo que chorrea desde arriba
  for (let i = 0; i < 14; i++) { const x = r() * w, l = h * (0.2 + r() * 0.8), d = g.createLinearGradient(0, 0, 0, l); d.addColorStop(0, `rgba(${color},${0.12 + r() * 0.25})`); d.addColorStop(1, `rgba(${color},0)`); g.fillStyle = d; g.fillRect(x, 0, 2 + r() * 10, l); }
}
export const cabe = (g, t, fam, w, px, peso = '') => { g.font = `${peso} ${px}px ${fam}`; const m = g.measureText(t).width; if (m > w) g.font = `${peso} ${px * w / m}px ${fam}`; };
export const letrero = (t, fondo, tinta, sem, sub) => (g, w, h) => {
  const r = dado(sem); g.fillStyle = fondo; g.fillRect(0, 0, w, h); g.strokeStyle = tinta; g.lineWidth = 5; g.strokeRect(9, 9, w - 18, h - 18); g.fillStyle = tinta; g.textAlign = 'center'; g.textBaseline = 'middle';
  cabe(g, t, IMP, w - 54, h * (sub ? 0.5 : 0.66)); g.fillText(t, w / 2, h * (sub ? 0.42 : 0.53)); if (sub) { cabe(g, sub, SER, w - 80, h * 0.17, 'italic'); g.fillText(sub, w / 2, h * 0.78); }
  sucio(g, w, h, r); gasta(g, w, h, r, 0.9);
};
export const tiza = (lineas, sem, color = '236,232,220') => (g, w, h) => {
  const r = dado(sem), a = h / lineas.length; g.textAlign = 'center'; g.textBaseline = 'middle';
  lineas.forEach((t, i) => { for (let k = 0; k < 3; k++) { cabe(g, t, MANO, w * 0.94, a * 0.72, 'bold'); g.fillStyle = `rgba(${color},${0.38})`; g.fillText(t, w / 2 + (r() - 0.5) * 2.4, a * (i + 0.5) + (r() - 0.5) * 2.4); } }); gasta(g, w, h, r, 1.6);
};
export const yema = sem => (g, w, h) => {
  const r = dado(sem), c = w / 2, R = w * 0.27; const borron = (k, col) => { g.fillStyle = col; g.beginPath(); const n = 26, s = dado(sem + 7); for (let i = 0; i <= n; i++) { const a = i / n * P * 2, q = R * k * (0.75 + 0.55 * (i === n ? dado(sem + 7)() : s()) ** 2); i ? g.lineTo(c + Math.cos(a) * q, c + Math.sin(a) * q) : g.moveTo(c + Math.cos(a) * q, c + Math.sin(a) * q); } g.closePath(); g.fill(); };
  g.filter = 'blur(3px)'; borron(1.35, 'rgba(120,112,92,.16)'); borron(1.02, 'rgba(58,28,6,.8)'); g.filter = 'blur(2px)'; borron(0.94, 'rgba(112,58,8,.85)'); borron(0.55, 'rgba(146,84,14,.6)');
  for (let i = 0; i < 26; i++) { const a = r() * P * 2, q = R * (0.9 + r() * 0.85), s = 1 + r() ** 3 * 9; g.fillStyle = `rgba(104,54,8,${0.5 + r() * 0.4})`; g.beginPath(); g.ellipse(c + Math.cos(a) * q, c + Math.sin(a) * q, s * (1 + r()), s * 0.7, a, 0, P * 2); g.fill(); } g.filter = 'none';
};
export const chorreo = sem => (g, w, h) => { // yema tirada contra la pared
  const r = dado(sem); g.filter = 'blur(1px)'; for (let i = 0; i < 40; i++) { const x = w * (0.5 + (r() - 0.5) * 0.8 * r()), y = h * (0.1 + r() * 0.3), s = 2 + r() * 13, l = r() ** 2 * h * 0.6; g.fillStyle = `rgba(${84 + r() * 44 | 0},${42 + r() * 24 | 0},8,${0.5 + r() * 0.4})`; g.beginPath(); g.ellipse(x, y, s * 1.2, s, 0, 0, P * 2); g.fill(); g.fillRect(x - s * 0.18, y, s * 0.36, l); g.beginPath(); g.arc(x, y + l, s * 0.26, 0, P * 2); g.fill(); } g.filter = 'none';
};
export const mancha = sem => (g, w, h) => { const r = dado(sem); for (let i = 0; i < 9; i++) { const x = w * (0.35 + r() * 0.3), y = h * (0.35 + r() * 0.3), R = w * (0.12 + r() * 0.2), d = g.createRadialGradient(x, y, 0, x, y, R); d.addColorStop(0, 'rgba(8,7,6,.42)'); d.addColorStop(0.75, 'rgba(8,7,6,.26)'); d.addColorStop(1, 'rgba(8,7,6,0)'); g.fillStyle = d; g.fillRect(0, 0, w, h); } };
export const quiebre = sem => (g, w, h) => {
  const r = dado(sem); g.lineCap = 'round'; const rama = (x, y, a, l, e) => { if (l < 6 || e < 0.4) return; const X = x + Math.cos(a) * l, Y = y + Math.sin(a) * l; g.strokeStyle = 'rgba(6,5,5,.85)'; g.lineWidth = e; g.beginPath(); g.moveTo(x, y); g.lineTo(X, Y); g.stroke(); g.strokeStyle = 'rgba(210,200,185,.18)'; g.lineWidth = e * 0.6; g.beginPath(); g.moveTo(x + 1.5, y + 1.5); g.lineTo(X + 1.5, Y + 1.5); g.stroke(); rama(X, Y, a + (r() - 0.5) * 1.1, l * (0.8 + r() * 0.25), e * 0.86); if (r() < 0.4) rama(X, Y, a + (r() < 0.5 ? -1 : 1) * (0.5 + r()), l * 0.7, e * 0.6); };
  rama(w * 0.5, 4, P / 2 + (r() - 0.5) * 0.5, h * 0.12, 4);
};
export const afiche = (sem, pinta) => (g, w, h) => { const r = dado(sem); g.save(); pinta(g, w, h, r); g.restore(); g.fillStyle = 'rgba(94,62,22,.22)'; g.fillRect(0, 0, w, h); sucio(g, w, h, r, '50,34,14'); g.globalCompositeOperation = 'destination-out'; for (const [x, y] of [[0, 0], [w, 0], [w, h], [0, h]]) { const s = 8 + r() * 46; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (x ? -s : s), y); g.lineTo(x + (x ? -s : s) * 0.3, y + (y ? -s : s) * 0.4); g.lineTo(x, y + (y ? -s : s)); g.fill(); } g.globalCompositeOperation = 'source-over'; gasta(g, w, h, r, 0.7); };
export const ovo = (g, x, y, r) => { g.beginPath(); for (let i = 0; i <= 40; i++) { const a = i / 40 * P * 2, s = Math.sin(a), k = 1 + 0.16 * s; g.lineTo(x + Math.cos(a) * r * k * 0.8, y + s * r * 1.08); } g.closePath(); };

// El frente de una maquina de bebidas: rayos, un frasco con su simbolo y el nombre.
const SIMBOLO = {
  segundo: g => { g.beginPath(); g.moveTo(0, 24); g.bezierCurveTo(-34, 0, -20, -26, 0, -10); g.bezierCurveTo(20, -26, 34, 0, 0, 24); g.fill(); },
  dura: g => { g.beginPath(); g.moveTo(0, -26); g.lineTo(23, -15); g.quadraticCurveTo(22, 14, 0, 26); g.quadraticCurveTo(-22, 14, -23, -15); g.fill(); },
  batida: g => { for (let i = -2; i < 3; i++) { g.beginPath(); g.ellipse(0, 6, Math.abs(i) * 9 + 1, 20, 0, 0, P * 2); g.stroke(); } g.fillRect(-3, -28, 6, 16); },
  doble: g => { for (const x of [-11, 11]) { g.beginPath(); g.ellipse(x, 2, 11, 17, 0, 0, P * 2); g.fill(); } },
  patas: g => { g.beginPath(); g.moveTo(6, -27); g.lineTo(-15, 4); g.lineTo(-2, 4); g.lineTo(-7, 27); g.lineTo(16, -5); g.lineTo(3, -5); g.fill(); },
  canasta: g => { for (let i = -1; i < 2; i++) { g.beginPath(); g.ellipse(i * 14, i ? 2 : -7, 8, 12, 0, 0, P * 2); g.fill(); } g.fillRect(-25, 10, 50, 6); g.fillRect(-20, 16, 40, 8); },
  gaviota: g => { g.beginPath(); g.moveTo(-30, 0); g.quadraticCurveTo(0, -30, 30, 0); g.quadraticCurveTo(0, 26, -30, 0); g.fill(); g.fillStyle = '#14343a'; g.beginPath(); g.arc(0, -1, 11, 0, P * 2); g.fill(); g.fillStyle = '#fff6da'; g.beginPath(); g.arc(4, -5, 3.4, 0, P * 2); g.fill(); },
  erizo: g => { for (let i = 0; i < 14; i++) { g.save(); g.rotate(i / 14 * P * 2); g.beginPath(); g.moveTo(-4, -12); g.lineTo(0, -30); g.lineTo(4, -12); g.fill(); g.restore(); } g.beginPath(); g.arc(0, 0, 15, 0, P * 2); g.fill(); },
};
const frente = (b, id) => (g, w, h) => {
  const c = '#' + b.color.toString(16).padStart(6, '0'), r = dado(id.length * 7 + 3);
  g.fillStyle = '#e2d6b4'; g.fillRect(0, 0, w, h); g.save(); g.beginPath(); g.rect(8, 8, w - 16, h - 16); g.clip(); g.translate(w / 2, h * 0.43);
  g.fillStyle = c; g.globalAlpha = 0.85; for (let i = 0; i < 18; i++) { g.rotate(P / 9); g.beginPath(); g.moveTo(0, 0); g.lineTo(-19, -230); g.lineTo(19, -230); g.fill(); } g.globalAlpha = 1;
  g.fillStyle = '#f3ead0'; g.beginPath(); g.arc(0, 0, 70, 0, P * 2); g.fill(); g.strokeStyle = '#2a211a'; g.lineWidth = 5; g.stroke();
  g.fillStyle = c; g.beginPath(); g.moveTo(-15, -58); g.lineTo(15, -58); g.lineTo(15, -42); g.bezierCurveTo(62, -20, 52, 54, 0, 54); g.bezierCurveTo(-52, 54, -62, -20, -15, -42); g.fill(); g.lineWidth = 4; g.stroke();
  g.fillStyle = g.strokeStyle = '#fff6da'; g.translate(0, 6); g.lineWidth = 3; SIMBOLO[id](g); g.restore();
  g.fillStyle = '#2a211a'; g.fillRect(8, h - 66, w - 16, 50); g.fillStyle = '#f3e3b4'; g.textAlign = 'center'; g.textBaseline = 'middle'; let t = 34; do g.font = `italic 900 ${t--}px Georgia, serif`; while (g.measureText(b.nombre).width > w - 34); g.fillText(b.nombre, w / 2, h - 40);
  g.fillStyle = 'rgba(70,44,22,.22)'; for (let i = 0; i < 60; i++) g.fillRect(r() * w, r() * h, 1 + r() * 9, 1 + r() * 2); g.fillStyle = 'rgba(50,26,12,.5)'; for (let i = 0; i < 9; i++) { const s = r() < 0.5; g.beginPath(); g.arc(s ? r() * w : (r() < 0.5 ? 0 : w), s ? h : r() * h, 3 + r() * 9, 0, P * 2); g.fill(); }
};
export class Rotulos extends Laminas {
  constructor() { super(2048); this.yes = new Map(); }

  arma() {
    const D = (id, w, h, f) => this.dibuja(id, w, h, f), G = 0.262;
    D('nidal', 760, 170, letrero('EL NIDAL', '#6d1f14', '#eadfc2', 11, 'Avícola e Incubadora · desde 1931'));
    const cart = { galpon: ['GALPÓN DE POSTURA', '#24443a'], incub: ['SALA DE INCUBACIÓN', '#24443a'], frio: ['CÁMARA FRÍA', '#1f3d5c'], maq: ['SALA DE MÁQUINAS', '#5c4a14'], lab: ['LABORATORIO', '#e2dcc6'], silo: ['SILO 3', '#5c4a14'], sal: ['PATIO DEL SILO', '#24443a'], rec: ['RECEPCIÓN', '#6d1f14'] };
    let s = 20; for (const [k, [t, c]] of Object.entries(cart)) D(k, 420, 96, letrero(t, c, k === 'lab' ? '#8a1c12' : '#e6dcc0', s++));
    D('alta', 230, 230, (g, w, h) => { const r = dado(5); g.fillStyle = '#d9a514'; g.beginPath(); g.moveTo(w / 2, 6); g.lineTo(w - 6, h - 40); g.lineTo(6, h - 40); g.closePath(); g.fill(); g.lineWidth = 9; g.strokeStyle = '#141210'; g.lineJoin = 'round'; g.stroke(); g.fillStyle = '#141210'; g.beginPath(); [[124, 52], [88, 122], [114, 122], [100, 172], [146, 102], [118, 102], [136, 52]].forEach(([x, y]) => g.lineTo(x, y)); g.fill(); g.textAlign = 'center'; cabe(g, 'ALTA TENSIÓN', IMP, w - 10, 34); g.fillStyle = '#d9a514'; g.fillText('ALTA TENSIÓN', w / 2, h - 8); gasta(g, w, h, r, 0.5); });
    D('afUno', 260, 380, afiche(31, (g, w, h) => { g.fillStyle = '#d8c79a'; g.fillRect(0, 0, w, h); g.fillStyle = '#b8331d'; g.beginPath(); g.arc(w / 2, h * 0.5, 104, 0, P * 2); g.fill(); g.fillStyle = '#d8c79a'; for (let i = 0; i < 20; i++) { g.save(); g.translate(w / 2, h * 0.5); g.rotate(i / 20 * P * 2); g.fillRect(-2, -160, 4, 48); g.restore(); } ovo(g, w / 2, h * 0.5, 74); g.fillStyle = '#f3ead2'; g.fill(); g.strokeStyle = '#2a1a10'; g.lineWidth = 4; g.stroke(); g.fillStyle = '#2a1a10'; g.beginPath(); g.arc(w / 2 - 20, h * 0.47, 6, 0, 7); g.arc(w / 2 + 20, h * 0.47, 6, 0, 7); g.fill(); g.beginPath(); g.arc(w / 2, h * 0.51, 20, 0.2, P - 0.2); g.stroke(); g.textAlign = 'center'; cabe(g, 'UN HUEVO', IMP, w - 30, 58); g.fillText('UN HUEVO', w / 2, 62); cabe(g, 'AL DÍA', IMP, w - 30, 58); g.fillText('AL DÍA', w / 2, h - 46); cabe(g, 'y mañana será otro día', SER, w - 60, 20, 'italic'); g.fillText('y mañana será otro día', w / 2, h - 18); }));
    D('afTurno', 260, 380, afiche(32, (g, w, h) => { g.fillStyle = '#1f3a46'; g.fillRect(0, 0, w, h); g.fillStyle = '#e8b53a'; g.beginPath(); g.arc(w / 2, h * 0.62, 90, P, 0); g.fill(); g.fillStyle = '#c96a1c'; g.fillRect(0, h * 0.62, w, 6); g.fillStyle = '#e8dfc4'; g.textAlign = 'center'; cabe(g, 'EL TURNO', IMP, w - 40, 54); g.fillText('EL TURNO', w / 2, 60); cabe(g, 'TERMINA', IMP, w - 40, 54); g.fillText('TERMINA', w / 2, 114); cabe(g, 'AL AMANECER', IMP, w - 30, 40); g.fillText('AL AMANECER', w / 2, h * 0.62 + 60); cabe(g, 'Nadie sale antes de que cante el gallo', SER, w - 30, 18, 'italic'); g.fillText('Nadie sale antes de que cante el gallo', w / 2, h - 30); }));
    D('afLava', 260, 340, afiche(33, (g, w, h) => { g.fillStyle = '#e4e0d0'; g.fillRect(0, 0, w, h); g.fillStyle = '#2f6b52'; g.fillRect(0, 0, w, 74); g.fillStyle = '#e4e0d0'; g.textAlign = 'center'; cabe(g, 'REGLAMENTO', IMP, w - 40, 46); g.fillText('REGLAMENTO', w / 2, 54); g.fillStyle = '#28231c'; g.textAlign = 'left'; ['1. Lávese las manos.', '2. No corra con huevos.', '3. No le hable a la Clueca.', '4. Si golpean desde', '    adentro, no abra.', '5. Los relojes no están', '    malos. Déjelos así.'].forEach((t, i) => { cabe(g, t, SER, w - 40, 21); g.fillText(t, 20, 112 + i * 32); }); }));
    D('afBusca', 260, 340, afiche(34, (g, w, h) => { g.fillStyle = '#cdb98a'; g.fillRect(0, 0, w, h); g.fillStyle = '#2a1a10'; g.textAlign = 'center'; cabe(g, 'SE BUSCA', IMP, w - 40, 60); g.fillText('SE BUSCA', w / 2, 62); g.strokeStyle = '#2a1a10'; g.lineWidth = 3; g.strokeRect(50, 80, 160, 160); g.fillStyle = '#8f7a50'; g.fillRect(52, 82, 156, 156); ovo(g, 130, 168, 56); g.fillStyle = '#e8dcc0'; g.fill(); g.fillStyle = '#2a1a10'; g.fillRect(84, 146, 92, 10); g.fillRect(104, 118, 52, 30); g.beginPath(); g.arc(114, 172, 5, 0, 7); g.arc(146, 172, 5, 0, 7); g.fill(); cabe(g, 'Turno noche completo', SER, w - 40, 24, 'bold'); g.fillText('Turno noche completo', w / 2, 278); cabe(g, 'visto por última vez en el silo', SER, w - 40, 18, 'italic'); g.fillText('visto por última vez en el silo', w / 2, 306); }));
    const T = (id, l, w, h, sem, c) => D(id, w, h, tiza(l, sem, c));
    T('tAbrir', ['NO ABRIR'], 400, 110, 41); T('tEllos', ['ellos no eran', 'los malos'], 360, 170, 42); T('tCanta', ['cuando canten las tres', 'baila'], 400, 160, 43); T('tHora', ['la hora está', 'en las cuatro salas'], 400, 160, 44); T('tCalor', ['tienen frío', 'dales calor'], 340, 170, 45, '222,150,40'); T('tGallo', ['¿dónde está el gallo?'], 440, 90, 46);
    D('cuenta', 300, 130, (g, w, h) => { const r = dado(47); g.strokeStyle = 'rgba(236,232,220,.75)'; g.lineWidth = 4; g.lineCap = 'round'; for (let f = 0; f < 2; f++) for (let k = 0; k < 4; k++) { const x = 16 + k * 72, y = 10 + f * 62; for (let i = 0; i < 4; i++) { g.beginPath(); g.moveTo(x + i * 12, y + r() * 5); g.lineTo(x + i * 12 + r() * 4, y + 46 + r() * 5); g.stroke(); } if (f * 4 + k < 7) { g.beginPath(); g.moveTo(x - 7, y + 38); g.lineTo(x + 46, y + 9); g.stroke(); } } gasta(g, w, h, r, 1); });
    for (let i = 0; i < 4; i++) { D('yema' + i, 200, 200, yema(60 + i * 3)); D('sucio' + i, 128, 128, mancha(80 + i)); } for (let i = 0; i < 2; i++) { D('chorro' + i, 200, 260, chorreo(90 + i)); D('grieta' + i, 200, 260, quiebre(95 + i)); }
    D('franja', 256, 40, (g, w, h) => { const r = dado(99); g.fillStyle = '#c99a12'; g.fillRect(0, 0, w, h); g.fillStyle = '#16130f'; for (let x = -h; x < w; x += 32) { g.beginPath(); g.moveTo(x, h); g.lineTo(x + 16, h); g.lineTo(x + 16 + h, 0); g.lineTo(x + h, 0); g.fill(); } gasta(g, w, h, r, 1.2); });

    // Letreros sobre cada paso, mirando hacia donde uno viene.
    const p = (...a) => this.pega(...a);
    this.maquinas();
    p('nidal', -13.5, 7.5, 44.8, 2, 6.6, 1.9); p('nidal', -4, 4.05, 12 + G, 0, 5.4, 1.2); p('rec', 5.5, 3.3, 12 + G, 0, 1.9, 0.43); p('galpon', -16 + G, 3.55, 21.5, 1, 2.6, 0.6); p('incub', -4.5, 3.18, G, 0, 2.3, 0.52); p('frio', -25.5, 3.5, 4 + G, 0, 2.2, 0.5); p('frio', -16 + G, 3.4, -4.5, 1, 2.2, 0.5);
    p('maq', 16 - G, 3.6, -6.5, 3, 2.4, 0.55); p('lab', 0, 3.32, -20 + G, 0, 2.4, 0.5); p('silo', 25.5, 3.6, -20 + G, 0, 2.2, 0.5); p('sal', 16 - G, 3.3, -30.5, 3, 2.2, 0.5);
    p('alta', 30.2, 2.2, -20 + G, 0, 0.6, 0.6); p('alta', 34 - G, 2.4, -12, 3, 0.7, 0.7); p('alta', 16 + G, 2.3, -3.2, 1, 0.55, 0.55);
    p('afUno', -9.2, 1.75, 12 + G, 0, 0.82, 1.2, { rot: 0.02 }); p('afTurno', 11.8, 1.75, 12 + G, 0, 0.82, 1.2, { rot: -0.03 }); p('afUno', 16 - G, 1.8, 5.2, 3, 0.8, 1.17); p('afLava', 9.4, 1.75, G, 0, 0.8, 1.05, { rot: 0.015 }); p('afBusca', 11, 1.7, G, 0, 0.7, 0.92, { rot: -0.05 });
    p('afLava', -8.2, 1.7, -20 - G, 2, 0.8, 1.05); p('afTurno', -34 + G, 1.8, 9.2, 1, 0.82, 1.2, { rot: 0.03 }); p('afBusca', 9.5, 1.7, -20 + G, 0, 0.7, 0.92, { rot: 0.04 });
    p('tAbrir', -4.5, 1.7, 0.5, 0, 1.6, 0.44, { rot: 0.05 }); p('tEllos', -34 + G, 1.6, -14.6, 1, 1.5, 0.7); p('tCanta', 13, 1.9, 12 - G, 2, 1.5, 0.6); p('tHora', 16 - G, 1.8, -23, 3, 1.3, 0.5); p('tCalor', -20, 1.6, 4 - G, 2, 1.3, 0.65); p('tGallo', 6, 1.9, -20 + G, 0, 1.7, 0.35); p('cuenta', -34 + G, 1.4, 23, 1, 1.1, 0.48); p('cuenta', -3.5, 1.5, -38 + G, 0, 1, 0.43);
    // Franjas de peligro en el piso de las trampas y manchas al azar.
    for (const d of PUERTAS) { const e = d.giro % 2 ? 1 : 0; if (d.id === 'maquinas' || d.id === 'incubadora') for (const k of [-0.75, 0.75]) p('franja', d.x + (e ? k : 0), 0.014, d.z + (e ? 0 : k), e, 3, 0.3, { suelo: true }); }
    const r = dado(2031); for (const z of Object.values(ZONAS)) { const n = Math.round((z.x1 - z.x0) * (z.z1 - z.z0) / 34), al = m => [z.x0 + 1 + r() * (z.x1 - z.x0 - 2), 0.008 + r() * 0.005, z.z0 + 1 + r() * (z.z1 - z.z0 - 2)]; for (let i = 0; i < n; i++) { const q = 1.2 + r() * 2; p('sucio' + (r() * 4 | 0), ...al(), 0, q, q, { suelo: true, rot: r() * 6 }); if (i % 2) { const y = 0.7 + r() * 1.1; p('yema' + (r() * 4 | 0), ...al(), 0, y, y, { suelo: true, rot: r() * 6 }); } } }
    for (const [x, z, g, k] of [[-12.6, G, 0, 0], [16 - G, 9.4, 3, 1], [-16 - G, 12.4, 3, 0], [-28.6, -20 + G, 0, 1], [22, 4 - G, 2, 0], [-12, -38 + G, 0, 1], [16 + G, 1.6, 1, 0], [-16 + G, -12, 1, 1]]) { p('chorro' + k, x, 1.35, z, g, 1.3, 1.7); }
    for (const [x, z, g, k] of [[-2, 12 + G, 0, 0], [-16 + G, 9.5, 1, 1], [-34 + G, 12, 1, 0], [16 - G, -13.5, 3, 1], [4.4, -38 + G, 0, 0], [28, -20 + G, 0, 1]]) p('grieta' + k, x, 2, z, g, 1.5, 2);
  }

  maquinas() {
    for (const q of MAQUINAS) {
      this.dibuja('beb-' + q.id, 250, 250, frente(BEBIDAS[q.id], q.id)); const a = q.giro * P / 2, k = 0.381;
      this.pega('beb-' + q.id, q.x + Math.sin(a) * k, (q.y || 0) + 1.01, q.z + Math.cos(a) * k, q.giro, 0.76, 0.74);
    }
  }

  // Silueta de un arma en tiza, sacada del propio modelo, con su precio abajo.
  tiza(renderer, p, w, caja) {
    const e = new THREE.Scene(), padre = w.parent, z = w.position.z, L = caja.max.z - caja.min.z + 0.16, H = caja.max.y - caja.min.y + 0.16, k = Math.min(300, 460 / L), W = Math.ceil(L * k), A = Math.ceil(H * k), t = new THREE.WebGLRenderTarget(W, A);
    e.overrideMaterial = new THREE.MeshBasicMaterial({ color: 0xffffff, side: THREE.DoubleSide, fog: false }); e.background = new THREE.Color(0); w.position.z = 0; e.add(w);
    const c = new THREE.OrthographicCamera(-L / 2, L / 2, H / 2, -H / 2, 0.1, 6); c.position.z = 3; const px = new Uint8Array(W * A * 4), tm = renderer.toneMapping; renderer.toneMapping = THREE.NoToneMapping;
    renderer.setRenderTarget(t); renderer.render(e, c); renderer.readRenderTargetPixels(t, 0, 0, W, A, px); renderer.setRenderTarget(null); renderer.toneMapping = tm; t.dispose(); e.overrideMaterial.dispose(); w.position.z = z; padre?.add(w);
    const R = 7, d = new Float32Array(W * A).fill(99); // distancia a la silueta, hasta R
    for (let y = 0; y < A; y++) for (let x = 0; x < W; x++) if (px[(y * W + x) * 4] > 90) for (let j = -R; j <= R; j++) for (let i = -R; i <= R; i++) { const X = x + i, Y = y + j; if (X >= 0 && Y >= 0 && X < W && Y < A) { const q = Math.hypot(i, j), n = Y * W + X; if (q < d[n]) d[n] = q; } }
    const abajo = 64, r = dado(p.costo), azar = Float32Array.from({ length: 4096 }, r);
    this.dibuja('arma-' + p.id, W, A + abajo, (g) => {
      const im = new ImageData(W, A); for (let y = 0; y < A; y++) for (let x = 0; x < W; x++) { const q = d[(A - 1 - y) * W + x], n = (y * W + x) * 4, a = azar[(x * 7 + y * 131) & 4095], b = azar[((x >> 3) * 17 + (y >> 3) * 53) & 4095]; im.data[n] = 238; im.data[n + 1] = 236; im.data[n + 2] = 226; im.data[n + 3] = 255 * (q > 2.5 && q < 6.4 ? 0.95 * (a > 0.22 ? 1 : 0.25) * (0.55 + 0.45 * b) : q <= 2.5 ? 0.08 : 0); }
      const cv = document.createElement('canvas'); cv.width = W; cv.height = A; cv.getContext('2d').putImageData(im, 0, 0); g.drawImage(cv, 0, 0); g.translate(0, A); tiza([String(p.costo)], 7)(g, W, abajo);
    });
    const cy = (p.y || 0) + 1.45 - abajo / k / 2; this.pega('arma-' + p.id, p.x + [0, 1, 0, -1][p.giro] * 0.022, cy, p.z + [1, 0, -1, 0][p.giro] * 0.022, p.giro, L, H + abajo / k);
  }
}
