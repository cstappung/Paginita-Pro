/* El ajuste a la pantalla: escala un juego para que su alto sea el de la ventana.
   Lo usan la pantalla completa de las salas (colabtex/src/juegos/ajuste-pantalla.js,
   que lo importa) y la pantalla completa común del Solo Club (conexion.js, que
   lo carga). Sin DOM propio: recibe cómo medir y cómo aplicar, y es puro lo
   que decide (`siguiente`), para poder probarlo en Node (tests/ajuste.test.cjs).

   Dos maneras de escalar, porque los juegos se pintan de dos maneras:
   - `zoom` (la primera): reacomoda el juego a un ancho de `ancho / z` y lo
     pinta z veces más grande. Sirve cuando el juego tiene medidas fijas (una
     mesa de 900 px de alto, cartas de 80 px): crece en un monitor grande y se
     achica con el celular apaisado. Los clics siguen dando donde se ve.
   - `ancho` (si el zoom no mueve nada): un juego que crece con el ancho (un
     tablero cuadrado al 100 %) mide lo mismo con cualquier zoom, porque ve
     más ancho y se agranda en la misma proporción. A ese se le pone un
     `max-width`, centrado, hasta que quepa. Solo achica.

   El alto en función de lo que se toca no es exacto (barras de alto fijo,
   cosas que se reacomodan), así que se mide y se corrige por la secante: en
   tres o cuatro pasos queda. Un paso cada dos cuadros, avisando `resize`
   entre medio: los juegos que dibujan en un lienzo lo redimensionan con ese
   evento y hay que dejarles pintar antes de medir. */
(function (raiz, fabrica) {
  if (typeof module === 'object' && module.exports) module.exports = fabrica();
  else raiz.AjustePantalla = fabrica();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  var Z_MIN = 0.5, Z_MAX = 1.6, ANCHO_GRANDE = 900, HUECO = 24, PASOS = 7;

  /* El zoom más grande para una ventana de este ancho: solo crece donde el
     juego sigue viendo al menos ANCHO_GRANDE px (nunca en un celular). */
  function zoomMaximo(ancho) { return Math.max(1, Math.min(Z_MAX, ancho / ANCHO_GRANDE)); }
  /* El ancho más chico aceptable: 320 px o un 40 % de la ventana. */
  function anchoMinimo(ancho) { return Math.min(ancho, Math.max(320, Math.round(ancho * 0.4))); }

  function limitesDe(modo, lim) {
    return modo === 'zoom' ? { min: lim.zMin != null ? lim.zMin : Z_MIN, max: lim.zMax, uno: 1 }
      : { min: lim.anchoMin, max: lim.anchoLleno, uno: lim.anchoLleno };
  }
  /* ¿Ya está bien? Cabe y sin más de HUECO px libres abajo, o ya no puede crecer. */
  function bien(s, x, max) { return s >= -2 && (s <= HUECO || x >= max - (max > 10 ? 1 : 0.001)); }

  /* Un paso. `e` = {modo, med:[[x, s]...], pasos}; `m` = {x, s, h} lo medido
     ahora (x: el zoom o el ancho puesto; s: alto libre bajo el juego, negativo
     si se sale; h: alto del juego en pantalla); `lim` = {zMax, anchoLleno,
     anchoMin}. Devuelve {fin} o {modo, x} con lo que hay que aplicar. Pura. */
  function siguiente(e, m, lim) {
    var L = limitesDe(e.modo, lim);
    if (!e.med.length && bien(m.s, m.x, L.max)) return { fin: true };
    e.med.push([m.x, m.s]);
    if (e.med.length > 1 && bien(m.s, m.x, L.max) || e.pasos >= PASOS) return { fin: true };
    var n = e.med.length, a = n > 1 ? e.med[n - 2] : null, b = e.med[n - 1];
    /* El zoom no movió el alto: el juego crece con el ancho. Se pasa a angostarlo. */
    /* Si todo escalara, el alto cambiaría h·Δz/z; si cambió menos de un tercio de eso, casi todo crece con el ancho. */
    /* (Y solo si angostar sirve de algo: en un celular el mínimo es casi todo el ancho.) */
    if (e.modo === 'zoom' && a && lim.anchoLleno - lim.anchoMin > 0.2 * lim.anchoLleno && Math.abs(b[0] - a[0]) >= 0.04 && Math.abs(b[1] - a[1]) < Math.max(6, 0.35 * m.h * Math.abs(b[0] - a[0]) / Math.max(0.01, b[0]))) {
      if (m.s >= -2) return { fin: true };
      e.modo = 'ancho'; e.med = []; e.pasos++;
      var w = lim.anchoLleno * Math.max(0.2, (m.h + m.s) / Math.max(1, m.h));
      return { modo: 'ancho', x: Math.round(Math.max(lim.anchoMin, Math.min(lim.anchoLleno, w))) };
    }
    var x;
    if (!a || Math.abs(b[0] - a[0]) < (e.modo === 'zoom' ? 0.005 : 1) || Math.abs(b[1] - a[1]) < 0.5) {
      x = m.x * Math.max(0.2, (m.h + m.s) / Math.max(1, m.h));
    } else {
      x = b[0] - b[1] * (b[0] - a[0]) / (b[1] - a[1]);
    }
    if (!isFinite(x)) x = L.min;
    x = Math.max(L.min, Math.min(L.max, x));
    x = e.modo === 'zoom' ? Math.round(x * 1000) / 1000 : Math.round(x);
    if (Math.abs(x - m.x) < (e.modo === 'zoom' ? 0.005 : 2)) return { fin: true };
    e.pasos++;
    return { modo: e.modo, x: x };
  }

  /* El motor con reloj: `medir()` → {s, h}; `aplicar(modo, x)` pone el zoom
     (modo 'zoom') o el max-width (modo 'ancho'; con zoom 1), y `aplicar(null)`
     lo quita todo; `limites()` → {zMax, anchoLleno, anchoMin}; `avisa()` manda
     el `resize` a los juegos. */
  function crear(o) {
    var e = null, raf = 0, actual = { modo: 'zoom', x: 1 }, tope = null;
    function programa() { raf = requestAnimationFrame(function () { raf = requestAnimationFrame(paso); }); }
    function paso() {
      raf = 0;
      if (!e) return;
      var med = o.medir(), lim = o.limites();
      if (tope) { lim.zMax = Math.min(lim.zMax, tope.zMax); lim.anchoLleno = Math.min(lim.anchoLleno, tope.ancho); lim.zMin = Math.min(lim.zMin != null ? lim.zMin : Z_MIN, tope.zMax); }
      var r = siguiente(e, { x: actual.x, s: med.s, h: med.h }, lim);
      if (r.fin) { e = null; tope = null; return; }
      actual = { modo: r.modo, x: r.x };
      o.aplicar(r.modo, r.x);
      o.avisa();
      programa();
    }
    return {
      /* Desde cero: sin escala y vuelta a medir (al entrar, al cambiar la ventana). */
      empieza: function () {
        cancelAnimationFrame(raf); raf = 0; tope = null;
        actual = { modo: 'zoom', x: 1 }; o.aplicar(null);
        e = { modo: 'zoom', med: [], pasos: 0 };
        programa();
      },
      /* El juego cambió (otra pantalla, una carta más): solo si algo se salió,
         y solo hacia abajo, para que la mesa no salte de tamaño a cada jugada. */
      corrige: function () {
        if (raf || e) return;
        if (o.medir().s >= -2) return;
        var lim = o.limites();
        tope = { zMax: actual.modo === 'zoom' ? actual.x : 1, ancho: actual.modo === 'ancho' ? actual.x : lim.anchoLleno };
        e = { modo: actual.modo, med: [], pasos: 0 };
        paso();
      },
      para: function () { cancelAnimationFrame(raf); raf = 0; e = null; tope = null; actual = { modo: 'zoom', x: 1 }; o.aplicar(null); },
      ocupado: function () { return !!(raf || e); },
      actual: function () { return { modo: actual.modo, x: actual.x }; }
    };
  }

  return { siguiente: siguiente, crear: crear, zoomMaximo: zoomMaximo, anchoMinimo: anchoMinimo, Z_MIN: Z_MIN, Z_MAX: Z_MAX, ANCHO_GRANDE: ANCHO_GRANDE };
});
