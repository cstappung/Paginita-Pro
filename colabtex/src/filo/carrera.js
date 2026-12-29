/* La carrera contra el reloj de FILO: graba la entrada, lleva los relojes y,
   al llegar a la meta, manda el resultado con su prueba.

   `main.js` la usa en cada paso del motor:

       motor.paso(est, carrera.paso(control.lee()));   // SIEMPRE con lo que devuelve
       for (const ev of est.ev) carrera.evento(ev, est);

   El tiempo oficial es el del motor (`motor.tiempo(est)`), que parte con la
   primera tecla. La grabación parte en ese mismo paso: mirar antes de salir
   no se graba, porque no cambia nada de la carrera. */
import motor from "../../../juegos/club/filo/motor.js";
import R from "../../../juegos/club/filo/repeticion.js";
import { categoriaFilo, medallaFilo, nivelFilo } from "../juegos/solo/filo-niveles.js";
import { marcas } from "./marcas.js";

/* Lo que cabe en una prueba (verifica.js: PRUEBA_MAX), con aire. */
const TEXTO_MAX = 198000;
const DA = { corta: 1, abre: 1, rebota: 1, blanco: 1, choca: 1 };
const quieta = e => !e.ax && !e.az && !R.BOTONES.some(b => e[b]);

export function crea({ nivel, opciones }) {
  const info = nivelFilo(nivel), largo = !!(info && info.infinito), PASOS = largo ? R.MAX_SINFIN : R.MAX_PASOS, TEXTO = largo ? R.TEXTO_SINFIN - 2000 : TEXTO_MAX, g = R.graba(PASOS), club = typeof window !== "undefined" ? window.Club : null;
  const cuenta = (typeof location !== "undefined" && new URLSearchParams(location.search).get("cuenta")) || "local";
  let o = opciones && opciones.poder ? { poder: opciones.poder } : {}, tope = null;
  let puntos, cortes, devueltas, tiros, aciertos, tiroT, partio, cerrada, t0, a, w, pa, pw, corre = false;   // a y w: lo jugado sin pausas en cada reloj
  const suma = () => { if (corre) { const x = performance.now(), y = Date.now(); a += x - pa; w += y - pw; pa = x; pw = y; } };
  const parte = () => { a = w = 0; t0 = Date.now(); pa = performance.now(); pw = t0; };
  /* `mas`: opciones de esta carrera ({semilla} en «Sin fin»). */
  const reinicia = mas => { if (mas) o = { ...mas }; tope = null; g.reinicia(); puntos = []; cortes = devueltas = tiros = aciertos = 0; tiroT = -1; partio = cerrada = false; parte(); corre = true; };
  const arma = () => { const n = tope ? tope.n : g.n, j = tope ? tope.j : g.texto(); return { v: motor.VERSION, l: nivel, o, u: cuenta, n, j, k: R.sello(cuenta, nivel, n, j), r: tope ? tope.r : Date.now() - t0, a: tope ? tope.a : Math.round(a), w: tope ? tope.w : Math.round(w) }; };
  reinicia();
  /* «Sin fin»: compiten los metros y siempre termina igual, sin vidas. */
  function finInfinito(est) {
    const ensayo = !!(est.op.desde || est.op.arma), prueba = arma(), x = est.inf, metros = Math.floor(x.metros), vale = tope ? tope.metros : metros, tranquilo = !!est.op.tranquilo, compite = !tranquilo && !est.op.inmune && !ensayo && vale > 0;
    const m = est.op.inmune || ensayo ? { record: false, antes: 0 } : marcas().anotaMetros(nivel, compite ? vale : 0);
    if (compite && club && club.result) club.result({ categoria: categoriaFilo(nivel), puntos: vale, tiempo: R.msDe(prueba.n) }, prueba);
    return { infinito: true, ms: motor.tiempo(est), metros, vale, record: m.record, antes: m.antes, tranquilo, ensayo, zona: x.zona, tramos: x.n, limpios: x.limpios, bajas: x.bajas, devueltas, muertes: est.muertes };
  }

  return {
    reinicia,
    pausa(si) { if (si) { suma(); corre = false; } else if (!corre) { pa = performance.now(); pw = Date.now(); corre = true; } },
    paso(e) {
      if (!partio) { if (quieta(motor.limpia(e))) return motor.limpia(e); partio = true; parte(); }
      return g.paso(e);
    },
    /* Los sucesos del paso, para el resumen y los tiempos parciales. */
    evento(ev, est) {
      /* «Sin fin» puede durar más de lo que cabe en una prueba: se guarda lo que iba
         justo antes de llenarla. Los metros solo suben, así que esa parte vale. */
      if (est.inf && !tope && (g.n >= PASOS - 2 || g.largo > TEXTO - 400)) { suma(); tope = { n: g.n, j: g.texto(), metros: Math.floor(est.inf.metros), r: Date.now() - t0, a: Math.round(a), w: Math.round(w) }; }
      // Puntería: un tiro acierta si en su mismo paso le da a algo que no es un muro.
      if (tiroT === est.t && DA[ev[0]] && (ev[0] !== "corta" || ev[2] === -3)) { aciertos++; tiroT = -1; }
      if (ev[0] === "corta") cortes++;
      else if (ev[0] === "devuelve") devueltas++;
      else if (ev[0] === "tiro") { tiros++; tiroT = est.t; }
      else if (ev[0] === "punto") puntos.push(motor.tiempo(est));
    },
    /* En el paso del suceso `fin`. Manda el resultado, si corresponde, y
       devuelve lo que muestra la pantalla de llegada. No compiten el modo
       tranquilo, las pruebas de desarrollo (`inmune`) ni una carrera tan larga
       que su grabación no cabe; igual abren el nivel siguiente. */
    fin(est) {
      if (cerrada) return null;
      cerrada = true; suma(); corre = false;
      if (est.inf) return finInfinito(est);
      const ms = motor.tiempo(est), prueba = arma(), larga = prueba.n > PASOS || prueba.j.length > TEXTO;
      const tranquilo = !!est.op.tranquilo, compite = !tranquilo && !larga && !est.op.inmune && !(info && info.enObra);
      const previos = marcas().de(nivel).p.slice();
      const m = est.op.inmune ? { record: false, antes: 0 } : marcas().anota(nivel, ms, puntos, !compite);
      if (compite && m.record) marcas().guardaGrabacion(nivel, { v: prueba.v, l: nivel, o, n: prueba.n, ms, j: prueba.j });
      if (compite && info && club && club.result) club.result({ categoria: categoriaFilo(nivel), puntos: 1, tiempo: ms }, prueba);
      return { ms, medalla: compite ? medallaFilo(nivel, ms) : "", record: m.record, antes: m.antes,
        cortes, devueltas, tiros, aciertos, muertes: est.muertes, puntos: puntos.slice(), previos, tranquilo, larga,
        quedan: est.malos.filter(q => q.vivo).length, malos: est.malos.length };
    },
    /* Para los tests y para mirar una carrera a medias. */
    prueba: arma
  };
}
