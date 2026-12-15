/* Teléfono Garabato — los trazos de un dibujo, en texto y en pantalla.
 *
 * Un dibujo viaja por el registro de la partida como una cadena corta,
 * no como imagen: una imagen de 800×600 pesa decenas de kB aunque sea un
 * palito, y los trazos de un dibujo cargado caben en unos pocos. Además
 * el mismo dibujo se vuelve a pintar igual en cada pantalla, a cualquier
 * tamaño, y la capa de «Entre todos» se puede poner encima de otra.
 *
 * Un trazo es `{h, c, w, p}`: la herramienta (`h`), el color `#rrggbb`,
 * el grosor y los puntos `[x0, y0, x1, y1…]` en enteros del lienzo
 * lógico de 800×600. Herramientas: `p` lápiz, `e` goma (borra solo lo de
 * su propia capa), `l` línea, `r`/`R` rectángulo (borde/lleno), `o`/`O`
 * elipse (borde/llena), `f` balde (un punto) y `x` «borrar todo» (sin
 * puntos; lo que hay antes deja de verse, y por eso se puede deshacer).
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
const AB = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_";
const VAL = {};
for (let i = 0; i < AB.length; i++) VAL[AB[i]] = i;
const HERRAMIENTAS = "pelrRoOfx";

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
/* Pinta un trazo en el contexto `g` de una capa. `base`, si viene, es el
   lienzo de lo que hay debajo de la capa: el balde rellena lo que se ve
   (debajo + capa), pero solo pinta en la capa. */
export function pintaTrazo(g, t, base) {
  const p = t.p;
  g.save();
  g.lineCap = "round"; g.lineJoin = "round";
  g.lineWidth = t.w;
  g.strokeStyle = g.fillStyle = t.c;
  if (t.h === "e") g.globalCompositeOperation = "destination-out";
  if (t.h === "x") { g.clearRect(0, 0, GB_ANCHO, GB_ALTO); g.restore(); return; }
  if (t.h === "f") { g.restore(); if (p.length >= 2) balde(g, p[0], p[1], t.c, base); return; }
  if (t.h === "p" || t.h === "e") {
    const n = p.length / 2;
    if (n === 1) { g.beginPath(); g.arc(p[0], p[1], t.w / 2, 0, Math.PI * 2); g.fill(); g.restore(); return; }
    g.beginPath(); g.moveTo(p[0], p[1]);
    for (let i = 1; i < n - 1; i++) {
      const mx = (p[2 * i] + p[2 * i + 2]) / 2, my = (p[2 * i + 1] + p[2 * i + 3]) / 2;
      g.quadraticCurveTo(p[2 * i], p[2 * i + 1], mx, my);
    }
    g.lineTo(p[2 * n - 2], p[2 * n - 1]);
    g.stroke(); g.restore(); return;
  }
  if (p.length < 4) { g.restore(); return; }
  const [x0, y0, x1, y1] = p;
  g.beginPath();
  if (t.h === "l") { g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke(); }
  else if (t.h === "r" || t.h === "R") {
    g.rect(Math.min(x0, x1), Math.min(y0, y1), Math.abs(x1 - x0), Math.abs(y1 - y0));
    t.h === "R" ? g.fill() : g.stroke();
  } else {
    g.ellipse((x0 + x1) / 2, (y0 + y1) / 2, Math.max(.5, Math.abs(x1 - x0) / 2), Math.max(.5, Math.abs(y1 - y0) / 2), 0, 0, Math.PI * 2);
    t.h === "O" ? g.fill() : g.stroke();
  }
  g.restore();
}

/* El balde: rellena la zona del color que hay en (x, y), mirando lo que se
   ve (fondo blanco + `base` + la capa), con algo de tolerancia para los
   bordes suavizados, y crece un píxel para no dejar costura. */
function balde(g, x, y, color, base) {
  const W = GB_ANCHO, H = GB_ALTO;
  x = Math.round(x); y = Math.round(y);
  if (x < 0 || y < 0 || x >= W || y >= H) return;
  const cv = g.canvas.ownerDocument ? g.canvas.ownerDocument.createElement("canvas") : null;
  if (!cv) return;
  cv.width = W; cv.height = H;
  const v = cv.getContext("2d");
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
  const capa = g.getImageData(0, 0, W, H), d = capa.data;
  const cr = parseInt(color.slice(1, 3), 16), cg = parseInt(color.slice(3, 5), 16), cb = parseInt(color.slice(5, 7), 16);
  for (let py = 0; py < H; py++) for (let px = 0; px < W; px++) {
    const i = py * W + px;
    const dentro = marca[i] || (px > 0 && marca[i - 1]) || (px < W - 1 && marca[i + 1]) || (py > 0 && marca[i - W]) || (py < H - 1 && marca[i + W]);
    if (!dentro) continue;
    d[i * 4] = cr; d[i * 4 + 1] = cg; d[i * 4 + 2] = cb; d[i * 4 + 3] = 255;
  }
  g.putImageData(capa, 0, 0);
}

export function lienzoNuevo(doc = document) {
  const c = doc.createElement("canvas");
  c.width = GB_ANCHO; c.height = GB_ALTO;
  return c;
}

/* Pinta en el lienzo `capa` (vacío) los trazos dados, sobre `base`. */
export function pintaCapa(capa, trazos, base) {
  const g = capa.getContext("2d");
  g.clearRect(0, 0, GB_ANCHO, GB_ALTO);
  for (const t of trazos) pintaTrazo(g, t, base);
  return capa;
}

/* Una imagen (data URL) de varias capas una encima de otra, sobre blanco.
   Se guarda en memoria por su código: el álbum se repinta muchas veces. */
const cache = new Map();
export function imagenGarabato(codigos, { fondo = "#ffffff", tipo = "image/png" } = {}) {
  const clave = codigos.join("|") + fondo;
  if (cache.has(clave)) return cache.get(clave);
  const fin = lienzoNuevo(), g = fin.getContext("2d");
  const debajo = lienzoNuevo(), gd = debajo.getContext("2d");
  for (const c of codigos) {
    const t = decodificaTrazos(c);
    if (!t) continue;
    const capa = pintaCapa(lienzoNuevo(), t, debajo);
    gd.drawImage(capa, 0, 0);
  }
  if (fondo) { g.fillStyle = fondo; g.fillRect(0, 0, GB_ANCHO, GB_ALTO); }
  g.drawImage(debajo, 0, 0);
  const url = fin.toDataURL(tipo);
  if (cache.size > 200) cache.delete(cache.keys().next().value);
  cache.set(clave, url);
  return url;
}

/* Las capas ya pintadas, juntas y sin fondo, como lienzo: lo que queda
   debajo en «Entre todos» y el papel cebolla de la animación. */
export function lienzoDeCapas(codigos) {
  const debajo = lienzoNuevo(), gd = debajo.getContext("2d");
  for (const c of codigos) {
    const t = c && decodificaTrazos(c);
    if (t) gd.drawImage(pintaCapa(lienzoNuevo(), t, debajo), 0, 0);
  }
  return debajo;
}

/* Vuelve a dibujar en `canvas` (800×600) las capas `codigos`: todas menos la
   última aparecen enteras y la última se dibuja trazo a trazo en `ms`, como
   si alguien la estuviera haciendo. Los trazos terminados se pintan una
   vez en una capa aparte (el balde es caro), y en cada cuadro solo se
   repinta el trazo a medias. Devuelve con qué pararlo. */
export function reproduceGarabato(canvas, codigos, ms = 2200) {
  const g = canvas.getContext("2d");
  const fondo = lienzoDeCapas(codigos.slice(0, -1));
  const trazos = visibles(decodificaTrazos(codigos[codigos.length - 1] || "") || []);
  const largo = t => Math.max(1, t.h === "p" || t.h === "e" ? t.p.length / 2 : 6);
  const total = trazos.reduce((s, t) => s + largo(t), 0);
  const capa = lienzoNuevo(canvas.ownerDocument), gc = capa.getContext("2d");
  const tmp = lienzoNuevo(canvas.ownerDocument), gt = tmp.getContext("2d");
  let hechos = 0, raf = 0, t0 = 0, parado = false;
  function cuadro(ts) {
    if (parado) return;
    if (!t0) t0 = ts;
    const meta = Math.min(1, (ts - t0) / ms) * total;
    let acum = 0;
    for (let i = 0; i < hechos; i++) acum += largo(trazos[i]);
    while (hechos < trazos.length && acum + largo(trazos[hechos]) <= meta) {
      pintaTrazo(gc, trazos[hechos], fondo);
      acum += largo(trazos[hechos]); hechos++;
    }
    g.fillStyle = "#fff"; g.fillRect(0, 0, GB_ANCHO, GB_ALTO);
    g.drawImage(fondo, 0, 0);
    const t = trazos[hechos];
    if (t && (t.h === "p" || t.h === "e")) {
      const n = Math.max(1, Math.floor(meta - acum));
      gt.clearRect(0, 0, GB_ANCHO, GB_ALTO); gt.drawImage(capa, 0, 0);
      pintaTrazo(gt, { ...t, p: t.p.slice(0, n * 2) }, fondo);
      g.drawImage(tmp, 0, 0);
    } else g.drawImage(capa, 0, 0);
    if (hechos < trazos.length) raf = requestAnimationFrame(cuadro);
  }
  if (!trazos.length) { g.fillStyle = "#fff"; g.fillRect(0, 0, GB_ANCHO, GB_ALTO); g.drawImage(fondo, 0, 0); }
  else raf = requestAnimationFrame(cuadro);
  return () => { parado = true; cancelAnimationFrame(raf); };
}

/* Un cuaderno entero en una sola imagen vertical (para guardarlo): cada
   entrada es `{quien, color, texto}` o `{quien, color, imagen}` (una data
   URL de 800×600). Devuelve una promesa con la data URL del PNG. */
export async function laminaCuaderno(titulo, entradas, { ancho = 900 } = {}) {
  const doc = document, pad = 40, dibW = ancho - pad * 2, dibH = dibW * 3 / 4;
  const imgs = await Promise.all(entradas.map(e => e.imagen ? new Promise(r => { const i = new Image(); i.onload = () => r(i); i.onerror = () => r(null); i.src = e.imagen; }) : null));
  const cv = doc.createElement("canvas"), g = cv.getContext("2d");
  const fuente = "700 36px Caveat, 'Segoe Print', 'Comic Sans MS', cursive";
  g.font = fuente;
  const lineas = t => {
    const palabras = String(t).split(" "), out = [];
    let l = "";
    for (const w of palabras) { const p = l ? l + " " + w : w; if (g.measureText(p).width > dibW - 40 && l) { out.push(l); l = w; } else l = p; }
    if (l) out.push(l);
    return out;
  };
  const altos = entradas.map((e, i) => 34 + (imgs[i] ? dibH : e.texto ? 22 + lineas(e.texto).length * 42 : 50) + 24);
  cv.width = ancho; cv.height = 110 + altos.reduce((s, h) => s + h, 0) + 50;
  g.fillStyle = "#fff1f5"; g.fillRect(0, 0, cv.width, cv.height);
  g.fillStyle = "#7a1d64"; g.font = "700 46px Caveat, 'Segoe Print', cursive"; g.fillText(titulo, pad, 70);
  let y = 110;
  entradas.forEach((e, i) => {
    g.font = "600 20px 'IBM Plex Sans', Arial, sans-serif"; g.fillStyle = e.color || "#555"; g.fillText(e.quien, pad, y + 22);
    y += 34;
    if (imgs[i]) {
      g.fillStyle = "#fff"; g.fillRect(pad, y, dibW, dibH); g.drawImage(imgs[i], pad, y, dibW, dibH);
      g.strokeStyle = "#f3c4d4"; g.lineWidth = 3; g.strokeRect(pad, y, dibW, dibH);
      y += dibH;
    } else if (e.texto) {
      const ls = lineas(e.texto), h = 22 + ls.length * 42;
      g.fillStyle = "#fff"; g.strokeStyle = "#f3c4d4"; g.lineWidth = 3;
      g.beginPath(); g.roundRect ? g.roundRect(pad, y, dibW, h, 16) : g.rect(pad, y, dibW, h); g.fill(); g.stroke();
      g.font = fuente; g.fillStyle = "#1e3a8a"; ls.forEach((l, k) => g.fillText(l, pad + 20, y + 46 + k * 42));
      y += h;
    } else { g.font = "italic 20px 'IBM Plex Sans', Arial, sans-serif"; g.fillStyle = "#999"; g.fillText("(en blanco)", pad, y + 30); y += 50; }
    y += 24;
  });
  g.font = "600 16px 'IBM Plex Sans', Arial, sans-serif"; g.fillStyle = "#c07fa4"; g.fillText("Teléfono Garabato · Paginita Pro", pad, cv.height - 22);
  return cv.toDataURL("image/png");
}
