/* ¡Canta, Pollo! — los bots de la práctica.

   Solo leen lo que leería una persona sentada en ese puesto: el detective, el
   estado público; el pollo, además su secreto. `decide(est, uid, sec, azar)`
   devuelve la jugada que haría ahora, o null, y `espera` dice cuánto se
   demora en hacerla (la mesa la programa). */
(function (raiz, fabrica) {
  const motor = typeof module === "object" && module.exports ? require("./motor.js") : raiz.CantaPolloMotor;
  const M = fabrica(motor);
  if (typeof module === "object" && module.exports) module.exports = M;
  else raiz.CantaPolloBots = M;
})(typeof globalThis !== "undefined" ? globalThis : this, function (M) {
  "use strict";
  const { NF, NQ, NC, vale } = M;
  /* Cuánto se le nota la cara según haya mentido o no: índice = m (0..3). */
  const CARA = { verdad: [0.55, 0.27, 0.12, 0.06], mentira: [0.2, 0.28, 0.3, 0.22] };
  const PRIOR = 0.36;   // con qué frecuencia miente un pollo cualquiera
  const saca = (p, a) => { let x = a(); for (let i = 0; i < p.length; i++) { x -= p[i]; if (x < 0) return i; } return p.length - 1; };

  const verosimil = (x, real) => {
    if (x.firme) return x.v === real ? 1 : 0;
    const m = Math.max(0, Math.min(3, x.m || 0));
    return x.v === real ? (1 - PRIOR) * CARA.verdad[m] : PRIOR * CARA.mentira[m];
  };
  /* Probabilidad de cada ficha de la categoría. */
  function pesos(R, c) {
    const w = [];
    for (let i = 0; i < NF; i++) {
      let p = 1;
      for (let q = 0; q < NQ; q++) { const x = R.resp[c][q]; if (x) p *= verosimil(x, vale(R.caso, c, i, q)); }
      w.push(p);
    }
    /* Lo que se sabe de las acusaciones falladas, si alguna no achuntó a nada. */
    for (const f of R.fallos) if (f.n === 0) w[f.x[c]] = 0;
    const s = w.reduce((a, b) => a + b, 0);
    return s ? w.map(x => x / s) : w.map(() => 1 / NF);
  }
  function mejorTrio(R) {
    const W = [0, 1, 2].map(c => pesos(R, c));
    let mejor = null, total = 0;
    for (let a = 0; a < NF; a++) for (let b = 0; b < NF; b++) for (let c = 0; c < NF; c++) {
      const x = [a, b, c];
      if (R.fallos.some(f => f.x.filter((v, i) => v === x[i]).length !== f.n)) continue;
      const p = W[0][a] * W[1][b] * W[2][c];
      total += p;
      if (!mejor || p > mejor.p) mejor = { x, p };
    }
    return mejor ? { x: mejor.x, p: total ? mejor.p / total : 0 } : { x: [0, 0, 0], p: 0 };
  }
  const entropia = w => -w.reduce((a, p) => a + (p > 0 ? p * Math.log2(p) : 0), 0);

  function detective(est, uid, azar) {
    const R = est.R, base = { r: R.r };
    if (est.etapa === "duda" && est.turno === uid) {
      const { c, q, v } = R.ult, sin = R.resp.map(f => f.slice());
      sin[c][q] = null;
      const w = pesos(Object.assign({}, R, { resp: sin }), c), x = R.resp[c][q];
      let si = 0; w.forEach((p, i) => { if (vale(R.caso, c, i, q)) si += p; });
      const pv = v ? si : 1 - si, a = pv * verosimil(x, x.v), b = (1 - pv) * verosimil(x, !x.v);
      const miente = b / (a + b || 1);
      return Object.assign(base, { t: miente > (R.chamullos > 1 ? 0.5 : 0.6) ? "chamullo" : "cree" });
    }
    if (est.etapa === "respuesta") return azar() < 0.4 && (R.ch[uid] || 0) < M.CHARCHAZOS && R.veto !== R.turno ? Object.assign(base, { t: "charchazo" }) : null;
    if (est.etapa !== "pregunta") return null;
    const turno = est.turno === uid;
    if (R.veto !== R.turno && R.golpeBot !== R.turno) {
      const mias = (R.manos[uid] || []).filter(g => !R.usados[g]);
      const yaPego = est.hechos.some(h => h.r === R.r && h.tipo === "golpe" && h.u === uid && h.turno === R.turno);
      if (mias.length && !yaPego && azar() < 0.55) {
        const cabe = mias.filter(g => R.abogado + M.GOLPES[g].l < 96);
        if (cabe.length) return Object.assign(base, { t: "golpe", g: cabe[Math.floor(azar() * cabe.length)] });
      }
    }
    if (!turno) return azar() < 0.25 && (R.ch[uid] || 0) < 2 && R.veto !== R.turno ? Object.assign(base, { t: "charchazo" }) : null;
    const T = mejorTrio(R), quedan = R.max - R.turno;
    if (quedan <= 0 || T.p > (R.intentos > 1 ? 0.5 : 0.72) || (R.intentos > 1 && quedan <= 1)) return Object.assign(base, { t: "acusa", a: T.x[0], b: T.x[1], c: T.x[2] });
    let mejor = null;
    for (let c = 0; c < NC; c++) {
      const w = pesos(R, c), H = entropia(w);
      if (H < 0.05) continue;
      for (let q = 0; q < NQ; q++) {
        if (R.resp[c][q]) continue;
        let si = 0; w.forEach((p, i) => { if (vale(R.caso, c, i, q)) si += p; });
        if (si <= 0.01 || si >= 0.99) continue;
        const g = -(si * Math.log2(si) + (1 - si) * Math.log2(1 - si)) + azar() * 0.1;
        if (!mejor || g > mejor.g) mejor = { g, c, q };
      }
    }
    if (!mejor) return Object.assign(base, { t: "acusa", a: T.x[0], b: T.x[1], c: T.x[2] });
    return Object.assign(base, { t: "pregunta", c: mejor.c, q: mejor.q });
  }

  function pollo(est, uid, s, azar) {
    const R = est.R, base = { r: R.r };
    if ((est.etapa === "pregunta" || est.etapa === "respuesta") && azar() < 0.09) {
      const g = R.ablande > 60 && R.manas.llanto ? "llanto" : R.manas.peo && R.turno > 2 ? "peo" : R.manas.muerto && R.abogado > 35 ? "muerto" : "";
      if (g) return Object.assign(base, { t: "mana", g });
    }
    if (est.etapa !== "respuesta") return null;
    const { c, q } = R.preg, real = vale(R.caso, c, s[c], q);
    const cuadra = v => { const r = R.resp.map(f => f.slice()); r[c][q] = { v }; return M.posibles(R.caso, c, r).length; };
    let v = real;
    if (!R.ef.verdad && cuadra(!real) && azar() < (cuadra(!real) > 1 ? 0.5 : 0.25)) v = !real;
    if (!R.ef.cuerdo && R.locos && !R.ef.verdad && azar() < 0.14) return Object.assign(base, { t: "resp", v: "l", m: 1 });
    let m = saca(v === real ? CARA.verdad : CARA.mentira, azar);
    if (R.ef.pulso || R.ef.mareo) m = Math.min(3, m + (azar() < 0.4 ? 1 : 0));
    return Object.assign(base, { t: "resp", v: v ? "s" : "n", m });
  }

  function decide(est, uid, sec, azar) {
    const R = est.R;
    if (!R || est.fase === "fin" || est.fuera[uid]) return null;
    if (uid === R.pollo) {
      const s = M.secretoDe(sec, R.r);
      return M.autoPollo(est, s) || (est.etapa === "cierre" && !R.sigue[uid] ? { t: "sigue", r: R.r } : pollo(est, uid, s, azar));
    }
    if (est.etapa === "cierre") return R.sigue[uid] ? null : { t: "sigue", r: R.r };
    return detective(est, uid, azar);
  }

  return { decide, pesos, mejorTrio };
});
