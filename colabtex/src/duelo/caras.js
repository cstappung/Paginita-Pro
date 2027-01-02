/* Mundos Partidos: las caras, dibujadas a mano en una tira. Siete expresiones:
   0 sereno · 1 serio · 2 grito · 3 dolor · 4 risa de malo · 5 mareado · 6 despierto */
import * as THREE from "three";
import { Taller } from "./mallas.js";
import { h } from "./cuerpos.js";
export const NCARAS = 7; const CW = 512, TAU = Math.PI * 2;
export function caras(id) {
  const cv = document.createElement("canvas"); cv.width = CW * NCARAS; cv.height = CW; const g = cv.getContext("2d"); g.lineCap = g.lineJoin = "round";
  const linea = (c, w, f) => { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); f(); g.stroke(); }, relleno = (c, f) => { g.fillStyle = c; g.beginPath(); f(); g.fill(); }, poli = (...p) => () => { g.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) g.lineTo(p[i], p[i + 1]); g.closePath(); };
  const espiral = (x, y, r, c, w) => linea(c, w, () => { for (let i = 0; i <= 60; i++) { const a = i / 60 * TAU * 2.6, q = r * i / 60; g.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } });
  for (let n = 0; n < NCARAS; n++) {
    g.save(); g.translate(n * CW, 0); g.beginPath(); g.rect(3, 0, CW - 6, CW); g.clip(); g.scale(2, 2);
    if (id === "crupier") crupier(n); else payaso(n); g.restore();
  }
  function crupier(n) {
    const nar = "#241426", ex = 47, ey = 84;
    for (const s of [-1, 1]) {
      g.save(); g.translate(128 + s * ex, ey); g.scale(s, 1);
      if (n === 3) { linea(nar, 7, () => { g.moveTo(-20, -11); g.lineTo(12, 2); g.lineTo(-20, 13); }); relleno(nar, poli(-28, -20, -24, -30, 26, -16, 28, -8)); }
      else if (n === 5) { relleno("#fff", () => g.ellipse(0, 0, 23, 20, 0, 0, TAU)); linea(nar, 4, () => g.ellipse(0, 0, 23, 20, 0, 0, TAU)); espiral(0, 0, 17, "#7a3cff", 4.5); relleno(nar, poli(-24, -26, -20, -34, 26, -38, 26, -30)); }
      else {
        const gr = n === 2, e = gr ? 22 : n === 0 ? 17 : 15, luz = n === 6;
        g.save(); g.beginPath(); if (n === 0) g.ellipse(0, 1, 24, e, 0, 0, TAU); else { g.moveTo(-25, gr ? 2 : 3); g.quadraticCurveTo(-4, gr ? -14 : -5, 27, gr ? -19 : -13); g.quadraticCurveTo(31, 4, 20, e * .8); g.quadraticCurveTo(-4, e + 5, -25, gr ? 2 : 3); } g.fillStyle = luz ? "#fff6c0" : "#fff"; g.fill(); g.clip();
        if (n !== 0) relleno("rgba(120,90,160,.35)", () => g.rect(-30, -24, 64, gr ? 12 : 17));
        const ix = -3, iy = gr ? 1 : 3, ir = gr ? 9.5 : 12.5; relleno(luz ? "#ffb800" : "#0d7a4a", () => g.ellipse(ix, iy, ir, ir * 1.15, 0, 0, TAU)); relleno(luz ? "#fff3a0" : "#35d98e", () => g.ellipse(ix, iy + ir * .42, ir * .72, ir * .55, 0, 0, TAU)); relleno(luz ? "#a84a00" : nar, () => g.ellipse(ix, iy, ir * .45, ir * .6, 0, 0, TAU)); linea(nar, 2.5, () => g.ellipse(ix, iy, ir, ir * 1.15, 0, 0, TAU)); relleno("#fff", () => g.ellipse(ix - 4, iy - 5, 3.6, 4.4, 0, 0, TAU)); relleno("#fff", () => g.arc(ix + 4.5, iy + 5, 1.8, 0, TAU)); g.restore();
        if (n === 0) { linea(nar, 6, () => { g.moveTo(-25, 1); g.quadraticCurveTo(0, -25, 27, -4); }); linea(nar, 2.5, () => { g.moveTo(-14, 17); g.quadraticCurveTo(2, 21, 16, 15); }); linea("#b0684a", 2.5, () => { g.moveTo(-18, -19); g.quadraticCurveTo(2, -29, 22, -17); }); relleno(nar, () => { g.moveTo(-26, -29); g.quadraticCurveTo(0, -47, 30, -31); g.quadraticCurveTo(2, -37, -26, -29); }); }
        else { relleno(nar, () => { g.moveTo(-29, 5); g.quadraticCurveTo(-4, gr ? -17 : -9, 33, gr ? -25 : -19); g.lineTo(30, gr ? -14 : -8); g.quadraticCurveTo(-2, gr ? -8 : 1, -29, 5); }); linea(nar, 2.5, () => { g.moveTo(-10, e + 2); g.quadraticCurveTo(8, e + 2, 20, e * .7); }); const al = n === 4 ? -10 : 0; relleno(nar, () => { g.moveTo(-31, -4); g.quadraticCurveTo(-4, -22 + al, 35, -40 + al); g.quadraticCurveTo(18, -23 + al, -26, 4); g.closePath(); }); linea("#c87850", 2.5, () => { g.moveTo(-30, 8); g.lineTo(-37, 17); }); }
      } g.restore();
    }
    if (n === 2 || n === 6 || n === 1) { linea("#c87850", 3, () => { g.moveTo(122, 62); g.lineTo(125, 76); g.moveTo(134, 62); g.lineTo(131, 76); }); }
    relleno("rgba(205,110,80,.35)", poli(60, 126, 78, 118, 74, 134)); relleno("rgba(205,110,80,.35)", poli(196, 126, 178, 118, 182, 134));
    const by = 157;
    if (n === 0) { linea("#7a2a30", 5, () => { g.moveTo(96, by); g.quadraticCurveTo(128, by + 22, 160, by); }); }
    if (n === 1 || n === 6) { linea("#7a2a30", 5, () => { g.moveTo(103, by + 11); g.quadraticCurveTo(128, by + 3, 153, by + 11); }); linea("#c87850", 2.5, () => { g.moveTo(116, by + 22); g.lineTo(140, by + 22); }); }
    if (n === 2) { const b = () => { g.moveTo(88, by - 2); g.quadraticCurveTo(128, by - 12, 168, by - 2); g.quadraticCurveTo(172, by + 52, 128, by + 56); g.quadraticCurveTo(84, by + 52, 88, by - 2); }; relleno("#4c0a18", b); g.save(); g.beginPath(); b(); g.clip(); relleno("#e5525c", () => g.ellipse(128, by + 50, 30, 18, 0, 0, TAU)); relleno("#fff", () => { g.moveTo(84, by - 12); g.lineTo(172, by - 12); g.lineTo(166, by + 9); g.quadraticCurveTo(128, by + 3, 90, by + 9); }); relleno("#fff", poli(96, by + 60, 104, by + 46, 152, by + 46, 160, by + 60)); g.restore(); linea(nar, 3.5, b); }
    if (n === 3) { const b = () => g.ellipse(128, by + 14, 27, 17, 0, 0, TAU); relleno("#4c0a18", b); g.save(); g.beginPath(); b(); g.clip(); relleno("#fff", () => { g.rect(96, by - 6, 64, 14); g.rect(96, by + 22, 64, 12); }); g.restore(); linea(nar, 3.5, b); }
    if (n === 4) { const b = () => { g.moveTo(94, by + 6); g.quadraticCurveTo(136, by + 14, 170, by - 8); g.quadraticCurveTo(160, by + 24, 126, by + 24); g.quadraticCurveTo(104, by + 22, 94, by + 6); }; relleno("#fff", b); linea("#c9b8c8", 2, () => { for (let i = 0; i < 6; i++) { g.moveTo(106 + i * 11, by); g.lineTo(106 + i * 11, by + 26); } }); linea(nar, 4, b); }
    if (n === 5) linea("#7a2a30", 5, () => { g.moveTo(98, by + 10); for (let i = 1; i < 7; i++) g.lineTo(98 + i * 10, by + 10 + (i % 2 ? -7 : 7)); });
  }
  function payaso(n) {
    const nar = "#1a0d16", ro = "#e01030";
    if (n !== 0) { for (const s of [-1, 1]) { relleno("rgba(190,70,0,.45)", () => { g.moveTo(128 + s * 14, 62); g.quadraticCurveTo(128 + s * 62, 124, 128 + s * 100, 62); g.quadraticCurveTo(128 + s * 70, 30, 128 + s * 14, 62); }); } }
    for (const s of [-1, 1]) {
      g.save(); g.translate(128 + s * 47, 80); g.scale(s, 1);
      if (n === 0) { relleno(nar, () => g.ellipse(0, 0, 14.5, 27, 0, 0, TAU)); relleno("#fff", () => g.ellipse(-4, -11, 5.5, 9, 0, 0, TAU)); relleno("#fff", () => g.arc(5, 11, 3, 0, TAU)); linea(nar, 6, () => { g.moveTo(-18, -40); g.quadraticCurveTo(0, -57, 21, -42); }); relleno("rgba(255,60,60,.55)", () => g.ellipse(33, 46, 18, 13, 0, 0, TAU)); relleno(ro, poli(-4, 31, 4, 31, 0, 50)); relleno(ro, poli(-4, -31, 4, -31, 0, -44)); }
      else if (n === 3) { linea(nar, 11, () => { g.moveTo(-18, -18); g.lineTo(18, 18); g.moveTo(18, -18); g.lineTo(-18, 18); }); }
      else if (n === 5) { relleno("#fffbe8", () => g.ellipse(0, 0, 28, 30, 0, 0, TAU)); linea(nar, 5, () => g.ellipse(0, 0, 28, 30, 0, 0, TAU)); espiral(0, 0, 23, "#7a3cff", 6); }
      else {
        const luz = n === 6 || n === 4, ojo = () => { g.moveTo(-28, 10); g.quadraticCurveTo(-6, 34, 32, 10); g.quadraticCurveTo(40, -8, 37, -30); g.lineTo(-28, -2); g.closePath(); };
        relleno(n === 6 ? "#2a0410" : "#fffbe0", ojo); g.save(); g.beginPath(); ojo(); g.clip(); if (n !== 6) relleno("rgba(150,60,40,.35)", poli(-30, -4, 40, -34, 40, -20, -30, 8));
        const r = n === 2 ? 7 : 10.5; if (luz) relleno(n === 6 ? "rgba(255,40,40,.55)" : "rgba(255,40,40,.3)", () => g.arc(3, 5, r * 1.9, 0, TAU)); relleno(luz ? "#ff1a30" : "#c81838", () => g.arc(3, 5, r, 0, TAU)); relleno(n === 6 ? "#ffe9a0" : nar, () => g.ellipse(3, 5, r * .32, r * .8, 0, 0, TAU)); relleno("#fff", () => g.arc(-1, 1, 2.4, 0, TAU)); g.restore();
        relleno(nar, () => { g.moveTo(-34, 3); g.quadraticCurveTo(8, -10, 43, -32); g.lineTo(54, -56); g.quadraticCurveTo(14, -26, -34, -17); g.closePath(); }); linea(nar, 4, () => { g.moveTo(-28, 10); g.quadraticCurveTo(-6, 34, 32, 10); g.quadraticCurveTo(40, -8, 37, -30); });
        relleno(ro, () => { g.moveTo(2, 27); g.lineTo(13, 25); g.quadraticCurveTo(10, 46, 15, 62); g.quadraticCurveTo(2, 44, 2, 27); });
      } g.restore();
    }
    if (n === 0) { linea(ro, 11, () => { g.moveTo(50, 138); g.quadraticCurveTo(128, 232, 206, 138); }); for (const x of [50, 206]) relleno(ro, () => g.arc(x, 136, 11, 0, TAU)); linea(nar, 3, () => { g.moveTo(58, 142); g.quadraticCurveTo(128, 226, 198, 142); }); }
    else if (n === 3 || n === 5) { linea(ro, 10, () => { g.moveTo(66, 190); g.lineTo(92, 168); g.lineTo(118, 192); g.lineTo(144, 168); g.lineTo(170, 192); g.lineTo(194, 170); }); if (n === 5) { relleno("#ff6a8a", () => { g.moveTo(118, 186); g.quadraticCurveTo(122, 226, 140, 222); g.quadraticCurveTo(156, 216, 146, 180); }); linea(nar, 3, () => { g.moveTo(133, 190); g.lineTo(137, 210); }); } }
    else {
      const ab = n === 2 ? 64 : 34, y0 = 130, boca = () => { g.moveTo(34, y0 - 10); g.quadraticCurveTo(128, y0 + 34, 222, y0 - 10); g.quadraticCurveTo(212, y0 + 34 + ab, 128, y0 + 42 + ab); g.quadraticCurveTo(44, y0 + 34 + ab, 34, y0 - 10); };
      linea(ro, 15, boca); relleno(n === 2 || n === 6 ? "#3c0414" : "#fffbe8", boca); g.save(); g.beginPath(); boca(); g.clip();
      if (n === 2 || n === 6) { if (n === 2) relleno("#d8304a", () => g.ellipse(128, y0 + 100, 46, 30, 0, 0, TAU)); g.fillStyle = "#fffbe8"; for (let i = 0; i < 11; i++) { const x = 30 + i * 18, q = (x + 9 - 128) / 94, yt = y0 + 15 - 23 * q * q, lg = n === 6 ? 20 : 25; poli(x - 1, yt - 14, x + 19, yt - 14, x + 9, yt + lg)(); g.beginPath(); poli(x - 1, yt - 14, x + 19, yt - 14, x + 9, yt + lg)(); g.fill(); const yb = y0 + 42 + ab - 30 * q * q; g.beginPath(); poli(x - 1, yb + 14, x + 19, yb + 14, x + 9, yb - lg)(); g.fill(); } }
      else { relleno("rgba(190,140,90,.35)", () => { g.moveTo(30, y0 - 14); g.quadraticCurveTo(128, y0 + 34, 226, y0 - 14); g.lineTo(226, y0 + 2); g.quadraticCurveTo(128, y0 + 48, 30, y0 + 2); }); linea(nar, 4, () => { for (let i = 0; i < 10; i++) { const x = 48 + i * 18; g.moveTo(x, y0 - 10); g.lineTo(x + (x - 128) * -.07, y0 + 92); } g.moveTo(34, y0 + 8); g.quadraticCurveTo(128, y0 + 58, 222, y0 + 8); }); }
      g.restore(); linea(nar, 3.5, boca);
    }
  }
  const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 4; return tx;
}
/* La cara es una lámina pegada a la misma fórmula de la cabeza. */
export function mallaCara(d) { const t = new Taller(), n = 22, P2 = new THREE.Vector3(); t.superficie((u, v, P) => { d.fn(u, d.v0 + (d.v1 - d.v0) * v, P2); P.copy(P2); }, { u0: -d.lx, u1: d.lx, nu: n, nv: n, color: "#fff", hueso: h.cabeza, voltea: true }); return t.geometria(); }
