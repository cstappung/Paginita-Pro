/* La escena de un video vertical: 1080 × 1920 con la repetición real
   ocupando todo lo que se pueda. Solo pinta en el contexto que le dan, en
   esas unidades; el panel la escala para la vista previa y el grabador la
   usa a tamaño real.

   Dos maneras de poner la partida:
     - **llena**: el juego se dibuja vertical (aspecto ≥ 1,7) y tapa el cuadro;
     - **en su caja**: un tablero, lo más grande que quepa, con la misma
       partida borrosa detrás para que no quede un marco vacío.
   Encima va siempre lo mismo: quién publica, el número que importa en
   grande (salta cuando cambia), la frase como letrero los primeros segundos,
   el golpe del récord al final y la tarjeta del cierre.

   Lo que hay que leer queda entre los 150 y los 1600 px: TikTok, Reels y
   Shorts tapan lo de abajo con el texto y los botones. */
import { instante, CIERRE } from "./shorts-datos.js";

export const ANCHO = 1080, ALTO = 1920;
const CARTEL = '"Lilita One", "Arial Rounded MT Bold", system-ui, sans-serif', TEXTO = '"IBM Plex Sans", system-ui, sans-serif';
const DIRECCION = "paginita-pro.cl";
const CAJA = { y: 385, h: 1215, w: 1050 };         // donde cabe un tablero
export const LETRERO = 3000;                       // cuánto se queda la frase, en ms

/* Fondo (arriba, abajo), las manchas, la tinta y el color de la dirección. */
const PIEL = {
  bbtan: { a: "#1d2a16", b: "#0b0e0d", m: "#c4f568", tinta: "#f6ffe9", p: "#c4f568", pt: "#141719" },
  aleteo: { a: "#2f8fc4", b: "#123a63", m: "#ffffff", tinta: "#ffffff", p: "#ffd75a", pt: "#1b2a3d" },
  tetris: { a: "#1b2b55", b: "#080c18", m: "#2fd3e8", tinta: "#ffffff", p: "#2fd3e8", pt: "#081220" },
  snake: { a: "#2c5a38", b: "#0d1c13", m: "#c1f45a", tinta: "#f7ffe8", p: "#c1f45a", pt: "#17271e" },
  sortem: { a: "#4b1a86", b: "#12061f", m: "#ff006e", tinta: "#ffffff", p: "#00f5ff", pt: "#1a0a2e" },
  minas: { a: "#3f6b3a", b: "#152a1a", m: "#e8e5cd", tinta: "#fbfcf6", p: "#f6c56b", pt: "#253c30" },
  dosmil: { a: "#8a6a4c", b: "#2f2219", m: "#edc22e", tinta: "#fff8ec", p: "#edc22e", pt: "#3b2b1f" },
  filo: { a: "#3a1f5c", b: "#080611", m: "#35e0ff", tinta: "#ffffff", p: "#35e0ff", pt: "#0b0716" },
  boxhead: { a: "#5a1a1a", b: "#140808", m: "#ffd34d", tinta: "#ffffff", p: "#ffd34d", pt: "#1c0d0a" },
  prodefender: { a: "#2a2358", b: "#0c0a1e", m: "#ffcf4d", tinta: "#ffffff", p: "#ffcf4d", pt: "#17122e" },
  snaketd: { a: "#1f7fa8", b: "#0c2f4d", m: "#a8f06a", tinta: "#ffffff", p: "#a8f06a", pt: "#10293d" },
  propac: { a: "#1c2470", b: "#070a22", m: "#ffe14d", tinta: "#ffffff", p: "#ffe14d", pt: "#0c1030" },
  protiles: { a: "#43207a", b: "#0d0720", m: "#ff8ad8", tinta: "#ffffff", p: "#ff8ad8", pt: "#1a0d33" },
  "tetris-elo": { a: "#1b2b55", b: "#080c18", m: "#ffd23f", tinta: "#ffffff", p: "#ffd23f", pt: "#0a1020" },
  typerace: { a: "#5a2d6e", b: "#150f24", m: "#ffc443", tinta: "#ffffff", p: "#ffc443", pt: "#1a1420" },
  trigon: { a: "#24344f", b: "#0a101c", m: "#7fe0ff", tinta: "#ffffff", p: "#7fe0ff", pt: "#0f1828" }
};

const caja = (ctx, x, y, w, h, r) => { ctx.beginPath(); if (ctx.roundRect) ctx.roundRect(x, y, w, h, r); else ctx.rect(x, y, w, h); };

/* Parte un texto en renglones que quepan en `ancho` con la fuente puesta. */
export function renglones(ctx, t, ancho) {
  const out = [];
  let linea = "";
  for (const p of String(t || "").trim().split(/\s+/)) {
    const con = linea ? linea + " " + p : p;
    if (linea && ctx.measureText(con).width > ancho) { out.push(linea); linea = p; } else linea = con;
  }
  if (linea) out.push(linea);
  return out;
}
/* El tamaño más grande con que el texto cabe en `max` renglones. */
function cabe(ctx, t, ancho, max, desde, hasta) {
  let l = [];
  for (let s = desde; s >= hasta; s -= 4) {
    ctx.font = `400 ${s}px ${CARTEL}`;
    l = renglones(ctx, t, ancho);
    if (l.length <= max && l.every(x => ctx.measureText(x).width <= ancho)) {
      // Renglones parejos: el ancho más chico que no agrega otro (sin una palabra sola abajo).
      for (let w = ancho - 40; l.length > 1 && w > 200; w -= 40) { const m = renglones(ctx, t, w); if (m.length > l.length || m.some(x => ctx.measureText(x).width > w)) break; l = m; }
      return { l, s };
    }
  }
  return { l: l.slice(0, max), s: hasta };
}

const acota = x => Math.max(0, Math.min(1, x)), frena = x => 1 - Math.pow(1 - acota(x), 3);
/* Llega pasándose un poco: así aparecen los letreros. */
const rebota = x => { x = acota(x); return 1 + 2.70158 * Math.pow(x - 1, 3) + 1.70158 * Math.pow(x - 1, 2); };
/* Azar fijo: el mismo instante se pinta siempre igual. */
const azar = n => { const x = Math.sin(n * 127.1 + 11.7) * 43758.5453; return x - Math.floor(x); };

function fondo(ctx, piel, t) {
  const g = ctx.createLinearGradient(0, 0, 0, ALTO);
  g.addColorStop(0, piel.a); g.addColorStop(1, piel.b);
  ctx.fillStyle = g; ctx.fillRect(0, 0, ANCHO, ALTO);
  // Tres manchas de luz que se mecen despacio.
  for (const [x, y, r, f] of [[180, 330, 520, 0], [940, 1010, 600, 2], [250, 1700, 560, 4]]) {
    const cx = x + Math.sin(t * 0.35 + f) * 70, cy = y + Math.cos(t * 0.28 + f) * 60;
    const m = ctx.createRadialGradient(cx, cy, 0, cx, cy, r);
    m.addColorStop(0, piel.m + "2e"); m.addColorStop(1, piel.m + "00");
    ctx.fillStyle = m; ctx.fillRect(cx - r, cy - r, 2 * r, 2 * r);
  }
}
/* La partida borrosa de fondo: una copia diminuta del cuadro anterior,
   estirada. Achicar y agrandar ya desenfoca, y cuesta casi nada. */
let mini = null;
function copia(ctx, x, y, w, h) {
  if (!ctx.canvas || typeof document === "undefined" || !ctx.getTransform) return;
  if (!mini) { mini = document.createElement("canvas"); mini.width = 27; mini.height = 48; }
  const m = ctx.getTransform(), g = mini.getContext("2d");
  const lado = Math.min(w, h * 9 / 16), alto = lado * 16 / 9;                    // el trozo de en medio, con la forma del cuadro
  g.imageSmoothingQuality = "high"; g.globalAlpha = 0.35;                        // se funde con el anterior: sin parpadeos
  g.drawImage(ctx.canvas, m.e + (x + (w - lado) / 2) * m.a, m.f + (y + (h - alto) / 2) * m.d, lado * m.a, alto * m.d, 0, 0, 27, 48);
  g.globalAlpha = 1;
}
function borroso(ctx, piel, t) {
  fondo(ctx, piel, t);
  if (!mini) return;
  const k = 1.12 + 0.03 * Math.sin(t * 0.5), w = ANCHO * k, h = ALTO * k;
  ctx.save();
  ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = "high";
  ctx.globalAlpha = 0.62; ctx.drawImage(mini, (ANCHO - w) / 2, (ALTO - h) / 2, w, h);
  ctx.globalAlpha = 0.42; ctx.fillStyle = piel.b; ctx.fillRect(0, 0, ANCHO, ALTO);
  ctx.restore();
}
/* Rayos que giran desde (cx, cy): el fondo del récord y del cierre. */
function rayos(ctx, piel, t, cx, cy, alfa) {
  ctx.save(); ctx.translate(cx, cy); ctx.rotate(t * 0.25); ctx.globalAlpha = alfa; ctx.fillStyle = piel.p;
  for (let i = 0; i < 14; i++) { ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, 1500, i * Math.PI / 7, i * Math.PI / 7 + 0.2); ctx.closePath(); ctx.fill(); }
  ctx.restore();
}
function papelitos(ctx, piel, ms) {
  const s = ms / 1000, colores = [piel.p, "#ffffff", "#ff5d8f", "#4de1ff", "#ffd23f"];
  for (let i = 0; i < 90; i++) {
    const lado = i % 2 ? 1 : -1, v = 700 + azar(i) * 1100, a = 0.5 + azar(i + 200) * 0.9;
    const x = ANCHO / 2 + lado * (560 - Math.cos(a) * v * s * 0.9), y = 1250 - Math.sin(a) * v * s * 1.5 + 1500 * s * s;
    if (y > ALTO + 40) continue;
    ctx.save(); ctx.translate(x, y); ctx.rotate(azar(i + 400) * 6 + s * (4 + azar(i + 500) * 8));
    ctx.fillStyle = colores[i % colores.length]; ctx.fillRect(-13, -7 * Math.cos(s * 9 + i), 26, 14 * Math.cos(s * 9 + i)); ctx.restore();
  }
}
/* Letra con borde: se lee encima de cualquier juego. */
function rotulo(ctx, t, x, y, tam, color, borde, max) {
  ctx.font = `400 ${tam}px ${CARTEL}`; ctx.lineJoin = "round"; ctx.lineWidth = tam * 0.17; ctx.strokeStyle = borde;
  ctx.strokeText(t, x, y, max); ctx.fillStyle = color; ctx.fillText(t, x, y, max);
}
/* La pastilla con la dirección, centrada en x. */
function direccion(ctx, piel, y, alto) {
  ctx.font = `400 ${Math.round(alto * 0.56)}px ${CARTEL}`;
  const w = ctx.measureText(DIRECCION).width + alto * 1.1;
  ctx.fillStyle = piel.p; caja(ctx, (ANCHO - w) / 2, y, w, alto, alto / 2); ctx.fill();
  ctx.fillStyle = piel.pt; ctx.textAlign = "center"; ctx.textBaseline = "middle";
  ctx.fillText(DIRECCION, ANCHO / 2, y + alto * 0.53);
}

/* Los que se leen antes del número: «ronda 12», no «12 ronda». */
const DELANTE = new Set(["ronda", "nivel"]);
const enLetras = v => typeof v === "number" ? Math.round(v).toLocaleString("es-CL") : String(v);
/* `vivo` recuerda la última cifra y cuándo cambió, para que salte. Un paso
   atrás o un salto en el video lo empieza de nuevo. */
function sigue(vivo, n, v) {
  if (!vivo || !vivo.at || v < vivo.at || v - vivo.at > 1000) { if (vivo) Object.assign(vivo, { at: v || 0.01, n, sube: null, salto: -1e9 }); return; }
  vivo.at = v || 0.01;
  if (n === vivo.n) return;
  if (typeof n === "number" && typeof vivo.n === "number" && n > vivo.n) {
    const u = vivo.sube;                                      // lo ganado seguido se junta en un solo «+»
    vivo.sube = u && v - u.v < 450 ? { n: u.n + n - vivo.n, v } : { n: n - vivo.n, v };
    vivo.salto = v;
  }
  vivo.n = n;
}
function cabecera(ctx, d, piel, v) {
  const cifras = d.repro.cifras().map(([n, x]) => [n.toLowerCase(), x]), [nombre, valor] = cifras[0] || ["", ""];
  sigue(d.vivo, valor, v);
  // Quién publica y qué juego es.
  ctx.textBaseline = "middle"; ctx.textAlign = "left";
  let x = 48;
  if (d.logo) { ctx.drawImage(d.logo, x, 150, 84, 84); x += 100; }
  rotulo(ctx, DIRECCION, x, 176, 48, "#ffffff", "#000000b0");
  ctx.font = `700 30px ${TEXTO}`; ctx.lineWidth = 8; ctx.strokeStyle = "#000000d0"; ctx.fillStyle = piel.p;
  const que = `${d.titulo} · ${d.modo}${d.guion.vel !== 1 ? ` · ×${String(d.guion.vel).replace(".", ",")}` : ""}`;
  ctx.strokeText(que, x, 220, 560); ctx.fillText(que, x, 220, 560);
  // El puesto, en una pastilla a la derecha.
  const puesto = `RÉCORD N.º ${d.puesto}`;
  ctx.font = `400 38px ${CARTEL}`;
  const wp = ctx.measureText(puesto).width + 44;
  ctx.fillStyle = piel.p; caja(ctx, ANCHO - 48 - wp, 156, wp, 66, 33); ctx.fill();
  ctx.fillStyle = piel.pt; ctx.textAlign = "center"; ctx.fillText(puesto, ANCHO - 48 - wp / 2, 191);
  if (!cifras.length) return;
  // El número que importa.
  const salto = d.vivo ? acota((v - d.vivo.salto) / 260) : 1, tam = 118 * (1 + 0.16 * (1 - salto));
  ctx.textAlign = "left";
  const t = enLetras(valor), antes = DELANTE.has(nombre);
  ctx.font = `400 46px ${CARTEL}`; const wl = nombre ? ctx.measureText(nombre).width + 22 : 0;
  if (antes) rotulo(ctx, nombre, 48, 332, 46, "#ffffffe0", "#000000b0");
  rotulo(ctx, t, 48 + (antes ? wl : 0), 312, tam, salto < 1 ? piel.p : "#ffffff", "#000000c0", 560);
  const xn = 48 + (antes ? wl : 0) + Math.min(560, ctx.measureText(t).width) + 22, fin = xn + (antes ? 0 : wl);
  if (nombre && !antes) rotulo(ctx, nombre, xn, 332, 46, "#ffffffe0", "#000000b0");
  const s = d.vivo && d.vivo.sube, f = s ? (v - s.v) / 900 : 1;
  if (f < 1) { ctx.globalAlpha = acota((1 - f) * 2.5); rotulo(ctx, "+" + enLetras(s.n), xn, 290 - frena(f) * 14, 46, piel.p, "#000000c0"); ctx.globalAlpha = 1; }
  // Lo demás, chico y a la derecha, mientras quepa.
  let xd = ANCHO - 48; ctx.textAlign = "right";
  for (const [n, q] of cifras.slice(1).reverse()) {
    const s = enLetras(q); ctx.font = `400 54px ${CARTEL}`; const a = ctx.measureText(s).width; ctx.font = `700 27px ${TEXTO}`; const w = Math.max(a, ctx.measureText(n).width);
    if (xd - w < fin + 30) break;
    ctx.textAlign = "center"; rotulo(ctx, s, xd - w / 2, 296, 54, "#ffffff", "#000000c0");
    ctx.font = `700 27px ${TEXTO}`; ctx.lineWidth = 6; ctx.strokeStyle = "#000000a0"; ctx.strokeText(n, xd - w / 2, 344); ctx.fillStyle = "#ffffffd0"; ctx.fillText(n, xd - w / 2, 344);
    xd -= w + 34;
  }
}
/* La frase, como un letrero pegado encima de la partida: es lo que detiene el
   dedo, así que entra de golpe, se queda LETRERO ms y se va. */
function letrero(ctx, d, piel, v) {
  if (!d.frase || v > LETRERO) return;
  const { l, s } = cabe(ctx, d.frase, 880, 3, 132, 56), alto = s * 1.22, sale = acota((v - LETRERO + 260) / 260);
  ctx.save(); ctx.translate(ANCHO / 2, 640); ctx.rotate(-0.045); ctx.globalAlpha = 1 - sale; ctx.scale(1 + sale * 0.25, 1 + sale * 0.25);
  ctx.textAlign = "center"; ctx.textBaseline = "middle";
  l.forEach((x, i) => {
    const k = v <= 0 ? 1 : 0.55 + 0.45 * rebota((v - i * 110) / 300);           // el primer cuadro ya se lee: es la miniatura
    ctx.save(); ctx.translate(0, (i - (l.length - 1) / 2) * alto * 1.04); ctx.scale(k, k);
    ctx.font = `400 ${s}px ${CARTEL}`; const w = ctx.measureText(x).width + s * 0.6;
    ctx.fillStyle = "#00000066"; caja(ctx, -w / 2 + 10, -alto / 2 + 12, w, alto, s * 0.2); ctx.fill();
    ctx.fillStyle = i % 2 ? "#ffffff" : piel.p; caja(ctx, -w / 2, -alto / 2, w, alto, s * 0.2); ctx.fill();
    ctx.fillStyle = i % 2 ? "#14121c" : piel.pt; ctx.fillText(x, 0, s * 0.04); ctx.restore();
  });
  ctx.restore();
}
/* El golpe del final: la partida se apaga y cae la marca. `ms` desde que terminó. */
function golpe(ctx, d, piel, t, ms) {
  const k = acota(ms / 240);
  ctx.save();
  ctx.globalAlpha = 0.62 * k; ctx.fillStyle = "#05040a"; ctx.fillRect(0, 0, ANCHO, ALTO); ctx.globalAlpha = 1;
  rayos(ctx, piel, t, ANCHO / 2, 900, 0.2 * k);
  const e = 1 + 1.6 * (1 - frena(ms / 260)), tiembla = ms > 200 && ms < 460 ? Math.sin(ms * 0.09) * 14 * (1 - (ms - 200) / 260) : 0;
  ctx.translate(ANCHO / 2 + tiembla, 900); ctx.scale(e, e); ctx.rotate(-0.05); ctx.globalAlpha = k;
  ctx.textAlign = "center"; ctx.textBaseline = "middle";
  rotulo(ctx, `N.º ${d.puesto} DE LA PÁGINA`, 0, -130, 78, "#ffffff", "#000000d0", 960);
  const { s } = cabe(ctx, d.marca, 960, 1, 210, 90);
  rotulo(ctx, d.marca, 0, 30, s, piel.p, "#000000d0", 980);
  if (d.nombre) rotulo(ctx, d.nombre, 0, 190, 64, "#ffffff", "#000000d0", 900);
  ctx.restore();
  if (ms > 180) papelitos(ctx, piel, ms - 180);
}
function tarjeta(ctx, d, piel, t, ms) {
  borroso(ctx, piel, t);
  rayos(ctx, piel, t, ANCHO / 2, 640, 0.13);
  const pop = (y, desde, f) => { const k = rebota((ms - desde) / 380); if (ms <= desde) return; ctx.save(); ctx.translate(ANCHO / 2, y); ctx.scale(k, k); f(); ctx.restore(); };
  ctx.textAlign = "center"; ctx.textBaseline = "middle";
  if (d.logo) pop(560, -200, () => { const s = 380 + 10 * Math.sin(t * 4); ctx.drawImage(d.logo, -s / 2, -s / 2, s, s); });
  pop(860, 60, () => rotulo(ctx, "¿Lo superas?", 0, 0, 148, "#ffffff", "#000000b0", 1000));
  pop(985, 200, () => rotulo(ctx, `${d.titulo} y más de 50 juegos`, 0, 0, 54, "#ffffff", "#000000a0", 980));
  pop(1062, 280, () => rotulo(ctx, "Gratis, en tu navegador", 0, 0, 54, piel.p, "#000000a0", 980));
  pop(1230, 400, () => { const k = 1 + 0.035 * Math.sin(t * 7); ctx.scale(k, k); ctx.translate(-ANCHO / 2, 0); direccion(ctx, piel, -78, 156); });
}

/* `d` = {repro, guion, juego, titulo, modo, frase, marca, puesto, nombre, logo,
   vivo}. `nombre` vacío: el video no dice de quién es la partida. `vivo` es
   un objeto que quien pinta guarda entre cuadros (ver `sigue`). */
export function pintaVideo(ctx, d, v) {
  const piel = PIEL[d.juego] || PIEL.tetris, t = v / 1000, { juego, cierre } = instante(d.guion, v), G = d.guion, fin = G.jugado;
  ctx.save();
  if (cierre < 1) {
    const R = d.repro, llena = R.aspecto >= 1.7, tras = G.quieto ? v - fin : -1;
    R.en(juego);
    // La partida: entra con un acercamiento y se va acercando al cerrar.
    const zoom = 1 + 0.09 * (1 - frena(v / 520)) + (tras > 0 ? 0.05 * frena(tras / 700) : 0);
    let w, h, y;
    if (llena) { h = Math.max(ALTO, ANCHO * R.aspecto); w = h / R.aspecto; y = (ALTO - h) / 2; }
    else {
      borroso(ctx, piel, t);
      w = Math.min(CAJA.w, CAJA.h / R.aspecto); h = w * R.aspecto; y = CAJA.y + (CAJA.h - h) / 2;
    }
    const x = (ANCHO - w) / 2;
    ctx.save(); ctx.translate(ANCHO / 2, y + h / 2); ctx.scale(zoom, zoom); ctx.translate(-w / 2, -h / 2);
    if (!llena) { ctx.save(); ctx.shadowColor = "#000000b0"; ctx.shadowBlur = 60; ctx.shadowOffsetY = 20; ctx.fillStyle = piel.b; caja(ctx, 6, 6, w - 12, h - 12, w * 0.03); ctx.fill(); ctx.restore(); }
    R.pinta(ctx, w, h, t);
    if (!llena) { ctx.strokeStyle = piel.p + "70"; ctx.lineWidth = 5; caja(ctx, 0, 0, w, h, w * 0.024); ctx.stroke(); }
    ctx.restore();
    copia(ctx, x, y, w, h);
    if (llena) {
      const s = ctx.createLinearGradient(0, 0, 0, 470);
      s.addColorStop(0, "#000000d0"); s.addColorStop(0.62, "#00000090"); s.addColorStop(1, "#00000000");
      ctx.fillStyle = s; ctx.fillRect(0, 0, ANCHO, 470);
    }
    cabecera(ctx, d, piel, v);
    if (d.nombre && tras < 0) {
      ctx.font = `700 34px ${TEXTO}`; const q = "Jugado por " + d.nombre, wn = Math.min(900, ctx.measureText(q).width) + 48, yn = 1530;
      ctx.fillStyle = "#000000a8"; caja(ctx, (ANCHO - wn) / 2, yn, wn, 60, 30); ctx.fill();
      ctx.fillStyle = "#ffffff"; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText(q, ANCHO / 2, yn + 31, 900);
    }
    letrero(ctx, d, piel, v);
    if (tras >= 0) golpe(ctx, d, piel, t, tras);
    if (v > 0 && v < 220) { ctx.globalAlpha = 0.55 * (1 - v / 220); ctx.fillStyle = "#ffffff"; ctx.fillRect(0, 0, ANCHO, ALTO); ctx.globalAlpha = 1; }
  }
  if (cierre > 0) { ctx.globalAlpha = 1; ctx.save(); if (cierre < 1) { ctx.beginPath(); ctx.arc(ANCHO / 2, 900, frena(cierre) * 1250, 0, Math.PI * 2); ctx.clip(); } tarjeta(ctx, d, piel, t, v - (G.total - CIERRE)); ctx.restore(); }
  // Cuánto falta: se queda más gente si ve que ya termina.
  ctx.globalAlpha = 1; ctx.fillStyle = "#ffffff30"; ctx.fillRect(0, 0, ANCHO, 10); ctx.fillStyle = piel.p; ctx.fillRect(0, 0, ANCHO * acota(v / G.total), 10);
  ctx.restore();
}
