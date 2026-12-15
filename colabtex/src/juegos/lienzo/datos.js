/* El Lienzo (estilo r/place): lo puro, sin DOM ni Firebase, para poder
   probarlo desde Node (tests/lienzo.test.cjs).

   Un lienzo de LADO × LADO píxeles que pinta todo el salón. Cada persona
   tiene CUPO «tizas»: cada una pinta un píxel y vuelve a estar lista
   VENTANA_MS después (cinco cada cinco minutos, contadas una por una).
   La regla de Firebase (`lienzo`, `lienzoCupo`, `lienzoQuien`) exige lo
   mismo, así que esto solo evita intentar lo que la base rechazaría.

   En la base cada píxel es `lienzo/<x>_<y> = {c, t}`: el color (índice de
   PALETA) y la hora del servidor. La clave lleva el guion bajo para que
   la base nunca lo lea como un arreglo (las claves numéricas seguidas se
   convierten en uno). */

export const LADO = 500;
export const CUPO = 5;
export const VENTANA_MS = 5 * 60 * 1000;

/* Dieciséis colores (cuatro bits por píxel en la copia guardada). El 0 es
   el blanco del lienzo vacío. */
export const PALETA = [
  "#ffffff", "#e4e4e4", "#888888", "#222222",
  "#ffa7d1", "#e50000", "#e59500", "#a06a42",
  "#e5d900", "#94e044", "#02be01", "#00d3dd",
  "#0083c7", "#0000ea", "#cf6ee4", "#820080"
];
export const NOMBRES = [
  "Blanco", "Gris claro", "Gris", "Negro",
  "Rosado", "Rojo", "Naranjo", "Café",
  "Amarillo", "Verde limón", "Verde", "Celeste",
  "Azul", "Azul marino", "Lila", "Morado"
];

/* La misma expresión que la regla: 0 a 499 sin ceros a la izquierda. */
export const RE_CLAVE = /^(0|[1-9][0-9]?|[1-4][0-9][0-9])_(0|[1-9][0-9]?|[1-4][0-9][0-9])$/;

export const clave = (x, y) => `${x}_${y}`;
export function deClave(k) {
  if (typeof k !== "string" || !RE_CLAVE.test(k)) return null;
  const [x, y] = k.split("_").map(Number);
  return { x, y, i: y * LADO + x };
}
export const claveDe = i => clave(i % LADO, Math.floor(i / LADO));
export const colorValido = c => Number.isInteger(c) && c >= 0 && c < PALETA.length;

/* Las tizas: `cupo` es lo que hay en `lienzoCupo/<uid>`, {0: {k, t}, …}.
   Una tiza está lista si nunca se usó o si pasó la ventana. `margen`
   espera un poco más que la regla, por si el reloj del servidor que se
   conoce (fb.ahora) se corrió unos milisegundos. */
export function tizas(cupo, ahora, margen = 1500) {
  const out = [];
  for (let s = 0; s < CUPO; s++) {
    const u = cupo && cupo[s];
    const t = u && Number.isFinite(u.t) ? u.t : null;
    const lista = t === null ? 0 : t + VENTANA_MS + margen;
    out.push({ s, lista, libre: lista <= ahora });
  }
  return out;
}
/* La tiza que se usa ahora (la que lleva más tiempo lista), o -1. */
export function eligeTiza(cupo, ahora, margen) {
  const libres = tizas(cupo, ahora, margen).filter(t => t.libre).sort((a, b) => a.lista - b.lista || a.s - b.s);
  return libres.length ? libres[0].s : -1;
}
export const libres = (cupo, ahora, margen) => tizas(cupo, ahora, margen).filter(t => t.libre).length;
/* Cuánto falta para la próxima tiza (0 si hay alguna lista). */
export function falta(cupo, ahora, margen) {
  const ts = tizas(cupo, ahora, margen);
  if (ts.some(t => t.libre)) return 0;
  return Math.max(0, Math.min(...ts.map(t => t.lista)) - ahora);
}
export function reloj(ms) {
  const s = Math.max(0, Math.ceil(ms / 1000));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
}

/* La copia del lienzo que se guarda en el navegador: dos píxeles por
   byte, en base64 (≈167 KB para los 250 000). Con ella, volver al salón
   solo baja los píxeles pintados desde `t` (la consulta por hora). */
const b64 = {
  de: s => typeof atob === "function" ? Uint8Array.from(atob(s), ch => ch.charCodeAt(0)) : new Uint8Array(Buffer.from(s, "base64")),
  a: bytes => {
    if (typeof btoa !== "function") return Buffer.from(bytes).toString("base64");
    let s = "";
    for (let i = 0; i < bytes.length; i += 0x8000) s += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000));
    return btoa(s);
  }
};
export function empaqueta(colores) {
  const n = colores.length, bytes = new Uint8Array(Math.ceil(n / 2));
  for (let i = 0; i < n; i += 2) bytes[i >> 1] = (colores[i] & 15) << 4 | (i + 1 < n ? colores[i + 1] & 15 : 0);
  return b64.a(bytes);
}
export function desempaqueta(texto, n = LADO * LADO) {
  if (typeof texto !== "string" || !texto) return null;
  let bytes;
  try { bytes = b64.de(texto); } catch (e) { return null; }
  if (bytes.length !== Math.ceil(n / 2)) return null;
  const out = new Uint8Array(n);
  for (let i = 0; i < n; i++) out[i] = i & 1 ? bytes[i >> 1] & 15 : bytes[i >> 1] >> 4;
  return out;
}

/* Un píxel que llegó de la base, si es válido: {i, c, t}. */
export function leePixel(k, v) {
  const p = deClave(k);
  if (!p || !v || !colorValido(v.c) || !Number.isFinite(v.t)) return null;
  return { i: p.i, c: v.c, t: v.t };
}

/* La escritura de un píxel con la tiza `s`: las rutas juntas, como las
   pide la regla: el píxel, quién lo pintó, su línea en el historial (`h`,
   una clave de push, que queda anotada en `lienzoQuien`) y la tiza gastada,
   todo a la misma hora. `marca` es el serverTimestamp() de Firebase.
   El historial (`lienzoHistoria`) no lo lee nadie al pintar: es para ver
   después la evolución del lienzo o volver a un momento. */
export const RE_HISTORIA = /^[-_A-Za-z0-9]{8,24}$/;
export function escritura(uid, x, y, c, s, marca, h) {
  const k = clave(x, y);
  const out = { [`lienzo/${k}`]: { c, t: marca }, [`lienzoQuien/${k}`]: { u: uid, h }, [`lienzoHistoria/${h}`]: { k, c, t: marca, u: uid } };
  if (s !== null && s !== undefined) out[`lienzoCupo/${uid}/${s}`] = { k, t: marca };
  return out;
}

/* Zum: de qué píxel del lienzo cae un punto de la pantalla, con la vista
   {x, y, z} (el píxel de arriba a la izquierda y los píxeles de pantalla
   por píxel). */
export function pixelEn(vista, px, py) {
  const x = Math.floor(vista.x + px / vista.z), y = Math.floor(vista.y + py / vista.z);
  return x >= 0 && y >= 0 && x < LADO && y < LADO ? { x, y } : null;
}
/* Acercar o alejar dejando quieto el punto (px, py) de la pantalla. */
export function zum(vista, factor, px, py, zMin = 0.5, zMax = 40) {
  const z = Math.max(zMin, Math.min(zMax, vista.z * factor));
  return { x: vista.x + px / vista.z - px / z, y: vista.y + py / vista.z - py / z, z };
}
/* Que el lienzo no se vaya entero fuera de la pantalla (w×h). */
export function encuadra(vista, w, h) {
  const margen = 40 / vista.z;
  const minX = -w / vista.z + margen, maxX = LADO - margen;
  const minY = -h / vista.z + margen, maxY = LADO - margen;
  return { z: vista.z, x: Math.max(minX, Math.min(maxX, vista.x)), y: Math.max(minY, Math.min(maxY, vista.y)) };
}
/* La vista que muestra el lienzo entero centrado en w×h. */
export function vistaEntera(w, h) {
  const z = Math.max(0.5, Math.min(w, h) / LADO * 0.96);
  return { z, x: -(w / z - LADO) / 2, y: -(h / z - LADO) / 2 };
}
