/* Dibuja Pro — los trazos de un dibujo, en texto y en pantalla.
 *
 * Un dibujo viaja por el registro de la partida como una cadena corta,
 * no como imagen: una imagen de 800×600 pesa decenas de kB aunque sea un
 * palito, y los trazos de un dibujo cargado caben en unos pocos. Además
 * el mismo dibujo se vuelve a pintar igual en cada pantalla, a cualquier
 * tamaño, y la capa de «Entre todos» se puede poner encima de otra.
 *
 * Un trazo es `{h, c, w, p}`: la herramienta (`h`), el color `#rrggbb`,
 * el grosor y los puntos `[x0, y0, x1, y1…]` en enteros del lienzo
 * lógico de 800×600 (en pantalla se pinta a `ESC` veces ese tamaño, para
 * que se vea nítido). Herramientas:
 * - a mano alzada (`LIBRES`): `p` lápiz, `b` pluma (ancha o fina según hacia
 *   dónde va), `m` marcador (se transparenta), `c` crayón (deja ver el
 *   grano del papel), `a` aerosol, `n` neón y `e` goma (borra solo lo de
 *   su propia capa);
 * - de dos puntos: `l` línea, `y` flecha y las figuras en borde/llenas:
 *   `r`/`R` rectángulo, `o`/`O` elipse, `t`/`T` triángulo, `s`/`S`
 *   estrella, `h`/`H` corazón;
 * - `f` balde (un punto) y `x` «borrar todo» (sin puntos; lo que hay antes
 *   deja de verse, y por eso se puede deshacer).
 * El crayón y el aerosol parecen al azar, pero su azar sale de la posición
 * (`azar2`): el mismo código se ve igual en todas las pantallas.
 *
 * El código: por trazo, la letra de la herramienta, los seis dígitos
 * hexadecimales del color, y después números enteros con signo en un
 * alfabeto de 64 letras de URL (5 bits de dato y 1 de «sigue» por letra):
 * el grosor, cuántos puntos, y cada punto como diferencia con el anterior.
 * Un trazo a mano alzada gasta así unas dos letras por punto. La cadena
 * solo tiene letras, cifras, `-` y `_`, que es lo que el motor acepta
 * (`dibujoValidoGarabato`). Sin imports: los tests la cargan en Node.
 */
export const GB_ANCHO = 800, GB_ALTO = 600;
/* Píxeles de verdad por unidad del lienzo lógico. Tiene que ser el mismo en
   todas partes: el balde mira píxeles, y a otra escala podría colarse por
   una rendija que aquí no existe. */
const ESC = 2;
const AB = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_";
const VAL = {};
for (let i = 0; i < AB.length; i++) VAL[AB[i]] = i;
const HERRAMIENTAS = "pelrRoOfxbmcanytTsShH";
const LIBRES = "pbmcane";
export const esLibre = h => LIBRES.includes(h);

/* La paleta del lápiz: 24 colores pensados para que se distingan entre sí. */
export const GB_PALETA = [
  "#000000", "#4b5563", "#9ca3af", "#ffffff", "#7f1d1d", "#e53935", "#ff8a80", "#f4511e",
  "#fb8c00", "#fdd835", "#fff59d", "#7cb342", "#2e7d32", "#00897b", "#4dd0e1", "#1e88e5",
  "#283593", "#8e24aa", "#ce93d8", "#ff5d8f", "#8d6e63", "#5d4037", "#f5cba7", "#e0ac69"
];

function pon(n, out) {
  let z = n >= 0 ? n * 2 : -n * 2 - 1;
  do {
    const d = z & 31;
    z = Math.floor(z / 32);
    out.push(AB[d | (z ? 32 : 0)]);
  } while (z);
}

export function codificaTrazos(trazos) {
  const out = [];
  for (const t of trazos) {
    if (!t || !HERRAMIENTAS.includes(t.h)) continue;
    out.push(t.h, /^#[0-9a-f]{6}$/i.test(t.c || "") ? t.c.slice(1).toLowerCase() : "000000");
    pon(Math.max(1, Math.min(99, Math.round(t.w || 1))), out);
    const p = t.p || [];
    const n = Math.floor(p.length / 2);
    pon(n, out);
    let x = 0, y = 0;
    for (let i = 0; i < n; i++) {
      const nx = Math.round(p[2 * i]), ny = Math.round(p[2 * i + 1]);
      pon(nx - x, out); pon(ny - y, out);
      x = nx; y = ny;
    }
  }
  return out.join("");
}

/* La lista de trazos de un código, o null si no es uno. */
export function decodificaTrazos(s) {
  if (typeof s !== "string" || !s) return null;
  let i = 0;
  const lee = () => {
    let z = 0, m = 1, d;
    do {
      if (i >= s.length) throw 0;
      d = VAL[s[i++]];
      if (d === undefined) throw 0;
      z += (d & 31) * m;
      m *= 32;
    } while (d & 32);
    return z % 2 ? -(z + 1) / 2 : z / 2;
  };
  const trazos = [];
  try {
    while (i < s.length) {
      const h = s[i++];
      if (!HERRAMIENTAS.includes(h)) return null;
      const c = s.slice(i, i + 6);
      if (!/^[0-9a-f]{6}$/.test(c)) return null;
      i += 6;
      const w = lee(), n = lee();
      if (w < 1 || n < 0 || n > 20000) return null;
      const p = [];
      let x = 0, y = 0;
      for (let k = 0; k < n; k++) { x += lee(); y += lee(); p.push(x, y); }
      trazos.push({ h, c: "#" + c, w, p });
    }
  } catch (e) { return null; }
  return trazos;
}

/* Lo que se ve de una lista: desde el último «borrar todo». */
export const visibles = trazos => {
  let d = 0;
  trazos.forEach((t, i) => { if (t.h === "x") d = i + 1; });
  return trazos.slice(d);
};

/* ---------- pintar ---------- */
/* Un azar que depende solo de dos enteros (0 a 1). */
function azar2(a, b) {
  let h = Math.imul(a | 0, 374761393) ^ Math.imul(b | 0, 668265263);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}
/* La curva suave que pasa cerca de los puntos de un trazo a mano. */
function senda(g, p) {
  const n = p.length / 2;
  g.beginPath(); g.moveTo(p[0], p[1]);
  for (let i = 1; i < n - 1; i++) {
    g.quadraticCurveTo(p[2 * i], p[2 * i + 1], (p[2 * i] + p[2 * i + 2]) / 2, (p[2 * i + 1] + p[2 * i + 3]) / 2);
  }
  g.lineTo(p[2 * n - 2], p[2 * n - 1]);
}
/* Recorre el trazo a pasos iguales: `f(x, y, i, ángulo)`. */
function camina(p, paso, f) {
  const n = p.length / 2;
  let i = 0, sobra = 0;
  f(p[0], p[1], i++, 0);
  for (let k = 1; k < n; k++) {
    const x0 = p[2 * k - 2], y0 = p[2 * k - 1], dx = p[2 * k] - x0, dy = p[2 * k + 1] - y0, l = Math.hypot(dx, dy);
    if (!l) continue;
    const an = Math.atan2(dy, dx);
    let d = paso - sobra;
    for (; d <= l; d += paso) f(x0 + dx * d / l, y0 + dy * d / l, i++, an);
    sobra = l - (d - paso);
  }
}
/* La pluma: una punta plana a 45°, así que el ancho depende de hacia dónde va
   el trazo; los extremos se afinan. */
function pluma(g, t) {
  const pts = [], paso = 2.5;
  camina(t.p, paso, (x, y, i, an) => pts.push([x, y, an]));
  const n = pts.length;
  if (n < 3) { g.beginPath(); g.arc(t.p[0], t.p[1], t.w * .4, 0, Math.PI * 2); g.fill(); return; }
  const cola = Math.min(n / 2, Math.max(4, t.w * 1.1 / paso));
  let a = t.w * (.25 + .85 * Math.abs(Math.sin(pts[1][2] + Math.PI / 4)));
  for (let i = 1; i < n; i++) {
    const quiere = t.w * (.25 + .85 * Math.abs(Math.sin(pts[i][2] + Math.PI / 4)));
    a += (quiere - a) * .18;
    const punta = Math.min(1, .15 + Math.min(i, n - 1 - i) / cola);
    g.lineWidth = Math.max(.8, a * punta);
    g.beginPath(); g.moveTo(pts[i - 1][0], pts[i - 1][1]); g.lineTo(pts[i][0], pts[i][1]); g.stroke();
  }
}
/* El crayón: motas a lo ancho del trazo que solo agarran donde el papel
   «sobresale» (el grano sale de la posición, no del trazo). */
function crayon(g, t) {
  const r = Math.max(1.5, t.w * .62), motas = Math.ceil(2 + r * .9);
  g.globalAlpha = .8;
  camina(t.p, Math.max(1, r * .22), (x, y, i) => {
    for (let k = 0; k < motas; k++) {
      const an = azar2(i, k) * Math.PI * 2, d = Math.sqrt(azar2(k + 97, i)) * r;
      const px = x + Math.cos(an) * d, py = y + Math.sin(an) * d;
      if (azar2(Math.floor(px / 1.7), Math.floor(py / 1.7)) < .36) continue;
      g.fillRect(px - .85, py - .85, 1.7, 1.7);
    }
  });
}
function aerosol(g, t) {
  const r = Math.max(5, t.w * 1.5), motas = Math.ceil(6 + r * .55);
  g.globalAlpha = .75;
  camina(t.p, Math.max(2, r * .16), (x, y, i) => {
    for (let k = 0; k < motas; k++) {
      const an = azar2(i, k + 31) * Math.PI * 2, d = Math.pow(azar2(k + 7, i), .8) * r, m = .7 + azar2(k, i + 5) * 1.1;
      g.fillRect(x + Math.cos(an) * d, y + Math.sin(an) * d, m, m);
    }
  });
}
/* El contorno de una figura entre dos esquinas. */
function figura(g, h, x0, y0, x1, y1) {
  const x = Math.min(x0, x1), y = Math.min(y0, y1), w = Math.abs(x1 - x0), a = Math.abs(y1 - y0), cx = x + w / 2, cy = y + a / 2;
  g.beginPath();
  if (h === "r") g.rect(x, y, w, a);
  else if (h === "o") g.ellipse(cx, cy, Math.max(.5, w / 2), Math.max(.5, a / 2), 0, 0, Math.PI * 2);
  else if (h === "t") { g.moveTo(cx, y); g.lineTo(x + w, y + a); g.lineTo(x, y + a); g.closePath(); }
  else if (h === "s") {
    for (let i = 0; i < 10; i++) {
      const an = -Math.PI / 2 + i * Math.PI / 5, k = i % 2 ? .42 : 1;
      g.lineTo(cx + Math.cos(an) * k * w / 2, cy + a * .05 + Math.sin(an) * k * a * .55);
    }
    g.closePath();
  } else if (h === "h") {
    g.moveTo(cx, y + a);
    g.bezierCurveTo(cx - w * .62, y + a * .62, cx - w * .58, y - a * .06, cx - w * .24, y);
    g.bezierCurveTo(cx - w * .1, y - a * .01, cx, y + a * .1, cx, y + a * .24);
    g.bezierCurveTo(cx, y + a * .1, cx + w * .1, y - a * .01, cx + w * .24, y);
    g.bezierCurveTo(cx + w * .58, y - a * .06, cx + w * .62, y + a * .62, cx, y + a);
    g.closePath();
  }
}
/* Pinta un trazo en el contexto `g` de una capa. `base`, si viene, es el
   lienzo de lo que hay debajo de la capa: el balde rellena lo que se ve
   (debajo + capa), pero solo pinta en la capa. */
export function pintaTrazo(g, t, base) {
  const p = t.p;
  if (t.h === "f") { if (p.length >= 2) balde(g, p[0], p[1], t.c, base); return; }
  g.save();
  g.lineCap = "round"; g.lineJoin = "round";
  g.lineWidth = t.w;
  g.strokeStyle = g.fillStyle = t.c;
  if (t.h === "x") g.clearRect(0, 0, GB_ANCHO, GB_ALTO);
  else if (!p.length) { /* nada */ }
  else if (t.h === "b") pluma(g, t);
  else if (t.h === "c") crayon(g, t);
  else if (t.h === "a") aerosol(g, t);
  else if (LIBRES.includes(t.h)) {
    if (t.h === "e") g.globalCompositeOperation = "destination-out";
    if (t.h === "m") { g.globalAlpha = .42; g.lineWidth = t.w * 1.5; }
    if (p.length === 2) { g.beginPath(); g.arc(p[0], p[1], g.lineWidth / 2, 0, Math.PI * 2); g.fill(); }
    else {
      senda(g, p);
      if (t.h === "n") {
        for (const [k, al] of [[3.4, .1], [2.4, .16], [1.6, .3]]) { g.lineWidth = t.w * k; g.globalAlpha = al; g.stroke(); }
        g.globalAlpha = 1; g.lineWidth = t.w; g.stroke();
        g.strokeStyle = "#ffffff"; g.globalAlpha = .85; g.lineWidth = Math.max(1, t.w * .36);
      }
      g.stroke();
    }
  } else if (p.length >= 4) {
    const [x0, y0, x1, y1] = p, llena = t.h !== "l" && t.h !== "y" && t.h === t.h.toUpperCase();
    if (t.h === "l" || t.h === "y") {
      g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1);
      if (t.h === "y") {
        const an = Math.atan2(y1 - y0, x1 - x0), l = Math.min(Math.hypot(x1 - x0, y1 - y0) * .5, 14 + t.w * 2.2);
        for (const s of [-1, 1]) { g.moveTo(x1, y1); g.lineTo(x1 - Math.cos(an + s * .5) * l, y1 - Math.sin(an + s * .5) * l); }
      }
      g.stroke();
    } else { figura(g, t.h.toLowerCase(), x0, y0, x1, y1); llena ? g.fill() : g.stroke(); }
  }
  g.restore();
}

/* El balde: rellena la zona del color que hay en (x, y), mirando lo que se
   ve (fondo blanco + `base` + la capa), con algo de tolerancia para los
   bordes suavizados, y crece un píxel para no dejar costura. */
function balde(g, x, y, color, base) {
  const W = GB_ANCHO * ESC, H = GB_ALTO * ESC;
  x = Math.min(W - 1, Math.round(x * ESC)); y = Math.min(H - 1, Math.round(y * ESC));
  if (x < 0 || y < 0 || x >= W || y >= H) return;
  const cv = g.canvas.ownerDocument ? g.canvas.ownerDocument.createElement("canvas") : null;
  if (!cv) return;
  cv.width = W; cv.height = H;
  const v = cv.getContext("2d", { willReadFrequently: true });
  v.fillStyle = "#fff"; v.fillRect(0, 0, W, H);
  if (base) v.drawImage(base, 0, 0);
  v.drawImage(g.canvas, 0, 0);
  const img = v.getImageData(0, 0, W, H).data;
  const o = (y * W + x) * 4, r0 = img[o], g0 = img[o + 1], b0 = img[o + 2];
  const lejos = i => Math.abs(img[i] - r0) + Math.abs(img[i + 1] - g0) + Math.abs(img[i + 2] - b0) > 90;
  const marca = new Uint8Array(W * H), pila = [x, y];
  while (pila.length) {
    const py = pila.pop(), px0 = pila.pop();
    let px = px0;
    while (px >= 0 && !marca[py * W + px] && !lejos((py * W + px) * 4)) px--;
    px++;
    let arriba = false, abajo = false;
    while (px < W && !marca[py * W + px] && !lejos((py * W + px) * 4)) {
      marca[py * W + px] = 1;
      if (py > 0) {
        const q = (py - 1) * W + px, ok = !marca[q] && !lejos(q * 4);
        if (ok && !arriba) { pila.push(px, py - 1); arriba = true; } else if (!ok) arriba = false;
      }
      if (py < H - 1) {
        const q = (py + 1) * W + px, ok = !marca[q] && !lejos(q * 4);
        if (ok && !abajo) { pila.push(px, py + 1); abajo = true; } else if (!ok) abajo = false;
      }
      px++;
    }
  }
  /* Crece dos píxeles por debajo del borde suavizado del trazo: con uno solo
     quedaba un halo claro entre el relleno y la línea. */
  const nucleo = marca.slice();
  for (let v = 0; v < ESC; v++) {
    const antes = marca.slice();
    for (let i = W; i < W * H - W; i++) if (!antes[i] && (antes[i - 1] || antes[i + 1] || antes[i - W] || antes[i + W])) marca[i] = 1;
  }
  const capa = g.getImageData(0, 0, W, H), d = capa.data;
  const cr = parseInt(color.slice(1, 3), 16), cg = parseInt(color.slice(3, 5), 16), cb = parseInt(color.slice(5, 7), 16);
  for (let i = 0; i < W * H; i++) {
    if (!marca[i]) continue;
    const q = i * 4, al = d[q + 3] / 255;
    /* Donde ya había tinta propia (el borde suavizado de una línea) el color
       va por debajo: así la línea no pierde su contorno. */
    const deja = nucleo[i] ? 0 : al;
    d[q] = cr + (d[q] - cr) * deja; d[q + 1] = cg + (d[q + 1] - cg) * deja; d[q + 2] = cb + (d[q + 2] - cb) * deja; d[q + 3] = 255;
  }
  g.putImageData(capa, 0, 0);
}

export function lienzoNuevo(doc = document) {
  const c = doc.createElement("canvas");
  c.width = GB_ANCHO * ESC; c.height = GB_ALTO * ESC;
  /* Todo se pinta en unidades lógicas: el contexto ya viene escalado, y un
     lienzo sobre otro se copia con `copia`. */
  c.getContext("2d").setTransform(ESC, 0, 0, ESC, 0, 0);
  return c;
}

export const copia = (g, lienzo) => g.drawImage(lienzo, 0, 0, GB_ANCHO, GB_ALTO);

/* Pinta en el lienzo `capa` (vacío) los trazos dados, sobre `base`. */
export function pintaCapa(capa, trazos, base) {
  const g = capa.getContext("2d");
  g.clearRect(0, 0, GB_ANCHO, GB_ALTO);
  for (const t of trazos) pintaTrazo(g, t, base);
  return capa;
}

/* Las capas ya pintadas, juntas y sin fondo, como lienzo: lo que queda
   debajo en «Entre todos» y el papel cebolla de la animación. */
export function lienzoDeCapas(codigos) {
  const debajo = lienzoNuevo(), gd = debajo.getContext("2d");
  for (const c of codigos) {
    const t = c && decodificaTrazos(c);
    if (t) copia(gd, pintaCapa(lienzoNuevo(), t, debajo));
  }
  return debajo;
}

/* Una imagen (data URL) de varias capas una encima de otra, sobre blanco.
   Se guarda en memoria por su código: el álbum se repinta muchas veces. */
const cache = new Map();
export function imagenGarabato(codigos) {
  const clave = codigos.join("|");
  if (cache.has(clave)) return cache.get(clave);
  const fin = document.createElement("canvas"), g = fin.getContext("2d");
  fin.width = 1200; fin.height = 900;
  g.imageSmoothingQuality = "high";
  g.fillStyle = "#fff"; g.fillRect(0, 0, 1200, 900);
  g.drawImage(lienzoDeCapas(codigos), 0, 0, 1200, 900);
  const url = fin.toDataURL("image/png");
  if (cache.size > 160) cache.delete(cache.keys().next().value);
  cache.set(clave, url);
  return url;
}

/* Los lotes de En vivo (`est.lotes`, o los de una entrada) hechos una lista
   de trazos: cada uno quita los últimos `q` y agrega los suyos; con `s`, el
   primero continúa el último. */
export function juntaLotes(lotes, trazos = []) {
  for (const l of lotes || []) {
    if (l.q) trazos.splice(Math.max(0, trazos.length - l.q), l.q);
    const nuevos = l.d ? decodificaTrazos(l.d) || [] : [];
    if (l.s && nuevos.length && trazos.length) {
      const u = trazos[trazos.length - 1];
      trazos[trazos.length - 1] = { ...u, p: u.p.concat(nuevos.shift().p) };
    }
    trazos.push(...nuevos);
  }
  return trazos;
}
/* Lo dibujado en una entrada, como código, venga de una pieza o en lotes. */
const deLotes = new WeakMap();
export function codigoDe(e) {
  if (!e || e.vacio) return "";
  if (e.d) return e.d;
  if (!e.lotes) return "";
  if (!deLotes.has(e.lotes)) deLotes.set(e.lotes, codificaTrazos(visibles(juntaLotes(e.lotes))));
  return deLotes.get(e.lotes);
}

/* Un trazo hasta su punto `n` (los de figura y el balde, enteros). */
const hasta = (t, n) => esLibre(t.h) ? { ...t, p: t.p.slice(0, Math.max(2, n * 2)) } : t;
const largoDe = t => Math.max(1, esLibre(t.h) ? t.p.length / 2 : 6);

/* Pinta en `g` el fondo, la capa de lo terminado y el trazo a medias. La
   goma a medias se ve borrando sobre una copia (`tmp`) de la capa. */
export function componeVista(g, fondo, capa, medio, tmp) {
  g.fillStyle = "#fff"; g.fillRect(0, 0, GB_ANCHO, GB_ALTO);
  if (fondo) copia(g, fondo);
  const m = medio && medio.length ? medio : null;
  if (m && m[0].h === "e") {
    const gt = tmp.getContext("2d");
    gt.clearRect(0, 0, GB_ANCHO, GB_ALTO); copia(gt, capa);
    for (const t of m) pintaTrazo(gt, t, fondo);
    copia(g, tmp);
  } else { copia(g, capa); if (m) for (const t of m) pintaTrazo(g, t, fondo); }
}

/* Los cuadros de un dibujo haciéndose: `en(f)` pinta en `g` la parte `f`
   (0 a 1, siempre hacia delante) del último código sobre los anteriores.
   Los trazos terminados se pintan una sola vez en una capa aparte. */
export function pasosDeDibujo(g, codigos) {
  const fondo = lienzoDeCapas(codigos.slice(0, -1));
  const trazos = visibles(decodificaTrazos(codigos[codigos.length - 1] || "") || []);
  const total = trazos.reduce((s, t) => s + largoDe(t), 0) || 1;
  const capa = lienzoNuevo(), gc = capa.getContext("2d"), tmp = lienzoNuevo();
  let hechos = 0, acum = 0;
  return {
    en(f) {
      const meta = Math.max(0, Math.min(1, f)) * total + (f >= 1 ? 1 : 0);
      while (hechos < trazos.length && acum + largoDe(trazos[hechos]) <= meta) {
        pintaTrazo(gc, trazos[hechos], fondo);
        acum += largoDe(trazos[hechos]); hechos++;
      }
      const t = trazos[hechos], n = Math.floor(meta - acum);
      componeVista(g, fondo, capa, t && n > 0 && esLibre(t.h) ? [hasta(t, n)] : null, tmp);
      return hechos >= trazos.length;
    }
  };
}

/* Prepara un `<canvas>` de la página para pintar en unidades lógicas. */
export function contextoDe(canvas) {
  canvas.width = GB_ANCHO * ESC; canvas.height = GB_ALTO * ESC;
  const g = canvas.getContext("2d");
  g.setTransform(ESC, 0, 0, ESC, 0, 0);
  return g;
}

/* Vuelve a dibujar en `canvas` las capas `codigos`: todas menos la última
   aparecen enteras y la última se dibuja trazo a trazo en `ms`, como si
   alguien la estuviera haciendo. Devuelve con qué pararlo. */
export function reproduceGarabato(canvas, codigos, ms = 2200, alAcabar) {
  const pasos = pasosDeDibujo(contextoDe(canvas), codigos);
  let raf = 0, t0 = 0, parado = false;
  pasos.en(0);
  const cuadro = ts => {
    if (parado) return;
    if (!t0) t0 = ts;
    const f = Math.min(1, (ts - t0) / ms);
    pasos.en(f);
    if (f < 1) raf = requestAnimationFrame(cuadro); else if (alAcabar) alAcabar();
  };
  raf = requestAnimationFrame(cuadro);
  return () => { parado = true; cancelAnimationFrame(raf); };
}

/* La pantalla de quien mira un dibujo En vivo. Los lotes llegan a saltos
   (uno cada `LOTE_MS` del que dibuja) y aquí se reparten en el tiempo, para
   que la línea avance como la mano y no a tirones. */
export function crearVisor(canvas, ritmo = 700) {
  const g = contextoDe(canvas), capa = lienzoNuevo(), gc = capa.getContext("2d"), tmp = lienzoNuevo();
  let trazos = [], hechos = 0, medio = 0, vistos = 0, raf = 0, ultimo = 0, parado = false;
  const pendiente = () => trazos.slice(hechos).reduce((s, t) => s + largoDe(t), 0) - medio;
  function pinta() {
    const t = trazos[hechos];
    componeVista(g, null, capa, t && medio > 0 && esLibre(t.h) ? [hasta(t, Math.max(1, Math.floor(medio)))] : null, tmp);
  }
  /* Vuelve a pintar todo lo que ya se había visto (tras un deshacer). */
  function rehaz() {
    const n = Math.max(0, trazos.length - 1);
    pintaCapa(capa, trazos.slice(0, n), null);
    hechos = n; medio = trazos[n] ? largoDe(trazos[n]) : 0;
  }
  function cuadro(ts) {
    raf = 0;
    if (parado) return;
    const dt = Math.min(100, ts - (ultimo || ts - 16)); ultimo = ts;
    let avance = Math.max(.5, velocidad * dt);
    while (avance > 0 && hechos < trazos.length) {
      const t = trazos[hechos], l = largoDe(t), da = Math.min(avance, l - medio);
      medio += da; avance -= da;
      if (medio < l) break;
      /* El último trazo puede seguir en el lote que viene: se queda a medias
         hasta que empiece otro (salvo los que se hacen de un golpe). */
      if (hechos === trazos.length - 1 && esLibre(t.h)) break;
      pintaTrazo(gc, t, null); hechos++; medio = 0;
    }
    pinta();
    if (pendiente() > .01) raf = requestAnimationFrame(cuadro); else ultimo = 0;
  }
  let velocidad = 0;
  pinta();
  return {
    /* `lotes` es la lista entera del turno; solo se miran los nuevos. */
    pon(lotes) {
      if (lotes.length < vistos) { trazos = []; hechos = 0; medio = 0; vistos = 0; pintaCapa(capa, [], null); }
      if (lotes.length === vistos) return;
      const nuevos = lotes.slice(vistos), primera = vistos === 0 && nuevos.length > 2;
      vistos = lotes.length;
      const quita = nuevos.some(l => l.q);
      trazos = juntaLotes(nuevos, trazos);
      if (quita || primera) rehaz();
      velocidad = pendiente() / ritmo;
      if (!raf) raf = requestAnimationFrame(cuadro);
    },
    trazos: () => trazos,
    destruir() { parado = true; cancelAnimationFrame(raf); }
  };
}

/* ---------- el cuaderno para guardar ---------- */
const MANO = "Caveat, 'Segoe Print', 'Comic Sans MS', cursive", LETRA = "'IBM Plex Sans', Arial, sans-serif";
function renglones(g, texto, ancho) {
  const out = [];
  let l = "";
  for (const w of String(texto).split(" ")) { const p = l ? l + " " + w : w; if (g.measureText(p).width > ancho && l) { out.push(l); l = w; } else l = p; }
  if (l) out.push(l);
  return out;
}
/* La mesa de corte: el fondo de todo lo que se exporta. */
function mesa(g, w, h) {
  g.fillStyle = "#1d5c63"; g.fillRect(0, 0, w, h);
  g.strokeStyle = "#ffffff14"; g.lineWidth = 1;
  g.beginPath();
  for (let x = 20.5; x < w; x += 20) { g.moveTo(x, 0); g.lineTo(x, h); }
  for (let y = 20.5; y < h; y += 20) { g.moveTo(0, y); g.lineTo(w, y); }
  g.stroke();
}
const carga = src => new Promise(r => { const i = new Image(); i.onload = () => r(i); i.onerror = () => r(null); i.src = src; });
const papel = (g, x, y, w, h) => { g.save(); g.shadowColor = "#0005"; g.shadowBlur = 12; g.shadowOffsetY = 4; g.fillStyle = "#fff"; g.fillRect(x, y, w, h); g.restore(); };
const firma = (g, x, y, t) => {
  g.fillStyle = "#fff"; g.font = `700 ${t}px ${MANO}`; g.textAlign = "left"; g.fillText("Dibuja", x, y);
  const w = g.measureText("Dibuja ").width;
  g.fillStyle = "#ffd23f"; g.font = `400 ${Math.round(t * .72)}px 'Lilita One', ${LETRA}`; g.fillText("PRO", x + w, y);
};

/* Un cuaderno entero en una sola imagen vertical: cada entrada es
   `{quien, color, texto}` o `{quien, color, codigos}`. Devuelve un canvas. */
export async function laminaCuaderno(titulo, entradas, { ancho = 900 } = {}) {
  const pad = 44, dw = ancho - pad * 2, dh = dw * 3 / 4;
  const imgs = await Promise.all(entradas.map(e => e.codigos ? carga(imagenGarabato(e.codigos)) : null));
  const cv = document.createElement("canvas"), g = cv.getContext("2d");
  const fuente = `700 40px ${MANO}`;
  g.font = fuente;
  const ls = entradas.map(e => e.texto ? renglones(g, e.texto, dw - 56) : []);
  const altos = entradas.map((e, i) => 36 + (imgs[i] ? dh : e.texto ? 30 + ls[i].length * 44 : 56) + 26);
  cv.width = ancho; cv.height = 120 + altos.reduce((s, h) => s + h, 0) + 70;
  mesa(g, cv.width, cv.height);
  g.fillStyle = "#fff"; g.font = `700 54px ${MANO}`; g.fillText(titulo, pad, 78, dw);
  let y = 112;
  entradas.forEach((e, i) => {
    g.font = `600 20px ${LETRA}`; g.fillStyle = "#ffffffd9"; g.fillText(e.quien, pad + 20, y + 24, dw - 20);
    g.fillStyle = e.color || "#fff"; g.beginPath(); g.arc(pad + 7, y + 17, 7, 0, Math.PI * 2); g.fill();
    y += 36;
    const h = altos[i] - 62;
    papel(g, pad, y, dw, h);
    if (imgs[i]) g.drawImage(imgs[i], pad, y, dw, h);
    else if (e.texto) { g.font = fuente; g.fillStyle = "#1e3a8a"; ls[i].forEach((l, k) => g.fillText(l, pad + 28, y + 48 + k * 44)); }
    else { g.font = `italic 20px ${LETRA}`; g.fillStyle = "#888"; g.fillText("(en blanco)", pad + 28, y + 35); }
    y += h + 26;
  });
  firma(g, pad, cv.height - 28, 30);
  g.font = `600 17px ${LETRA}`; g.fillStyle = "#ffffffb0"; g.textAlign = "right"; g.fillText("Paginita Pro", ancho - pad, cv.height - 30);
  return cv;
}

/* Los cuadros del cuaderno animado: `alCuadro(contexto, ms)` por cada uno.
   La tapa, cada frase, y cada dibujo haciéndose. Suelta el hilo entre
   entradas para que la página no se congele. */
export async function cuadrosCuaderno(titulo, entradas, alCuadro, { ancho = 480 } = {}) {
  const cab = 40, alto = cab + ancho * 3 / 4, dh = alto - cab;
  const cv = document.createElement("canvas"); cv.width = ancho; cv.height = alto;
  const g = cv.getContext("2d", { willReadFrequently: true });
  const respira = () => new Promise(r => setTimeout(r, 0));
  const cabecera = e => {
    g.fillStyle = "#1d5c63"; g.fillRect(0, 0, ancho, cab);
    g.fillStyle = e.color || "#fff"; g.beginPath(); g.arc(20, cab / 2, 6, 0, Math.PI * 2); g.fill();
    g.fillStyle = "#fff"; g.font = `600 15px ${LETRA}`; g.textAlign = "left"; g.fillText(e.quien, 34, cab / 2 + 5, ancho - 130);
    firma(g, ancho - 88, cab / 2 + 7, 20);
  };
  mesa(g, ancho, alto);
  g.fillStyle = "#fff"; g.font = `700 40px ${MANO}`; g.textAlign = "center";
  const tl = renglones(g, titulo, ancho - 60);
  tl.forEach((l, i) => g.fillText(l, ancho / 2, alto / 2 - (tl.length - 1) * 21 + i * 42));
  firma(g, ancho / 2 - 48, alto - 30, 26);
  await alCuadro(g, 1500);
  for (const e of entradas) {
    cabecera(e);
    if (e.codigos) {
      const chico = lienzoNuevo(), pasos = pasosDeDibujo(chico.getContext("2d"), e.codigos), N = 12;
      for (let i = 1; i <= N; i++) {
        pasos.en(i / N);
        g.imageSmoothingQuality = "high";
        g.drawImage(chico, 0, cab, ancho, dh);
        await alCuadro(g, i === N ? 1700 : 110);
        await respira();
      }
    } else {
      g.fillStyle = "#fff"; g.fillRect(0, cab, ancho, dh);
      g.fillStyle = e.texto ? "#1e3a8a" : "#999"; g.font = `700 38px ${MANO}`; g.textAlign = "center";
      const ls = renglones(g, e.texto || "(en blanco)", ancho - 60);
      ls.forEach((l, i) => g.fillText(l, ancho / 2, cab + dh / 2 + 10 - (ls.length - 1) * 21 + i * 42));
      await alCuadro(g, 1300 + (e.texto || "").length * 18);
      await respira();
    }
  }
}
