/* La carrera contra el reloj de FILO: graba la entrada, lleva el tiempo
   oficial y, al llegar a la meta, manda el resultado con su prueba.

   `main.js` la usa así, en cada paso del motor:

       const e = carrera.paso(control.lee());   // limpia y graba
       motor.paso(est, e);                      // SIEMPRE con lo que devuelve

   El tiempo oficial son los pasos desde `reinicia()` hasta el suceso `fin`,
   divididos por 120: es lo mismo que cuenta el verificador. Morir no lo
   detiene; pausar sí. */
import R from "../../../juegos/club/filo/repeticion.js";
import { categoriaFilo, medallaFilo, nivelFilo } from "../juegos/solo/filo-niveles.js";

/* Lo que cabe en una prueba (verifica.js: PRUEBA_MAX), con aire. */
const TEXTO_MAX = 198000;

export function crea({ nivel, version, opciones, tranquilo, marcas, cuenta }) {
  const id = typeof nivel === "string" ? nivel : nivel.id, g = R.graba();
  const club = typeof window !== "undefined" ? window.Club : null;
  const de = cuenta || (typeof location !== "undefined" && new URLSearchParams(location.search).get("cuenta")) || "local";
  const o = opciones && opciones.poder ? { poder: opciones.poder } : {};
  let puntos = [], cortes = 0, muertes = 0, devueltas = 0, cerrada = false;
  let t0 = 0, a = 0, w = 0, pa = 0, pw = 0, corre = false;   // relojes: desde el inicio, y lo jugado sin pausas en cada uno
  const ahora = () => performance.now();
  const suma = () => { if (corre) { const x = ahora(), y = Date.now(); a += x - pa; w += y - pw; pa = x; pw = y; } };

  return {
    get pasos() { return g.n; },
    get ms() { return R.msDe(g.n); },
    get datos() { return { puntos, cortes, muertes, devueltas }; },
    reinicia() {
      g.reinicia(); puntos = []; cortes = muertes = devueltas = 0; cerrada = false;
      a = w = 0; t0 = Date.now(); pa = ahora(); pw = Date.now(); corre = true;
    },
    pausa(si) { if (si) { suma(); corre = false; } else if (!corre) { pa = ahora(); pw = Date.now(); corre = true; } },
    paso: e => g.paso(e),
    /* Los sucesos del paso, para el resumen y los tiempos parciales. */
    evento(ev) {
      if (ev[0] === "corta") cortes++;
      else if (ev[0] === "muere") muertes++;
      else if (ev[0] === "devuelve") devueltas++;
      else if (ev[0] === "punto") puntos.push(R.msDe(g.n));
    },
    /* En el paso del suceso `fin`. Manda el resultado (si corresponde) y
       devuelve lo que muestra la pantalla de llegada. */
    fin() {
      if (cerrada) return null;
      cerrada = true; suma(); corre = false;
      const n = g.n, ms = R.msDe(n), j = g.texto(), larga = n > R.MAX_PASOS || j.length > TEXTO_MAX;
      const m = marcas ? marcas.anota(id, ms, puntos, tranquilo || larga) : { record: false, antes: 0 };
      const v = version, prueba = { v, l: id, o, u: de, n, j, k: R.sello(de, id, n, j), r: Date.now() - t0, a: Math.round(a), w: Math.round(w) };
      if (!tranquilo && !larga) {
        if (m.record && marcas) marcas.guardaGrabacion(id, { v, l: id, o, n, ms, j });
        if (club && club.result) club.result({ categoria: categoriaFilo(id), puntos: 1, tiempo: ms }, prueba);
      }
      return { nivel: nivelFilo(id), ms, medalla: tranquilo ? "" : medallaFilo(id, ms), record: m.record, antes: m.antes,
        cortes, muertes, devueltas, puntos, tranquilo: !!tranquilo, larga };
    },
    prueba() { const n = g.n, j = g.texto(); return { v: version, l: id, o, u: de, n, j, k: R.sello(de, id, n, j), r: Date.now() - t0, a: Math.round(a), w: Math.round(w) }; }
  };
}
