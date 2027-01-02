/* Dos computadores, un mismo partido. Puro: se prueba en Node con dos copias y una red de mentira.

   El motor es determinista, así que basta con que los dos conozcan los mismos golpes. Cada uno juega su golpe al
   instante y lo manda; si uno del otro llega tarde, se vuelve al último estado seguro y se repite con él adentro. El
   estado seguro (`conf`) avanza hasta donde el otro prometió que ya no mandará golpes más viejos (su `tk`).

   Un paquete es {tk, g:[sus últimos golpes], h:[tick, huella]}. Va por un canal que pierde mensajes, y por eso repite
   los últimos golpes: perder uno no importa. Si las huellas no coinciden, el asiento 1 copia el estado del 0. */
const FRENO = 100, GUARDA = 16, CADA = 120;
export function creaRollback(M, op, yo) {
  let conf = M.crea(op), cur = M.copia(conf); cur.ev = []; const golpes = new Map(), mios = [], huellas = new Map(); let suyo = 0, ultH = null, mal = null, primero = true;
  const llave = g => g.t + ":" + g.j, en = t => { const r = []; for (const j of [0, 1]) { const g = golpes.get(t + ":" + j); if (g) r.push(g); } return r; };
  function huella(e) { let h = 2166136261; const s = JSON.stringify([e.t, e.s, e.fase, e.pts, e.jue, e.ult, e.golpes, e.botes, e.b && [e.b.x, e.b.y, e.b.z], e.j.map(p => [p.x, p.z])]); for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619) >>> 0; return h; }
  function asegura() {
    const tope = Math.min(cur.t, suyo); while (conf.t < tope) { M.paso(conf, en(conf.t)); if (conf.t % CADA === 0) { ultH = [conf.t, huella(conf)]; huellas.set(conf.t, ultH[1]); if (huellas.size > 12) huellas.delete(huellas.keys().next().value); } } for (const [k, g] of golpes) if (g.t < conf.t) golpes.delete(k);
  }
  const R = {
    get estado() { return cur; }, get seguro() { return conf; }, get suyo() { return suyo; },
    /* ¿hay que esperar al otro? */
    get frenado() { return cur.t - suyo > FRENO; },
    /* un tick con mis golpes; devuelve el estado con sus sucesos */
    tic(gs = []) { for (const g of gs) { const q = { ...g, t: cur.t, j: yo }; if (golpes.has(llave(q))) continue; golpes.set(llave(q), q); mios.push(q); if (mios.length > GUARDA) mios.shift(); } M.paso(cur, en(cur.t)); asegura(); return cur; },
    paquete() { return { tk: cur.t, g: mios.map(g => [g.t, g.v, g.e, g.l, g.a]), h: ultH }; },
    /* llega uno del otro. Devuelve los sucesos que cambiaron al repetir: [{t, e}] o null si no hubo que volver atrás */
    recibe(p) {
      if (!p || !Number.isInteger(p.tk) || !Array.isArray(p.g)) return null; let atras = Infinity;
      for (const a of p.g.slice(-GUARDA)) { if (!Array.isArray(a) || !Number.isInteger(a[0]) || a[0] < conf.t || a[0] > cur.t + 600) continue; const n = (x, lo) => Math.max(lo, Math.min(1, Number.isFinite(x) ? x : 0)), g = { t: a[0], j: 1 - yo, v: n(a[1], 0), e: n(a[2], -1), l: n(a[3], -1), a: Math.max(0, Math.min(6, a[4] | 0)) }; if (golpes.has(llave(g))) continue; golpes.set(llave(g), g); if (g.t < cur.t) atras = Math.min(atras, g.t); }
      let nuevos = null; if (atras < Infinity) { const hasta = cur.t; cur = M.copia(conf); nuevos = []; while (cur.t < hasta) { const t = cur.t; M.paso(cur, en(t)); if (t >= atras && cur.ev.length) nuevos.push({ t, ev: cur.ev.slice(), e: M.copia(cur) }); } }
      if (p.tk > suyo) suyo = p.tk; asegura(); if (Array.isArray(p.h) && huellas.has(p.h[0]) && huellas.get(p.h[0]) !== p.h[1]) mal = p.h[0]; return nuevos;
    },
    get distinto() { return mal !== null; },
    /* para el que entra a mitad o quedó distinto: el estado seguro del otro y los golpes de después */
    foto() { return { c: { ...conf, ev: [], op: undefined }, g: [...golpes.values()], tk: cur.t }; },
    copiaDe(f, hasta) { if (!f?.c || !Number.isInteger(f.c.t) || f.c.ver !== M.VERSION) return false; conf = M.copia(f.c); golpes.clear(); for (const g of f.g || []) golpes.set(llave(g), g); huellas.clear(); ultH = null; mal = null; suyo = Math.max(conf.t, f.tk | 0); cur = M.copia(conf); const n = Math.min(hasta ?? f.tk, conf.t + 1800); while (cur.t < n) M.paso(cur, en(cur.t)); return true; },
  };
  return R;
}
