/* ¡Canta, Pollo! — «cara de palo», el minijuego del pollo.

   Un nivel de burbuja: hay que mantener la burbuja al medio unos segundos
   mientras todos miran. Mentir la pone nerviosa, los charchazos la mandan a la
   punta y algunas herramientas hacen tiritar el pulso. De lo que se haya
   aguantado sale `m`, lo que se le nota en la cara: 0 nada, 3 un desastre.

   Pura (sin DOM ni reloj) para poder probarla en Node; la dibuja main.js. */
(function (raiz, fabrica) {
  const M = fabrica();
  if (typeof module === "object" && module.exports) module.exports = M;
  else raiz.CantaPolloCara = M;
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  "use strict";
  const DURA = 4, AIRE = 0.7;   // segundos que cuentan, y los de aviso antes
  const CORTES = [0.8, 0.58, 0.34];

  function crear(o, azar) {
    o = o || {}; azar = azar || Math.random;
    const fases = [0, 1, 2, 3].map(() => azar() * 6.283);
    const fuerza = (o.miente ? 2.5 : 1.9) * (o.pulso ? 1.4 : 1) * (o.mareo ? 1.2 : 1) * (1 + Math.min(100, o.ablande || 0) / 500);
    const c = {
      b: 0, v: 0, t: -AIRE, dentro: 0, zona: (o.miente ? 0.31 : 0.39) - Math.min(3, o.charchazos || 0) * 0.02, fin: false, m: 3,
      paso(dt, inclina) {
        if (c.fin) return c;
        for (let r = Math.min(dt, 0.25); r > 0; r -= 1 / 120) {
          const h = Math.min(r, 1 / 120); c.t += h;
          const t = c.t + 10, sube = c.t < 0 ? 0.25 : 1;
          const n = Math.sin(t * 1.9 + fases[0]) + 0.8 * Math.sin(t * 3.3 + fases[1]) + 0.5 * Math.sin(t * 5.9 + fases[2]) + (o.pulso ? 0.9 * Math.sin(t * 13 + fases[3]) : 0);
          c.v += (n * fuerza * sube + c.b * 1.6 + Math.max(-1, Math.min(1, inclina || 0)) * 9.5 - c.v * 2.6) * h;
          c.b += c.v * h;
          if (Math.abs(c.b) > 1) { c.b = Math.sign(c.b); c.v *= -0.25; }
          if (c.t >= 0 && Math.abs(c.b) <= c.zona) c.dentro += h;
          if (c.t >= DURA) { c.fin = true; break; }
        }
        c.m = c.nota();
        return c;
      },
      nota() { const f = c.dentro / Math.max(0.2, Math.min(DURA, Math.max(0, c.t))); const i = CORTES.findIndex(x => f >= x); return i < 0 ? 3 : i; },
      golpe() { c.v += (azar() < 0.5 ? -1 : 1) * 4.2; }
    };
    return c;
  }
  return { crear, DURA, AIRE };
});
