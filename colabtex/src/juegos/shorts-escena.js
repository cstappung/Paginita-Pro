/* La escena de un video vertical: 1080 × 1920 con la repetición real al
   centro (repeticion.js la dibuja), la marca de la página arriba, el récord
   debajo y la tarjeta del cierre. Solo pinta en el contexto que le dan, en
   esas unidades; el panel la escala para la vista previa y el grabador la
   usa a tamaño real.

   Lo importante queda entre los 150 y los 1600 px: TikTok, Reels y Shorts
   tapan la franja de abajo con el texto y los botones. */
import { instante } from "./shorts-datos.js";

export const ANCHO = 1080, ALTO = 1920;
const CARTEL = '"Lilita One", "Arial Rounded MT Bold", system-ui, sans-serif', TEXTO = '"IBM Plex Sans", system-ui, sans-serif';
const DIRECCION = "paginita-pro.cl";
const JUEGO = { y: 450, h: 960, w: 980 };          // la caja donde cabe la repetición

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
/* La pastilla con la dirección, centrada en x. */
function direccion(ctx, piel, y, alto) {
  ctx.font = `400 ${Math.round(alto * 0.56)}px ${CARTEL}`;
  const w = ctx.measureText(DIRECCION).width + alto * 1.1;
  ctx.fillStyle = piel.p; caja(ctx, (ANCHO - w) / 2, y, w, alto, alto / 2); ctx.fill();
  ctx.fillStyle = piel.pt; ctx.textAlign = "center"; ctx.textBaseline = "middle";
  ctx.fillText(DIRECCION, ANCHO / 2, y + alto * 0.53);
}

/* `d` = {repro, guion, juego, titulo, modo, frase, marca, puesto, nombre, logo}.
   `nombre` vacío: el video no dice de quién es la partida. */
export function pintaVideo(ctx, d, v) {
  const piel = PIEL[d.juego] || PIEL.tetris, t = v / 1000, { juego, cierre } = instante(d.guion, v);
  ctx.save();
  fondo(ctx, piel, t);
  if (cierre < 1) {
    // La marca de la página, siempre a la vista.
    ctx.textBaseline = "middle"; ctx.textAlign = "left";
    ctx.font = `400 46px ${CARTEL}`;
    const wm = ctx.measureText(DIRECCION).width, lg = d.logo ? 76 : 0, x0 = (ANCHO - wm - (lg ? lg + 18 : 0)) / 2;
    if (d.logo) ctx.drawImage(d.logo, x0, 150, lg, lg);
    ctx.fillStyle = piel.p; ctx.fillText(DIRECCION, x0 + (lg ? lg + 18 : 0), 190);
    // La frase.
    const { l, s } = cabe(ctx, d.frase, 940, 2, 84, 48);
    ctx.textAlign = "center"; ctx.fillStyle = piel.tinta;
    l.forEach((x, i) => ctx.fillText(x, ANCHO / 2, 336 + (i - (l.length - 1) / 2) * s * 1.08));
    // La partida.
    const w = Math.min(JUEGO.w, JUEGO.h / d.repro.aspecto), h = w * d.repro.aspecto, y = JUEGO.y + (JUEGO.h - h) / 2;
    d.repro.en(juego);
    ctx.save(); ctx.translate((ANCHO - w) / 2, y); d.repro.pinta(ctx, w, h, t); ctx.restore();
    // El récord, pegado a la partida.
    const yr = y + h + 62;
    ctx.textAlign = "center"; ctx.textBaseline = "middle";
    ctx.font = `600 38px ${TEXTO}`; ctx.fillStyle = piel.tinta; ctx.globalAlpha = 0.85;
    ctx.fillText(`${d.titulo} · ${d.modo}${d.guion.vel !== 1 ? ` · ×${String(d.guion.vel).replace(".", ",")}` : ""}`, ANCHO / 2, yr);
    ctx.globalAlpha = 1;
    const r = cabe(ctx, `N.º ${d.puesto} de la página: ${d.marca}`, 960, 1, 58, 36);
    ctx.fillStyle = piel.p; ctx.fillText(r.l[0], ANCHO / 2, yr + 62);
    if (d.nombre) {
      ctx.font = `600 38px ${TEXTO}`; ctx.fillStyle = piel.tinta;
      ctx.fillText("Jugado por " + d.nombre, ANCHO / 2, yr + 122, 960);
    }
  }
  if (cierre > 0) {
    ctx.globalAlpha = cierre;
    fondo(ctx, piel, t);
    if (d.logo) { const s = 330 * (0.9 + 0.1 * cierre); ctx.drawImage(d.logo, (ANCHO - s) / 2, 560 - s / 2, s, s); }
    ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillStyle = piel.tinta;
    ctx.font = `400 108px ${CARTEL}`; ctx.fillText("¿Lo superas?", ANCHO / 2, 830);
    ctx.font = `600 50px ${TEXTO}`; ctx.fillText(`${d.titulo} y más de 50 juegos`, ANCHO / 2, 940, 960);
    ctx.fillText("Gratis, en tu navegador", ANCHO / 2, 1010, 960);
    direccion(ctx, piel, 1100, 130);
  }
  ctx.restore();
}
