/* El Lienzo en memoria: una sola copia por pestaña, que comparten la
   pantalla del lienzo (`#lienzo`), su tarjeta en el riel del salón y su
   portada viva en la tarjeta del salón. Así abrir el lienzo después de
   verlo en el salón no baja nada otra vez.

   **Qué se baja.** Los 250 000 píxeles se guardan en el navegador
   (`localStorage` `jg.lienzo.v2`, un byte por píxel, ≈333 KB; la `v1`
   de cuatro bits, de cuando había 16 colores, se borra y se baja entero) junto
   con la hora del último que llegó. Al volver solo se piden los pintados
   desde esa hora (`watchLienzo`, consulta por `t`): una visita de todos
   los días baja unos pocos kilobytes, y la primera, lo pintado hasta hoy.

   **Pestaña oculta.** A los `DESCANSO_MS` sin nadie mirando se suelta la
   escucha; al volver se retoma desde la última hora conocida. Dejarla
   puesta hacía que, tras `fb.desconecta` (pestaña dormida), la base
   reenviara entera la consulta del principio. */
import { LADO, empaqueta, desempaqueta, leePixel } from "./datos.js";

const CLAVE = "jg.lienzo.v2";
try { localStorage.removeItem("jg.lienzo.v1"); } catch (e) { /* sin almacenamiento */ }
const GUARDA_MS = 4000, DESCANSO_MS = 60 * 1000;

let unico = null;
export function almacenLienzo(fb) {
  if (!unico) unico = crearAlmacen(fb);
  return unico;
}

function crearAlmacen(fb) {
  const colores = new Uint8Array(LADO * LADO);
  let hasta = 0, off = null, error = null, listo = false, sucio = false, guardaT = 0, descansoT = 0, avisoT = 0;
  const oyentes = new Set();
  let cambios = [];          // índices que cambiaron desde el último aviso (null: todo)

  /* La copia guardada. */
  try {
    const g = JSON.parse(localStorage.getItem(CLAVE) || "null");
    const d = g && desempaqueta(g.d);
    if (d && Number.isFinite(g.t)) { colores.set(d); hasta = g.t; listo = true; cambios = null; }
  } catch (e) { /* sin copia */ }

  function guarda() {
    guardaT = 0;
    if (!sucio) return;
    sucio = false;
    try { localStorage.setItem(CLAVE, JSON.stringify({ t: hasta, d: empaqueta(colores) })); } catch (e) { /* lleno: la próxima vez se baja entero */ }
  }
  const programaGuardar = () => { sucio = true; if (!guardaT) guardaT = setTimeout(guarda, GUARDA_MS); };

  function avisa() {
    avisoT = 0;
    const c = cambios;
    cambios = [];
    for (const f of oyentes) { try { f(c, error); } catch (e) { console.warn("[lienzo]", e); } }
  }
  const programaAviso = () => { if (!avisoT) avisoT = setTimeout(avisa, 30); };

  function pon(i, c) {
    if (colores[i] === c) return;
    colores[i] = c;
    if (cambios) { cambios.push(i); if (cambios.length > 5000) cambios = null; }
  }

  function escucha() {
    if (off) return;
    error = null;
    /* Un milisegundo atrás: puede haber dos píxeles en la misma hora y
       el segundo aún no haber llegado. Repetir uno no cambia nada. */
    off = fb.watchLienzo(Math.max(0, hasta - 1), (k, v) => {
      const p = leePixel(k, v);
      if (!p) return;
      pon(p.i, p.c);
      if (p.t > hasta) hasta = p.t;
      listo = true;
      programaGuardar();
      programaAviso();
    }, err => {
      error = err; off = null;
      programaAviso();
    });
    /* Lo que ya había (la copia, o nada) cuenta como «listo» enseguida;
       lo nuevo va llegando encima. */
    setTimeout(() => { if (!listo) { listo = true; cambios = null; programaAviso(); } }, 2500);
  }
  function suelta() {
    if (off) { off(); off = null; }
  }

  const alVer = () => {
    if (document.hidden) {
      clearTimeout(descansoT);
      descansoT = setTimeout(() => { suelta(); guarda(); }, DESCANSO_MS);
    } else {
      clearTimeout(descansoT);
      if (oyentes.size) escucha();
    }
  };
  document.addEventListener("visibilitychange", alVer);
  window.addEventListener("pagehide", guarda);

  return {
    colores,
    listo: () => listo,
    error: () => error,
    /* fn(cambios, error): `cambios` es la lista de índices, o null si
       hay que repintar todo. */
    suscribe(fn) {
      oyentes.add(fn);
      if (!document.hidden) escucha();
      setTimeout(() => { if (oyentes.has(fn)) fn(null, error); }, 0);
      return () => {
        oyentes.delete(fn);
        if (!oyentes.size) { clearTimeout(descansoT); descansoT = setTimeout(() => { if (!oyentes.size) { suelta(); guarda(); } }, DESCANSO_MS); }
      };
    },
    /* Lo que pinta esta pestaña se ve de inmediato (la escucha lo confirma
       después; si la base lo rechaza, `deshace`). */
    pinta(i, c) { const antes = colores[i]; pon(i, c); programaAviso(); return antes; },
    deshace(i, c) { pon(i, c); programaAviso(); }
  };
}

/* Pinta `colores` (o solo `cambios`) en un ImageData de LADO×LADO. */
export function crearImagen(paleta) {
  const lienzo = document.createElement("canvas");
  lienzo.width = LADO; lienzo.height = LADO;
  const g = lienzo.getContext("2d");
  const img = g.createImageData(LADO, LADO);
  const rgb = paleta.map(h => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)]);
  const uno = (colores, i) => {
    const c = rgb[colores[i]] || rgb[0], o = i * 4;
    img.data[o] = c[0]; img.data[o + 1] = c[1]; img.data[o + 2] = c[2]; img.data[o + 3] = 255;
  };
  return {
    lienzo,
    actualiza(colores, cambios) {
      if (!cambios) for (let i = 0; i < colores.length; i++) uno(colores, i);
      else for (const i of cambios) uno(colores, i);
      g.putImageData(img, 0, 0);
    }
  };
}
