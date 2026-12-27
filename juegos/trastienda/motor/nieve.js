/* TRASTIENDA · nivel 7, la cumbre: cobijarse.
   Afuera de la última cámara de frío hay un cerro. Se sube por una huella que da
   dos vueltas y termina en una puerta parada en la nieve. Nadie te persigue. Cada
   tanto se viene el viento blanco: no se ve nada, y a la intemperie te congelas.
   El único lugar tibio es debajo de las plumas de los pájaros.

   - Los que cantan (`canta`) te dejan entrar. Su canto es la única manera de
     encontrarlos cuando no se ve. Los callados (`mudo`) tienen los ojos negros:
     quien se mete debajo de uno no sale.
   - Debajo, el pájaro baja la cabeza a mirarte. Hay que aguantar sin mirarlo a los ojos.
   - No les gusta que corras cerca, ni la linterna.
   - Los que te cobijaron o dejaste atrás te siguen. Solo se mueven en lo blanco.
     No hacen nada: al llegar arriba, están todos.

   El cerro (`mapa.alto(x, z)`) es solo altura para dibujar y para la cámara: el
   motor sigue siendo plano. `mapa.ruta` es la huella, de 0 (abajo) a 1 (la puerta).

   Estado propio, `est.nie`: modo calma|aviso|blanco|cima, mt cuánto lleva, n cuántas
   nevazones van; aves[i] {x, z, g, u, meta, alerta, mira}; en cada jugador `frio`
   0..1, `bajo` (el pájaro que lo cobija, −1 ninguno), `vis` cuánto lo ha mirado. */
(function (raiz, fabrica) {
  if (typeof module === "object" && module.exports) module.exports = fabrica(require("./mapa.js"));
  else raiz.TrastiendaNieve = fabrica(raiz.TrastiendaMapa);
})(typeof self !== "undefined" ? self : this, function (M) {
  "use strict";
  const { CEL, N } = M, TAU = Math.PI * 2, H2 = (a, b) => Math.sqrt(a * a + b * b), lim = (v, a, b) => (v < a ? a : v > b ? b : v), su = u => { u = lim(u, 0, 1); return u * u * (3 - 2 * u); };
  const CX = N * CEL / 2, CZ = CX, VUELTAS = 2.5, R0 = 20.4, R1 = 3.2, ALTURA = 17, NP = 720;
  const R = {
    calma: [27, 21, 24, 20, 23], aviso: 7.5, blanco: 15, // segundos
    hiela: 15, tibio: 4.5, // cuánto demora en congelarte a la intemperie, y en pasarse abajo
    alcanza: 1.75, sale: 0.5, // a qué distancia se puede entrar, y cuánto dura el gesto
    baja: 2.6, ojo: 4.2, // cuánto espera para bajar la cabeza, y cuánto rato se le puede mirar a los ojos
    corre: 7, luz: 9, sigue: 6.5, cima: 6.2, puerta: 6, radio: 0.62, nieve: 0.64,
  };

  /* ================= EL CERRO ================= */
  function cerro(sem) {
    const r = M.azar(sem ^ 0x6e1e), a0 = r() * TAU, s = r() < 0.5 ? 1 : -1, f = Array.from({ length: 10 }, () => r() * TAU);
    const radio = u => R0 + (R1 - R0) * Math.pow(u, 0.94) + Math.sin(u * 23 + f[0]) * 0.55 * (1 - u) + Math.sin(u * 41 + f[1]) * 0.35 * (1 - u) * su(u * 9);
    const altura = u => ALTURA * (u + 0.018 * Math.sin(u * 31 + f[2]) * su(u * 8) * su((1 - u) * 8));
    const PUESTOS = [0.115, 0.285, 0.455, 0.625, 0.79, 0.375, 0.545, 0.71, 0.875], ancho = u => (PUESTOS.reduce((m, p) => Math.max(m, 0.62 * Math.exp(-(((u - p) / 0.02) ** 2))), 0)) + (2.45 + 0.3 * Math.sin(u * 37 + f[3]) + 0.2 * Math.sin(u * 71 + f[4])) * (1 - 0.18 * u);
    const ang = u => a0 + s * u * VUELTAS * TAU, en = u => { const a = ang(u), d = radio(u); return { x: CX + Math.cos(a) * d, z: CZ + Math.sin(a) * d }; };
    // Un ruido suave y otro quebrado, iguales en todos los equipos
    const h = (i, j) => { let n = Math.imul(i | 0, 374761393) ^ Math.imul(j | 0, 668265263) ^ sem; n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) >>> 0) / 4294967296; };
    const vn = (x, z) => { const i = Math.floor(x), j = Math.floor(z), a = su(x - i), b = su(z - j); return (h(i, j) * (1 - a) + h(i + 1, j) * a) * (1 - b) + (h(i, j + 1) * (1 - a) + h(i + 1, j + 1) * a) * b; };
    // Las vueltas de la huella que pasan por este rumbo: la de afuera y la de adentro del punto
    function vecinas(x, z) {
      const dx = x - CX, dz = z - CZ, d = H2(dx, dz); let a = s * (Math.atan2(dz, dx) - a0) / TAU; a -= Math.floor(a); let fu = null, de = null;
      for (let k = 0; k < 4; k++) { const u = (a + k) / VUELTAS; if (u > 1) break; const q = radio(u); if (q >= d) fu = { u, r: q }; else { de = { u, r: q }; break; } }
      return { d, fu, de };
    }
    const repisas = []; // {x, z, y}: el saliente de roca donde se para cada uno de los que miran desde la ladera
    function alto(x, z) {
      let y = suelo(x, z); for (const p of repisas) { const d = H2(x - p.x, z - p.z); if (d < 1.15) y += (p.y - y) * (1 - su((d - 0.62) / 0.53)); } return y;
    }
    function suelo(x, z) {
      const { d, fu, de } = vecinas(x, z), ro = (vn(x * 0.9, z * 0.9) - 0.5) * 1.1 + (vn(x * 2.7 + 9, z * 2.7) - 0.5) * 0.45, su1 = (vn(x * 0.6 + 40, z * 0.6) - 0.5) * 0.24 + (vn(x * 1.7, z * 1.7 + 70) - 0.5) * 0.07, cima = altura(1);
      const plano = u => altura(u) + su1; let y;
      if (!de) { // el ruedo de la cumbre
        const w = fu ? ancho(fu.u) : 3; if (!fu) y = cima + su1 * 0.4; else { const k = su((fu.r - d - w * 0.5) / 1.6); y = plano(fu.u) * (1 - k) + (cima + su1 * 0.4) * k; }
      } else if (!fu) { // de la primera vuelta para afuera: la caída
        const w = ancho(de.u), e = d - de.r - w; y = plano(de.u); if (e > -0.9) { const k = Math.max(0, e); y -= 0.5 * su((e + 0.9) / 0.9) * 0.4 + Math.pow(k, 1.28) * 1.55 + su(k / 2.2) * ro * 1.7; } // la cornisa, y abajo
      } else { // entre dos vueltas: la de afuera es la más baja
        const wa = ancho(fu.u), wb = ancho(de.u), a = fu.r - wa, b = de.r + wb, ya = plano(fu.u), yb = plano(de.u); if (d >= a) y = ya; else if (d <= b) y = yb; else { const k = (a - d) / Math.max(0.2, a - b), q = su(Math.pow(k, 0.72)); y = ya + (yb - ya) * q + Math.sin(k * Math.PI) * ro * 1.35; }
        const m = Math.abs(d - a); if (m < 1) y += 0.35 * (1 - m) * (1 - m); // la nieve se amontona contra la ladera
      }
      return Math.max(y, -34);
    }
    // En qué parte de la huella está un punto, y a cuánto del centro
    function donde(x, z) { const v = vecinas(x, z); if (v.d < R1 + 1.2 || !v.fu && !v.de) return { u: 1, l: v.d }; const a = v.fu ? Math.abs(v.fu.r - v.d) : 99, b = v.de ? Math.abs(v.de.r - v.d) : 99; return a < b ? { u: v.fu.u, l: a } : { u: v.de.u, l: b }; }
    return { a0, s, radio, altura, ancho, ang, en, alto, repisas, vn, vecinas, donde };
  }

  function genera(semilla) {
    for (let k = 0; k < 60; k++) { const m = intenta((semilla + k * 104729) >>> 0); if (m) { m.semilla = semilla; m.vuelta = k; return m; } }
    throw new Error("sin cerro para " + semilla);
  }
  function intenta(semilla) {
    const r = M.azar(semilla), C = cerro(semilla), s = new Uint8Array(N * N).fill(1);
    for (let j = 1; j < N - 1; j++) for (let i = 1; i < N - 1; i++) {
      const x = (i + 0.5) * CEL, z = (j + 0.5) * CEL, v = C.vecinas(x, z), cabe = o => o && Math.abs(o.r - v.d) < C.ancho(o.u) - 0.45 && o.u > 0.004;
      if (v.d < R1 + 3.1 || cabe(v.fu) || cabe(v.de)) s[j * N + i] = 0;
    }
    // La huella, punto por punto, con su largo
    const pts = []; let largo = 0; for (let k = 0; k <= NP; k++) { const u = k / NP, p = C.en(u); if (k) largo += H2(p.x - pts[k - 1].x, p.z - pts[k - 1].z); pts.push({ x: p.x, z: p.z, l: largo }); }
    const en = (u, lado = 0) => { const p = C.en(lim(u, 0, 1)), a = C.ang(u); return { x: p.x + Math.cos(a) * lado, z: p.z + Math.sin(a) * lado }; }, rumbo = u => { const a = C.en(lim(u, 0, 0.995)), b = C.en(lim(u, 0, 0.995) + 0.005); return Math.atan2(a.x - b.x, a.z - b.z); };
    const mira = (x, z, a, b) => Math.atan2(x - a, z - b); // hacia dónde girar en (x, z) para mirar a (a, b)

    // Los pájaros. Los que cantan, repartidos; los callados, entre medio; y siete en ronda alrededor de la puerta.
    const aves = [], pone = (u, lado, o) => { const p = en(u, lado), q = en(u - 0.05); aves.push({ i: aves.length, u, x: p.x, z: p.z, g: mira(p.x, p.z, q.x, q.z), talla: 0.94 + r() * 0.16, sem: r() * 1000, ...o }); };
    [0.115, 0.285, 0.455, 0.625, 0.79].forEach(u => { const v = u + (r() - 0.5) * 0.02; pone(v, (r() < 0.5 ? -1 : 1) * (C.ancho(v) - 1.2), { t: "canta" }); });
    [0.375, 0.545, 0.71, 0.875].forEach(u => { const v = u + (r() - 0.5) * 0.02; pone(v, (r() < 0.5 ? -1 : 1) * (C.ancho(v) - 1.15), { t: "mudo" }); });
    const giroP = C.ang(1) + (C.s > 0 ? 0 : 0), px = CX, pz = CZ; // la puerta, al medio, de cara a la llegada
    for (let k = 0; k < 7; k++) { const a = giroP + TAU * (k + 0.5) / 7 + (r() - 0.5) * 0.12; const x = px + Math.cos(a) * 4.7, z = pz + Math.sin(a) * 4.7; aves.push({ i: aves.length, t: "ronda", k, u: 1, x, z, g: mira(x, z, px, pz), talla: 0.96 + r() * 0.16, sem: r() * 1000 }); }
    // Los que miran desde donde no se llega: en la ladera de arriba, y dos enormes detrás de las nubes. Solo se dibujan.
    const lejos = []; for (let k = 0, n = 0; k < 60 && n < 5; k++) { const u = 0.10 + n * 0.17 + r() * 0.04, a = C.ang(u), d = C.radio(u) - C.ancho(u) - 1.15 - r() * 0.5, x = CX + Math.cos(a) * d, z = CZ + Math.sin(a) * d; const v = C.vecinas(x, z); if (!v.de || v.d - v.de.r < C.ancho(v.de.u) * 0.4) { n++; continue; } lejos.push({ x, z, g: mira(x, z, C.en(u).x, C.en(u).z), talla: 0.9 + r() * 0.2, sem: r() * 1000, t: "lejos" }); n++; } for (const p of lejos) C.repisas.push({ x: p.x, z: p.z, y: C.alto(p.x, p.z) });
    const gigantes = [[0.6 + r() * 0.5, 128, 15.5], [3.3 + r() * 0.6, 205, 24]].map(([a, d, t]) => ({ x: CX + Math.cos(C.a0 + a) * d, z: CZ + Math.sin(C.a0 + a) * d, g: mira(CX + Math.cos(C.a0 + a) * d, CZ + Math.sin(C.a0 + a) * d, CX, CZ), talla: t, sem: r() * 1000, t: "gigante" }));
    // La gente que se quedó: con la capa blanca puesta, de pie, sin cara
    const gente = [], quieto = (u, lado, haciaAve) => { const p = en(u, lado), a = haciaAve || en(u + 0.03); gente.push({ x: p.x, z: p.z, g: mira(p.x, p.z, a.x, a.z), sem: r() * 1000 }); };
    [aves[1], aves[3], aves[6], aves[8]].forEach(a => { const l = C.donde(a.x, a.z), q = C.ang(a.u), d = H2(a.x - CX, a.z - CZ) - C.radio(a.u), lado = d > 0 ? d - 1.55 : d + 1.55; const p = { x: CX + Math.cos(q) * (C.radio(a.u) + lado), z: CZ + Math.sin(q) * (C.radio(a.u) + lado) }; gente.push({ x: p.x, z: p.z, g: a.g + (r() - 0.5) * 0.3, sem: r() * 1000, ave: a.i }); void l; });
    quieto(0.20, C.ancho(0.2) - 0.75); quieto(0.52, -C.ancho(0.52) + 0.75); quieto(0.67, C.ancho(0.67) - 0.7);

    // Lo que tapa el paso: cuerpos de los callados y de la gente (los que cantan se mueven: van en est.topes)
    const muebles = gente.map(p => ({ t: "gente", x: p.x, z: p.z, g: 0, hx: 0.24, hz: 0.24, h: 1.7, v: 0 })); for (const a of aves) if (a.t === "mudo") muebles.push({ t: "ave", x: a.x, z: a.z, g: 0, hx: 0.5, hz: 0.5, h: 3, v: 0 });
    muebles.push({ t: "marco", x: px, z: pz, g: 0, hx: 0.62, hz: 0.62, h: 2.2, v: 0 });
    const ini = en(0.022), g0 = rumbo(0.03), libre = M.camina(s, muebles, 2), ci = M.cerca(libre, Math.floor(ini.x / CEL), Math.floor(ini.z / CEL), 6), dist = M.distancias(libre, ci);
    // Con todos los pájaros en su sitio tiene que quedar por dónde pasar.
    { const L = libre.slice(); for (const a of aves) for (let c = -5; c <= 5; c++) for (let d = -5; d <= 5; d++) if (c * c + d * d < 27) L[(Math.floor(a.z / CEL) + c) * N + Math.floor(a.x / CEL) + d] = 0; const D = M.distancias(L, ci), f = M.cerca(libre, Math.floor(CX / CEL), Math.floor((CZ + 1.5) / CEL), 6); if (ci < 0 || !(D[f] >= 0)) return null; }
    const caja = en(0.004); // la cámara de frío de la que se sale
    // Las hojas de quien pasó antes, al borde de la huella
    const sueltos = [], hoja = (u, lado, n) => { const p = en(u, lado); sueltos.push({ t: "nota", x: p.x, z: p.z, y: 0.02, g: r() * 6.28, n }); };
    { const p = en(0.034, 0.1); sueltos.push({ t: "nota", x: p.x, z: p.z, y: 0.02, g: g0 + 0.15, n: 70 }); }
    [0.09, 0.25, 0.42, 0.59, 0.76, 0.93].forEach((u, i) => hoja(u, (r() - 0.5) * 1.6, 71 + i));
    const a = giroP, sal = { x: px, z: pz, g: 0, giro: Math.atan2(Math.cos(a), Math.sin(a)), sala: 0, fx: px + Math.cos(a) * 1.4, fz: pz + Math.sin(a) * 1.4 }; sal.c = M.cerca(libre, Math.floor(sal.fx / CEL), Math.floor(sal.fz / CEL), 5);
    const salas = Array.from({ length: 8 }, (_, i) => { const p = en(0.03 + i * 0.13), c = M.cerca(libre, Math.floor(p.x / CEL), Math.floor(p.z / CEL), 6); return { i, x: 0, z: 0, w: 1, h: 1, ady: [], sec: 0, cx: p.x, cz: p.z, c, d: c < 0 ? -1 : dist[c] }; });
    return {
      nivel: 7, semilla, vuelta: 0, hondo: null, pozas: [], vapor: [], N, CEL, ALTO: M.ALTOS[7], DINTEL: M.DINTEL, LADO: M.LADO, s, sv: new Uint8Array(N * N), libre, salas, deSala: new Int16Array(M.NT * M.NT), NT: M.NT,
      inicio: { x: ini.x, z: ini.z, giro: g0, sala: 0 }, fono: null, salida: sal, tableros: [], casilleros: [], puertas: [], muebles, tubos: [], ductos: [], sueltos, cajones: [], faltan: [0, 0, 0],
      cerro: C, alto: C.alto, ruta: { pts, largo, en, rumbo }, aves, lejos, gigantes, gente, caja: { x: caja.x, z: caja.z, g: g0 },
    };
  }
  M.EXTRA[7] = genera;

  /* ================= LAS REGLAS ================= */
  const carril = (est, u, i) => (i % 2 ? 1 : -1) * (est.mapa.cerro.ancho(u) - 1.2); // por el borde de la huella, para que siempre quede paso al lado
  const sirve = a => a.t !== "mudo";
  function empieza(est) {
    est.nie = { modo: "calma", mt: 0, n: 0, cierra: 0, aves: est.mapa.aves.map(a => ({ x: a.x, z: a.z, g: a.g, u: a.u, meta: a.u, alerta: 0, v: 0, mira: -1, av: 0 })) };
    est.jug.forEach(j => { j.frio = 0; j.bajo = -1; j.bajoT = 0; j.vis = 0; j.sigue = 0; }); est.inq.fuera = true; est.inq.cerca = 99; topes(est);
  }
  // El cuerpo de cada pájaro ocupa su lugar, menos el que te cobija: ahí se entra.
  function topes(est) { const o = [], w = R.radio; est.nie.aves.forEach((a, i) => { if (est.mapa.aves[i].t === "mudo") return; if (est.jug.some(j => j.bajo === i)) return; o.push([a.x - w, a.z - w, a.x + w, a.z + w]); }); est.topes = o; }
  const activo = j => j.vivo && !j.fuera && !(j.caido > 0) && !j.espera;
  const cara = (est, j, i) => { // cuánto le apunta la mirada a los ojos del pájaro que tiene encima: el pájaro baja la cabeza justo frente a quien entró
    const a = est.nie.aves[i], g = Math.atan2(Math.sin(j.giro - j.bajoG), Math.cos(j.giro - j.bajoG)); void a; return Math.abs(g) < 0.42 && Math.abs(j.alza - 0.02) < 0.38; };

  function siempre(est, H) {
    const o = est.nie, DT = H.DT; o.mt += DT; topes(est);
    est.jug.forEach((j, k) => {
      if (!activo(j)) { if (j.bajo >= 0) j.bajo = -1; j.vis = 0; return; }
      if (j.bajo >= 0) { // tibio, y con él mirándote
        const a = o.aves[j.bajo]; j.bajoT += DT; j.frio = Math.max(0, j.frio - DT / R.tibio); if (!j.ajeno) { const f = 1 - Math.exp(-DT * 6), n = lugar(est, k, j.bajo); j.x += (n.x - j.x) * f; j.z += (n.z - j.z) * f; j.vx = j.vz = 0; }
        const ve = j.bajoT > R.baja + 0.9 && est.mapa.aves[j.bajo].t !== "ronda" && cara(est, j, j.bajo); j.vis = ve ? Math.min(1, j.vis + DT / (R.ojo * (est.op.tranquilo ? 1.6 : 1))) : Math.max(0, j.vis - DT * 0.28); void a;
      } else { j.vis = 0; j.bajoT = 0; const b = o.modo === "blanco" ? su(o.mt / 2.2) : 0; j.frio = lim(j.frio + (b > 0 ? b * DT / (R.hiela * (est.op.tranquilo ? 1.5 : 1)) : o.modo === "aviso" ? DT * 0.012 : -DT * 0.03), 0, 1); }
    });
    // Los pájaros se deslizan hacia donde van, solo dentro de lo blanco (o al cerrarse la ronda de arriba)
    o.aves.forEach((a, i) => { const m = est.mapa.aves[i]; a.av = 0; if (m.t === "canta" && Math.abs(a.meta - a.u) > 1e-4 && o.modo === "blanco" && !est.jug.some(j => j.bajo === i)) { const v = 3.4 / est.mapa.ruta.largo * DT, d = lim(a.meta - a.u, -v, v); a.u += d; const p = est.mapa.ruta.en(a.u, carril(est, a.u, i)), l = H2(p.x - a.x, p.z - a.z), f = 1 - Math.exp(-DT * 5); a.x += (p.x - a.x) * f; a.z += (p.z - a.z) * f; a.av = Math.min(3, l * f / DT); }
      if (m.t === "ronda") { const c = Math.max(0, o.cierra), d = 4.7 - c * 1.75, an = Math.atan2(m.z - CZ, m.x - CX), x = CX + Math.cos(an) * d, z = CZ + Math.sin(an) * d; a.av = H2(x - a.x, z - a.z) / DT; a.x = x; a.z = z; }
      a.v += (a.av - a.v) * Math.min(1, DT * 6); });
    if (o.modo === "cima") { let h = 0; for (const j of est.jug) if (j.haz > 0 && j.hazQ === "arriba") h = Math.max(h, j.haz); if (h > o.cierra) o.cierra = Math.min(h, o.cierra + DT * 0.5); }
  }
  // Dónde queda quien se mete: adentro, un poco corrido para que quepan varios
  function lugar(est, k, i) { const a = est.nie.aves[i], g = a.g + (k ? (k % 2 ? 1 : -1) * 0.7 * Math.ceil(k / 2) : 0), d = 0.34; return { x: a.x - Math.sin(g) * d, z: a.z - Math.cos(g) * d }; }

  const velocidad = (est, j, corre) => (R.nieve + (corre ? 0.02 : 0)) * (est.nie.modo === "blanco" ? 0.78 : 1) * (1 - 0.28 * su((j.frio - 0.35) / 0.6));
  function objetivo(est, j, prueba) {
    const o = est.nie; if (j.bajo >= 0) { prueba("fueraP", j.bajo, j.x - Math.sin(j.giro) * 0.2, j.z - Math.cos(j.giro) * 0.2, 9, 2, { t: 1 }); return; }
    o.aves.forEach((a, i) => { const m = est.mapa.aves[i]; if (m.t === "ronda" && o.modo === "cima") return; prueba("cobijo", i, a.x, a.z, R.alcanza, 0, { t: 1 }); });
    const s = est.mapa.salida; prueba("arriba", 0, s.x, s.z, 1.7, 0.6, { t: 1 });
  }
  const sostiene = (est, j, q) => (q === "cobijo" ? R.sale : q === "arriba" ? (est.nie.modo === "cima" ? R.puerta : 0) : 0);
  function toca(est, j, k, q) { if (q === "fueraP") { j.bajo = -1; j.usaA = 1; est.ev.push(["hace", k, "sale", 0]); empujaFuera(est, j); } else if (q === "arriba" && est.nie.modo !== "cima") est.ev.push(["hace", k, "helada", 0]); }
  function empujaFuera(est, j) { // sale por delante, y nunca adentro de otra cosa
    let i = -1, d = 9; est.nie.aves.forEach((a, n) => { const v = H2(a.x - j.x, a.z - j.z); if (v < d) { d = v; i = n; } }); if (i < 0 || j.ajeno) return; const a = est.nie.aves[i]; for (const w of [0, 0.5, -0.5, 1, -1, 1.6, -1.6, 2.4, -2.4, 3.1]) { const x = a.x - Math.sin(a.g + w) * 1.25, z = a.z - Math.cos(a.g + w) * 1.25; if (est.mapa.libre[Math.floor(z / CEL) * N + Math.floor(x / CEL)]) { j.x = x; j.z = z; break; } } j.dist = null; topes(est); }
  function entra(est, j, k, i) { const a = est.nie.aves[i], m = est.mapa.aves[i]; j.bajo = i; j.bajoT = 0; j.vis = 0; j.bajoG = a.g; j.linterna = 0; j.sigue = Math.max(j.sigue || 0, m.u); topes(est); }
  function hecho(est, j, k, q, i, H) {
    if (q === "arriba") { j.fuera = true; est.abre = 1; est.ev.push(["escapa", k]); return; }
    if (q !== "cobijo") return; if (est.mapa.aves[i].t === "mudo") { est.ev.push(["hace", k, "mudo", i]); if (est.rol !== "sigue") come(est, j, i, "mudo", H); else j.pide = i + 1; return; } // ese no
    entra(est, j, k, i); est.ev.push(["hace", k, "entra", i]);
  }
  // Se lo lleva el pájaro `i`: en lo blanco puede venir desde cualquier parte.
  function come(est, j, i, como, H) {
    const q = est.inq, a = est.nie.aves[i], m = est.mapa.aves[i]; q.ave = i; q.fuera = true; if (como === "frio") { const g = j.giro; a.x = j.x - Math.sin(g) * 1.3; a.z = j.z - Math.cos(g) * 1.3; a.g = g + Math.PI; a.lleva = 1; } else a.g = Math.atan2(a.x - j.x, a.z - j.z);
    q.x = a.x; q.z = a.z; j.bajo = -1; H.atrapa(est, j, como); void m; est.ev.push(["pasa", "toma", i, a.x, a.z, a.g]); topes(est);
  }
  function aplica(est, e) {
    const o = est.nie, [t, a, b, c] = e, j = t === "hace" ? est.jug[a] : null;
    if (j) { if (b === "entra") { if (!o.aves[c]) return false; entra(est, j, a, c); } else if (b === "sale") j.bajo = -1; else if (b === "mudo") j.pide = c + 1; return true; }
    if (a === "modo") { o.modo = b; o.mt = 0; o.n = c; } else if (a === "sigue") { const v = o.aves[b]; if (v) v.meta = c; } else if (a === "toma") { const v = o.aves[b]; if (v) { v.x = c; v.z = e[4]; v.g = e[5]; est.inq.ave = b; } } else if (a === "vuelve") { const p = est.jug[b]; if (!p) return false; pone(p, c, e[4], e[5]); } else if (a === "torna") { const v = o.aves[b]; if (v) { v.u = v.meta = c; coloca(est, b); } }
    return true;
  }
  const coloca = (est, i) => { const v = est.nie.aves[i], m = est.mapa.aves[i], p = m.t === "canta" && Math.abs(v.u - m.u) > 1e-3 ? est.mapa.ruta.en(v.u, carril(est, v.u, i)) : m; v.x = p.x; v.z = p.z; v.g = m.g; v.lleva = 0; };
  const d2 = v => Math.round(v * 100) / 100, d4 = v => Math.round(v * 1e4) / 1e4;
  const estado = est => { const o = est.nie; return [o.modo, d2(o.mt), o.n, o.aves.map((a, i) => (est.mapa.aves[i].t === "canta" ? [d4(a.u), d4(a.meta)] : 0)), est.inq.ave === undefined ? -1 : est.inq.ave]; };
  function lee(est, x) {
    const o = est.nie; if (!Array.isArray(x)) return; if (typeof x[0] === "string" && ["calma", "aviso", "blanco", "cima"].includes(x[0])) { if (o.modo !== x[0]) { if (o.mt > 1) { o.modo = x[0]; o.mt = +x[1] || 0; o.n = x[2] | 0; } } else if (Math.abs(o.mt - x[1]) > 0.6) o.mt = +x[1] || 0; }
    if (Array.isArray(x[3])) x[3].forEach((v, i) => { const a = o.aves[i]; if (!a || !Array.isArray(v)) return; a.meta = +v[1] || 0; if (Math.abs(a.u - v[0]) > 0.03) { a.u = +v[0] || 0; coloca(est, i); } }); if (x[4] >= 0) est.inq.ave = x[4] | 0;
  }
  const pone = (j, x, z, g) => Object.assign(j, { x, z, giro: g, alza: 0, vx: 0, vz: 0, aire: 0.8, ahogo: 0, espera: 0, caido: 0, dentro: -1, red: null, dist: null, linterna: 0, frio: 0, bajo: -1, bajoT: 0, vis: 0, pide: 0 });
  function despierta(est, j, k) { // donde dejó la última hoja o el último cobijo: nunca se pierde más de un tramo
    if (j.vidas <= 0) return false; const { u } = est.mapa.cerro.donde(j.x, j.z), v = Math.max(0.03, Math.min(u, 0.96) - 0.035); let p = null;
    for (const [du, l] of [[0, 0], [0, 0.9], [0, -0.9], [-0.03, 0], [-0.03, 0.8], [0.02, 0], [-0.06, 0]]) { const q = est.mapa.ruta.en(v + du, l), c = Math.floor(q.z / CEL) * N + Math.floor(q.x / CEL); if (est.mapa.libre[c] && est.nie.aves.every(a => H2(a.x - q.x, a.z - q.z) > 1.4)) { p = q; break; } } if (!p) p = est.mapa.ruta.en(v);
    pone(j, p.x, p.z, est.mapa.ruta.rumbo(v)); est.ev.push(["pasa", "vuelve", k, j.x, j.z, j.giro]); return true;
  }

  /* ================= LO QUE DECIDE QUIEN DIRIGE ================= */
  function paso(est, H) {
    const o = est.nie, q = est.inq, DT = H.DT, m = est.mapa, modo = (x, n) => { o.modo = x; o.mt = 0; o.n = n; est.ev.push(["pasa", "modo", x, n]); }, vivos = H.activos(est); q.t += DT; q.fuera = q.est !== "atrapa"; q.cerca = 99;
    if (q.est === "atrapa" && q.t > 2.7) { H.pon(q, "lejos"); q.fuera = true; const a = o.aves[q.ave]; if (a) { a.alerta = 0; if (a.lleva) { coloca(est, q.ave); est.ev.push(["pasa", "torna", q.ave, a.u]); } } }
    // El tiempo: calma, aviso, blanco. Arriba se acaba el viento.
    if (o.modo === "calma" && o.mt > R.calma[Math.min(o.n, R.calma.length - 1)] * (est.op.tranquilo ? 1.25 : 1) && vivos.length) modo("aviso", o.n);
    else if (o.modo === "aviso" && o.mt > R.aviso) { modo("blanco", o.n + 1); detras(est, vivos); }
    else if (o.modo === "blanco" && o.mt > R.blanco) modo("calma", o.n);
    if (o.modo === "calma" && vivos.some(j => H2(j.x - CX, j.z - CZ) < R.cima)) modo("cima", o.n);
    // Cuánto los molestas
    o.aves.forEach((a, i) => {
      let s = 0, quien = null, dm = 99; for (const j of vivos) { const d = H2(j.x - a.x, j.z - a.z); if (d < dm) { dm = d; } if (j.bajo >= 0) continue; let v = 0; if (d < R.corre && j.modo === 3 && o.modo === "calma") v += 0.42; /* con el viento no te oyen: a cobijarse se puede correr */ if (j.linterna && d < R.luz && ((a.x - j.x) * -Math.sin(j.giro) + (a.z - j.z) * -Math.cos(j.giro)) / (d || 1) > 0.94) v += 0.36; if (v > s) { s = v; quien = j; } }
      const antes = a.alerta; if (m.aves[i].t === "ronda" && o.modo !== "cima") s *= 0.6; a.alerta = s > 0 ? Math.min(1, a.alerta + s * DT * (est.op.tranquilo ? 0.6 : 1)) : Math.max(0, a.alerta - DT * 0.16);
      if (antes < 0.45 && a.alerta >= 0.45) est.ev.push(["pasa", "molesta", i, a.x, a.z]); if (a.alerta >= 1 && quien && q.est !== "atrapa") { a.alerta = 0.3; come(est, quien, i, quien.linterna ? "luz" : "corre", H); }
    });
    for (const j of vivos) { if (q.est === "atrapa") break; const k = est.jug.indexOf(j);
      if (j.pide) { const i = j.pide - 1; j.pide = 0; come(est, j, i, "mudo", H); }
      else if (j.frio >= 1 && j.bajo < 0) { let i = 0, d = 1e9; o.aves.forEach((a, n) => { const v = H2(a.x - j.x, a.z - j.z); if (m.aves[n].t === "canta" && !est.jug.some(p => p.bajo === n) && v < d) { d = v; i = n; } }); come(est, j, i, "frio", H); }
      else if (j.vis >= 1 && j.bajo >= 0) { const i = j.bajo; come(est, j, i, "ojos", H); } void k; }
    if (q.est === "atrapa") { const a = o.aves[q.ave]; if (a) { q.x = a.x; q.z = a.z; q.giro = a.g; } }
  }
  // Al empezar lo blanco, los que quedaron atrás (o ya te cobijaron) salen a seguirte.
  function detras(est, vivos) {
    if (!vivos.length) return; const C = est.mapa.cerro, u = Math.min(...vivos.map(j => C.donde(j.x, j.z).u)), L = est.mapa.ruta.largo, us = Math.max(...vivos.map(j => j.sigue || 0)); let n = 0;
    est.nie.aves.map((a, i) => [a, i]).filter(([a, i]) => est.mapa.aves[i].t === "canta" && (a.u < u - 1 / L || est.mapa.aves[i].u <= us) && !est.jug.some(j => j.bajo === i)).sort((a, b) => b[0].u - a[0].u).forEach(([a, i]) => {
      const m = Math.max(0.012, Math.min(0.93, u - (R.sigue + n * 2.4) / L)); n++; if (m > a.u + 0.004) { a.meta = m; est.ev.push(["pasa", "sigue", i, m]); } });
  }

  /* ================= QUIEN SUBE SOLO: las pruebas, y Tomás =================
     `habil` 0..1: qué tan pronto parte a cobijarse, y si se fija en los ojos. */
  function robot(est, k, habil, lider) {
    const j = est.jug[k], m = est.mapa, C = m.cerro, r = M.azar(est.semilla + 77 + k); let habla = null, ultima = -99, tarda = 0, modo = "", engano = false, campo = null, cc = -1, giro = j.giro;
    const di = (f, cada) => { if (lider >= 0 && est.t - ultima > cada) { habla = f; ultima = est.t; } };
    // Rodea a los pájaros: su lugar se tapa en una copia del plano, que se rehace cuando alguno se mueve.
    let L = null, sello = ""; const plano = () => { const q = est.nie.aves.map(a => Math.round(a.x * 2) + "," + Math.round(a.z * 2)).join(); if (q === sello) return; sello = q; L = m.libre.slice(); cc = -1; for (const a of est.nie.aves) for (let c = -5; c <= 5; c++) for (let d = -5; d <= 5; d++) if (c * c + d * d < 27) L[(Math.floor(a.z / CEL) + c) * N + Math.floor(a.x / CEL) + d] = 0; };
    const va = (e, x, z) => { plano(); const c = M.cerca(L, Math.floor(x / CEL), Math.floor(z / CEL), 9); if (c !== cc) { campo = M.distancias(L, c); cc = c; } const a = M.cerca(L, Math.floor(j.x / CEL), Math.floor(j.z / CEL), 7); if (a < 0 || campo[a] < 0) return 99; let b = a; for (let n = 0; n < 5; n++) { let w = b; for (let q = -1; q <= 1; q++) for (let i = -1; i <= 1; i++) { const o = b + q * N + i; if (campo[o] >= 0 && campo[o] < campo[w] && (!i || !q || (campo[b + i] >= 0 && campo[b + q * N] >= 0))) w = o; } b = w; }
      if (b !== a || H2((b % N + 0.5) * CEL - j.x, ((b / N | 0) + 0.5) * CEL - j.z) > 0.3) giro = Math.atan2(j.x - (b % N + 0.5) * CEL, j.z - ((b / N | 0) + 0.5) * CEL); e.giro = giro; e.az = -1; return campo[a] * CEL; };
    const f = () => {
      const o = est.nie, e = { ax: 0, az: 0, giro, alza: 0, corre: false, suave: 1 }; if (!activo(j)) return e; const jefe = lider >= 0 && est.jug[lider].vivo && !est.jug[lider].fuera ? est.jug[lider] : null; if (habla) { e.di = habla; habla = null; }
      if (o.modo !== modo) { modo = o.modo; if (modo === "aviso") { tarda = (1 - habil) * 9 * r(); engano = r() < (1 - habil) * 0.35; di("oye0", 8); } if (modo === "blanco") di("corre0", 8); }
      const peligro = o.modo === "blanco" && o.mt < R.blanco - 1.5 || o.modo === "aviso" && o.mt > tarda;
      if (j.bajo >= 0) { e.giro = giro = j.bajoG + 1.5; e.alza = -0.5; if (!peligro && j.bajoT > 1 && !(jefe && jefe.bajo >= 0)) e.usa = est.paso % 8 < 3; return e; }
      if (peligro && o.modo !== "cima") { let i = -1, d = 1e9; o.aves.forEach((a, n) => { if (!engano && !sirve(m.aves[n])) return; const v = H2(a.x - j.x, a.z - j.z) + Math.abs(a.u - C.donde(j.x, j.z).u) * 60; if (v < d) { d = v; i = n; } }); const a = o.aves[i], l = H2(a.x - j.x, a.z - j.z); if (l < 1.6) { e.giro = giro = Math.atan2(j.x - a.x, j.z - a.z); e.usa = true; } else va(e, a.x, a.z); e.corre = l > 9 && !j.ahogo && habil > 0.3; return e; }
      if (jefe) { const d = H2(jefe.x - j.x, jefe.z - j.z); if (d > 2.4) { va(e, jefe.x, jefe.z); e.corre = d > 7 && !j.ahogo && o.aves.every(a => H2(a.x - j.x, a.z - j.z) > R.corre + 1); } if (o.modo !== "cima" || est.jug[lider].haz <= 0) return e; }
      const s = m.salida, l = H2(s.x - j.x, s.z - j.z); if (l < 3) { e.giro = giro = Math.atan2(j.x - s.x, j.z - s.z); if (l > 1.5) e.az = -1; else e.usa = true; } else va(e, s.fx, s.fz); return e;
    };
    return f;
  }
  return { genera, empieza, siempre, paso, objetivo, velocidad, toca, sostiene, hecho, aplica, estado, lee, despierta, robot, R, CX, CZ, ALTURA, lugar };
});
