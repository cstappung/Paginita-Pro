"use strict";
/* ============================================================
   Viajes — leer la foto de una boleta

   Tesseract corriendo en el propio navegador (vendor/tesseract, unos 6 MB
   que se bajan la primera vez): gratis y sin mandar la foto a ninguna
   parte. Lee texto; quién es ítem y quién es total lo decide boleta.js.
   ============================================================ */
import { leerTexto, cuadraLectura, combinaLecturas } from "./boleta.js";

export const MAX_FOTOS = 4;

/* ---------- la foto ---------- */
export function abrirImagen(file) {
  return new Promise((res, rej) => {
    const url = URL.createObjectURL(file), img = new Image();
    img.onload = () => { URL.revokeObjectURL(url); res(img); };
    img.onerror = () => { URL.revokeObjectURL(url); rej(new Error("No se pudo abrir la imagen. Prueba con una foto JPG o PNG.")); };
    img.src = url;
  });
}
function lienzo(img, lado) {
  const k = Math.min(1, lado / Math.max(img.width, img.height));
  const c = document.createElement("canvas");
  c.width = Math.max(1, Math.round(img.width * k)); c.height = Math.max(1, Math.round(img.height * k));
  const x = c.getContext("2d", { willReadFrequently: true });
  x.fillStyle = "#fff"; x.fillRect(0, 0, c.width, c.height);
  x.drawImage(img, 0, 0, c.width, c.height);
  return c;
}
/* Todas las fotos en un solo JPEG, una debajo de otra, para guardarla con
   el gasto (la regla admite una imagen de 600 KB por gasto). */
export function fotoParaGuardar(imgs) {
  const ancho = Math.min(1000, Math.max(...imgs.map(i => i.width)));
  const altos = imgs.map(i => Math.round(i.height * ancho / i.width));
  const k = Math.min(1, 2400 / altos.reduce((a, b) => a + b, 0), imgs.length > 1 ? 1 : 1500 / altos[0]);
  const c = document.createElement("canvas");
  c.width = Math.round(ancho * k); c.height = altos.reduce((a, h) => a + Math.round(h * k), 0);
  const x = c.getContext("2d");
  x.fillStyle = "#fff"; x.fillRect(0, 0, c.width, c.height);
  let y = 0;
  imgs.forEach((im, i) => { const h = Math.round(altos[i] * k); x.drawImage(im, 0, y, c.width, h); y += h; });
  for (let q = 0.72; q > 0.2; q -= 0.12) { const d = c.toDataURL("image/jpeg", q); if (d.length <= 590000) return d; }
  return null;
}

/* ---------- el lector ---------- */
const base = new URL("vendor/tesseract/", document.baseURI).href;
let cargando = null;
function cargaTesseract() {
  if (window.Tesseract) return Promise.resolve();
  if (!cargando) cargando = new Promise((res, rej) => {
    const s = document.createElement("script");
    s.src = base + "tesseract.min.js";
    s.onload = res; s.onerror = () => { cargando = null; s.remove(); rej(new Error("No se pudo bajar el lector. Revisa la conexión.")); };
    document.head.appendChild(s);
  });
  return cargando;
}

/* Dónde está el papel: la mancha clara más grande de la foto en chico (lo
   gris y sin color cuenta como papel en sombra: sin eso cortaba los precios).
   Recortarlo deja la letra más grande y saca la mesa, que el lector leía
   como texto. `null` si no se distingue (papel sobre mantel blanco). */
function papel(img, margen) {
  const c = lienzo(img, 160), w = c.width, h = c.height, d = c.getContext("2d").getImageData(0, 0, w, h).data;
  const v = new Uint8Array(w * h), hist = new Array(256).fill(0);
  for (let i = 0; i < v.length; i++) { v[i] = d[i * 4] * 0.3 + d[i * 4 + 1] * 0.59 + d[i * 4 + 2] * 0.11; hist[v[i]]++; }
  let sum = 0, sb = 0, nb = 0, mejor = 0, corte = 128;                       // Otsu
  hist.forEach((n, k) => { sum += n * k; });
  for (let k = 0; k < 256; k++) {
    nb += hist[k]; sb += hist[k] * k;
    const nf = v.length - nb;
    if (!nb || !nf) continue;
    const q = nb * nf * (sb / nb - (sum - sb) / nf) ** 2;
    if (q > mejor) { mejor = q; corte = k; }
  }
  const esPapel = i => {
    if (v[i] > corte) return true;
    const R = d[i * 4], G = d[i * 4 + 1], B = d[i * 4 + 2], alto = Math.max(R, G, B);
    return v[i] > corte * 0.5 && (alto - Math.min(R, G, B)) / alto < 0.2;
  };
  const visto = new Uint8Array(v.length);
  let r = null;
  for (let i = 0; i < v.length; i++) {
    if (visto[i] || !esPapel(i)) continue;
    const pila = [i], b = { n: 0, x0: w, x1: 0, y0: h, y1: 0 };
    visto[i] = 1;
    while (pila.length) {
      const p = pila.pop(), x = p % w, y = (p - x) / w;
      b.n++; b.x0 = Math.min(b.x0, x); b.x1 = Math.max(b.x1, x); b.y0 = Math.min(b.y0, y); b.y1 = Math.max(b.y1, y);
      for (const [q, vale] of [[p - 1, x > 0], [p + 1, x < w - 1], [p - w, y > 0], [p + w, y < h - 1]])
        if (vale && !visto[q] && esPapel(q)) { visto[q] = 1; pila.push(q); }
    }
    if (!r || b.n > r.n) r = b;
  }
  if (!r) return null;
  const an = r.x1 - r.x0 + 1, al = r.y1 - r.y0 + 1;
  if (an * al < w * h * 0.06 || an * al > w * h * 0.9 || r.n < an * al * 0.55) return null;
  const k = img.width / w, m = 2 + an * margen;
  const x = Math.max(0, (r.x0 - m) * k), y = Math.max(0, (r.y0 - m) * k);
  return { x, y, w: Math.min(img.width - x, (an + 2 * m) * k), h: Math.min(img.height - y, (al + 2 * m) * k) };
}

/* Papel blanco y letra negra, aunque la foto tenga sombras: cada punto se
   compara con el promedio de su zona (la imagen achicada y vuelta a
   agrandar), no con un gris fijo. Con la foto tal cual, la mitad en sombra
   de una boleta salía en blanco. */
function limpia(img, { ancho, negro, rango, margen }) {
  const r = (margen !== null && papel(img, margen)) || { x: 0, y: 0, w: img.width, h: img.height };
  const k = Math.min(3, ancho / r.w, 5000 / r.h);
  const nuevo = (w, h) => { const c = document.createElement("canvas"); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return c; };
  const pincel = c => { const x = c.getContext("2d", { willReadFrequently: true }); x.imageSmoothingQuality = "high"; return x; };
  const c = nuevo(r.w * k, r.h * k), x = pincel(c);
  x.drawImage(img, r.x, r.y, r.w, r.h, 0, 0, c.width, c.height);
  const f = nuevo(c.width / 40, c.height / 40);
  pincel(f).drawImage(c, 0, 0, f.width, f.height);
  const g = nuevo(c.width, c.height), gx = pincel(g);
  gx.drawImage(f, 0, 0, c.width, c.height);
  const A = x.getImageData(0, 0, c.width, c.height), a = A.data, b = gx.getImageData(0, 0, c.width, c.height).data;
  for (let i = 0; i < a.length; i += 4) {
    const v = a[i] * 0.3 + a[i + 1] * 0.59 + a[i + 2] * 0.11, m = b[i] * 0.3 + b[i + 1] * 0.59 + b[i + 2] * 0.11;
    a[i] = a[i + 1] = a[i + 2] = Math.max(0, Math.min(255, (v / Math.max(m, 1) - negro) * 255 / rango));
  }
  x.putImageData(A, 0, 0);
  /* Líneas derechas: en una foto de lado, el precio queda a la altura del
     ítem de al lado. Se corre cada columna hacia arriba o abajo, que sirve
     también para la perspectiva (girar la imagen, no). */
  const s = caida(c);
  if (!s) return c;
  const o = nuevo(c.width, c.height), ox = pincel(o);
  ox.fillStyle = "#fff"; ox.fillRect(0, 0, o.width, o.height);
  ox.setTransform(1, -s, 0, 1, 0, s * c.width / 2);
  ox.drawImage(c, 0, 0);
  return o;
}
/* Cuánto bajan las líneas por cada punto a la derecha: la caída con que
   los renglones de tinta quedan más marcados. */
function caida(c) {
  const t = lienzo(c, 900), w = t.width, h = t.height, d = t.getContext("2d").getImageData(0, 0, w, h).data;
  const px = [], py = [], mx = Math.round(w * 0.04), my = Math.round(h * 0.03);     // sin el borde del papel
  for (let y = my; y < h - my; y++) for (let x = mx; x < w - mx; x++) if (d[(y * w + x) * 4] < 110) { px.push(x - w / 2); py.push(y); }
  if (px.length < 200) return 0;
  const mide = s => {
    const f = new Float64Array(h * 2);
    for (let i = 0; i < px.length; i++) f[Math.round(py[i] - s * px[i] + h / 2)]++;
    let q = 0;
    for (const n of f) q += n * n;
    return q;
  };
  let mejor = 0, max = mide(0) * 1.01;
  const prueba = (de, a, paso) => { for (let s = de; s <= a; s += paso) { const q = mide(s); if (q > max) { max = q; mejor = s; } } };
  prueba(-0.24, 0.24, 0.01);
  prueba(mejor - 0.008, mejor + 0.008, 0.002);
  return Math.abs(mejor) < 0.002 ? 0 : mejor;
}

/* Una foto difícil se lee varias veces, preparada de otra manera: los
   errores cambian de una a otra y la suma dice cuál es la buena. */
const PASADAS = [
  { ancho: 1500, negro: 0.55, rango: 0.4, margen: 0 },
  { ancho: 2100, negro: 0.45, rango: 0.5, margen: 0.12 },
  { ancho: 1250, negro: 0.6, rango: 0.3, margen: 0 },
  { ancho: 1700, negro: 0.55, rango: 0.4, margen: null }
];
const TOPE_MS = 25000;                                // en un teléfono lento no se empieza otra pasada después de esto

/* Lee las fotos de UNA boleta. `alAvance(texto, fracción)` para la pantalla.
   Devuelve { lectura, cuadra }: con `cuadra`, los ítems suman lo impreso. */
export async function leerFotos(imgs, moneda, alAvance = () => {}) {
  alAvance("Preparando el lector…", null);
  await cargaTesseract();
  let hechas = 0, titulo = "Leyendo la boleta…";
  const w = await window.Tesseract.createWorker("spa", 1, {
    workerPath: base + "worker.min.js", corePath: base + "tesseract-core-simd-lstm.wasm.js", langPath: base.replace(/\/$/, ""),
    logger: m => { if (m.status === "recognizing text") alAvance(titulo, (hechas + m.progress) / imgs.length); }
  });
  const lecturas = [], empezo = performance.now();
  try {
    /* Un solo bloque de líneas: con la detección automática separaba la
       columna de precios de la de nombres. */
    await w.setParameters({ tessedit_pageseg_mode: "6", preserve_interword_spaces: "1" });
    for (const p of PASADAS) {
      if (lecturas.length && performance.now() - empezo > TOPE_MS) break;
      hechas = 0;
      let texto = "";
      for (const im of imgs) { texto += (await w.recognize(limpia(im, p))).data.text + "\n"; hechas++; }
      const l = leerTexto(texto, moneda);
      lecturas.push(l);
      if (cuadraLectura(l, moneda)) return { lectura: l, cuadra: true };
      const c = combinaLecturas(lecturas, moneda);
      if (c.cuadra) return c;
      titulo = "Revisando los precios…";
    }
  } finally { w.terminate(); }
  const r = combinaLecturas(lecturas, moneda);
  if (!r.lectura.items.length) throw new Error("No encontré ítems en la foto. Prueba con más luz y la boleta estirada, o escríbelos a mano.");
  return r;
}
