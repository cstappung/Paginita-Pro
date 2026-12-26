/* TRASTIENDA · nivel 6, el hospital: correr.
   No hay nada que activar ni dónde esconderse. Un solo corredor larguísimo que
   dobla sobre sí mismo, y el Camillero detrás, empujando su camilla. No se cansa
   y no se va. Lo que tienes para ganarle metros:
   - volcar lo que hay contra las paredes (`tum`): la camilla choca y se traba;
   - cerrar un cortafuego (`cor`) detrás de ti: lo golpea hasta romperlo;
   - leer los letreros: el que cuelga chueco miente, y lleva a un fondo ciego.
   Se gana llegando a la puerta del final. Si te alcanza, despiertas en el último
   cortafuego que pasó alguien del grupo.

   El plano: un camino que pasa por todas las casillas de una reja de 16 × 20 sin
   cruzarse (un ciclo alrededor de un árbol), del que se usa un tramo; lo que sobra
   da los desvíos falsos y las piezas del lado.

   Estado propio, `est.hos`: tum[i] 0 en pie, 1 botado, 2 apartado; tumT[i] cuándo
   cayó; cor[i] 0 abierto, 1 cerrado, 2 roto; vida[i] lo que aguanta; alarma; hito,
   el último cortafuego pasado. Se cuenta por la red con «hace» (lo de un jugador)
   y «pasa» (lo del Camillero). */
(function (raiz, fabrica) {
  if (typeof module === "object" && module.exports) module.exports = fabrica(require("./mapa.js"));
  else raiz.TrastiendaHospital = fabrica(raiz.TrastiendaMapa);
})(typeof self !== "undefined" ? self : this, function (M) {
  "use strict";
  const { CEL, N, NT, GIROS, TEJ } = M, CX = 16, CZ = 20, PX = 5, PZ = 4, LARGO = 208;
  const R = { cierra: 1.25, destraba: 1.1, vida: [8.5, 7, 6], choca: 2.1, cae: 0.55, frente: 1.45, tramo: 3 };
  const DIR = [[1, 0], [0, 1], [-1, 0], [0, -1]];
  const centro = c => ({ x: (c % CX) * 3 + 1.6, z: (c / CX | 0) * 2.4 + 1.3 });
  const celda = (x, z) => Math.floor(z / CEL) * N + Math.floor(x / CEL);

  /* ================= EL PLANO ================= */
  // Un ciclo que pasa por las 320 casillas: se rodea un árbol de 8 × 10. El árbol sigue derecho mientras puede: da corredores largos.
  function ciclo(r) {
    const W = CX / 2, H = CZ / 2, une = new Set(), visto = new Uint8Array(W * H), pila = [[r.ent(0, W - 1), r.ent(0, H - 1), r.ent(0, 3)]];
    visto[pila[0][1] * W + pila[0][0]] = 1;
    while (pila.length) {
      const [x, z, d] = pila[pila.length - 1], op = [];
      for (let k = 0; k < 4; k++) { const a = x + DIR[k][0], b = z + DIR[k][1]; if (a >= 0 && b >= 0 && a < W && b < H && !visto[b * W + a]) op.push(k); }
      if (!op.length) { pila.pop(); continue; }
      const k = op.includes(d) && r() < 0.72 ? d : r.uno(op), a = x + DIR[k][0], b = z + DIR[k][1];
      visto[b * W + a] = 1; une.add((z * W + x) + ">" + (b * W + a)); une.add((b * W + a) + ">" + (z * W + x)); pila.push([a, b, k]);
    }
    const hay = (x, z, k) => une.has((z * W + x) + ">" + ((z + DIR[k][1]) * W + x + DIR[k][0]));
    const pasa = (c, k) => { // ¿se pasa de esta casilla a la de al lado?
      const x = c % CX, z = c / CX | 0, a = x + DIR[k][0], b = z + DIR[k][1]; if (a < 0 || b < 0 || a >= CX || b >= CZ) return false;
      const u = x >> 1, v = z >> 1; if (a >> 1 !== u || b >> 1 !== v) return hay(u, v, k);
      return !(k % 2 ? hay(u, v, x & 1 ? 0 : 2) : hay(u, v, z & 1 ? 1 : 3)); // dentro de un bloque: abierto si el árbol no sale por ese lado
    };
    const o = [0]; let c = 0, de = -1;
    for (;;) { let k = 0; for (; k < 4; k++) if (k !== de && pasa(c, k)) break; c += DIR[k][0] + DIR[k][1] * CX; de = (k + 2) % 4; if (c === 0) break; o.push(c); }
    return o;
  }
  const rumbo = (a, b) => (b === a + 1 ? 0 : b === a + CX ? 1 : b === a - 1 ? 2 : 3);

  function genera(semilla) {
    for (let k = 0; k < 400; k++) { const m = intenta((semilla + k * 104729) >>> 0); if (m) { m.semilla = semilla; m.vuelta = k; return m; } }
    throw new Error("sin plano para " + semilla);
  }
  function intenta(sem) {
    const r = M.azar(sem), vuelta = ciclo(r), T = vuelta.length; if (T !== CX * CZ) return null; if (r() < 0.5) vuelta.reverse();
    const en = i => vuelta[((i % T) + T) % T];
    // El final: tres casillas derechas y, al frente, una que no se use. El comienzo: tres derechas también, con el pabellón detrás.
    const fin = r.baraja(Array.from({ length: T }, (_, i) => i)).find(i => {
      const d = rumbo(en(i - 1), en(i)); for (let k = 1; k < 4; k++) if (rumbo(en(i - k - 1), en(i - k)) !== d) return false;
      const x = en(i) % CX + DIR[d][0], z = (en(i) / CX | 0) + DIR[d][1]; if (x >= 0 && z >= 0 && x < CX && z < CZ) { const c = z * CX + x, j = vuelta.indexOf(c), a = ((i - j) % T + T) % T; if (a <= LARGO + 4) return false; }
      const o = i - LARGO, e = rumbo(en(o), en(o + 1)); for (let k = -4; k < 3; k++) if (rumbo(en(o + k), en(o + k + 1)) !== e) return false;
      return true;
    });
    if (fin === undefined) return null;
    const ruta = Array.from({ length: LARGO + 1 }, (_, i) => en(fin - LARGO + i)), cola = [1, 2, 3, 4].map(k => en(fin - LARGO - k)), uso = new Int16Array(CX * CZ).fill(-1);
    ruta.forEach((c, i) => { uso[c] = i; }); cola.forEach(c => { uso[c] = 0; }); const dirs = ruta.map((c, i) => (i < LARGO ? rumbo(c, ruta[i + 1]) : rumbo(ruta[i - 1], c)));
    const recto = i => i > 0 && i < LARGO && dirs[i - 1] === dirs[i];

    const s = new Uint8Array(N * N).fill(1);
    const cava = c => { const x = (c % CX) * PX * TEJ, z = (c / CX | 0) * PZ * TEJ; for (let j = z + 1; j < z + PZ * TEJ; j++) for (let i = x + 1; i < x + PX * TEJ; i++) s[j * N + i] = 0; };
    // Abre el muro entre dos casillas: entero, o un vano de `ancho` celdas con dintel.
    const abre = (a, b, ancho) => {
      const d = rumbo(a, b), c = d < 2 ? b : a, x = (c % CX) * PX * TEJ, z = (c / CX | 0) * PZ * TEJ, porX = d % 2 === 0, L = (porX ? PZ : PX) * TEJ - 1, m = ancho ? (L - ancho) >> 1 : 0;
      for (let k = m; k < L - m; k++) { const q = porX ? (z + 1 + k) * N + x : z * N + x + 1 + k; s[q] = ancho ? 2 : 0; }
      return porX ? { x: (x + 0.5) * CEL, z: (z + 1 + L / 2) * CEL, eje: 0, ancho: (L - 2 * m) * CEL } : { x: (x + 1 + L / 2) * CEL, z: (z + 0.5) * CEL, eje: 1, ancho: (L - 2 * m) * CEL };
    };
    ruta.forEach(cava); cola.forEach(cava);

    // Los cortafuegos: a un cuarto, a la mitad y a tres cuartos, en un trozo derecho.
    const cortes = [], alli = new Set();
    for (const f of [0.26, 0.51, 0.76]) { let i = Math.round(f * LARGO), v = -1; for (let k = 0; k < 9 && v < 0; k++) for (const q of [i + k, i - k]) if (recto(q) && recto(q + 1) && recto(q - 1)) { v = q; break; } if (v < 0) return null; cortes.push({ i: v }); alli.add(v); }
    for (let i = 0; i < LARGO; i++) if (!alli.has(i)) abre(ruta[i], ruta[i + 1]);
    for (let i = 0; i < 4; i++) abre(cola[i], i ? cola[i - 1] : ruta[0]);
    for (const c of cortes) Object.assign(c, abre(ruta[c.i], ruta[c.i + 1], 9), { d: dirs[c.i] });
    const tramoDe = i => cortes.reduce((a, c) => a + (i > c.i ? 1 : 0), 0);

    // Los desvíos falsos: donde la ruta dobla y al frente queda una casilla sin usar (lo que más tienta), o a un lado.
    const desvios = [], libreC = c => c >= 0 && uso[c] < 0, vec = (c, d) => { const x = c % CX + DIR[d][0], z = (c / CX | 0) + DIR[d][1]; return x < 0 || z < 0 || x >= CX || z >= CZ ? -1 : z * CX + x; };
    const cand = []; for (let i = 7; i < LARGO - 8; i++) { if (cortes.some(c => Math.abs(c.i - i) < 4)) continue; const da = dirs[i - 1]; if (dirs[i] !== da && libreC(vec(ruta[i], da))) cand.push([i, da, 0]); else for (const e of [1, 3]) { const d = (da + e) % 4; if (d !== dirs[i] && libreC(vec(ruta[i], d))) cand.push([i, d, 1]); } }
    r.baraja(cand); cand.sort((a, b) => a[2] - b[2]);
    for (const [i, d] of cand) {
      if (desvios.length > 7) break; if (desvios.some(o => Math.abs(o.i - i) < 13)) continue;
      const via = [ruta[i]]; let c = vec(ruta[i], d), e = d; while (via.length < 5 && libreC(c)) { via.push(c); uso[c] = 1000 + desvios.length; const op = [e, (e + 1) % 4, (e + 3) % 4].filter(k => libreC(vec(c, k))); if (!op.length) break; e = op.includes(e) && r() < 0.5 ? e : r.uno(op); c = vec(c, e); }
      if (via.length < 3) { via.slice(1).forEach(c => { uso[c] = -1; }); continue; }
      via.slice(1).forEach((c, k) => { cava(c); abre(via[k], c); }); desvios.push({ i, d, via });
    }
    if (desvios.length < 5) return null; desvios.sort((a, b) => a.i - b.i);
    // Los letreros: antes de cada desvío. El primero dice la verdad y el segundo miente; después, a la suerte, sin tres iguales seguidos.
    const letreros = desvios.map((o, k) => {
      const da = dirs[o.i - 1], a = centro(ruta[o.i]), miente = k === 0 ? 0 : k === 1 ? 1 : r() < 0.45 ? 1 : 0, va = miente ? o.d : dirs[o.i];
      o.miente = miente; return { x: a.x - DIR[da][0] * 1.15, z: a.z - DIR[da][1] * 0.9, d: da, hacia: va === da ? 0 : va === (da + 1) % 4 ? 1 : -1, miente, i: o.i }; // hacia: 0 derecho, 1 a la derecha, −1 a la izquierda
    });
    for (let k = 2; k < letreros.length; k++) if (letreros[k].miente === letreros[k - 1].miente && letreros[k].miente === letreros[k - 2].miente) { const o = desvios[k], l = letreros[k], da = l.d, va = l.miente ? dirs[o.i] : o.d; l.miente = o.miente = 1 - l.miente; l.hacia = va === da ? 0 : va === (da + 1) % 4 ? 1 : -1; }

    // Piezas del lado: una casilla sin usar con un vano angosto.
    const piezas = [];
    for (const i of r.baraja(Array.from({ length: LARGO - 6 }, (_, i) => i + 3))) {
      if (piezas.length >= 15) break; if (cortes.some(c => Math.abs(c.i - i) < 2) || desvios.some(o => Math.abs(o.i - i) < 2) || piezas.some(p => Math.abs(p.i - i) < 5)) continue;
      const d = r.baraja([0, 1, 2, 3]).find(d => libreC(vec(ruta[i], d))); if (d === undefined) continue; const c = vec(ruta[i], d); uso[c] = 2000; cava(c); const v = abre(ruta[i], c, d % 2 ? 7 : 5); piezas.push({ i, c, d, v });
    }

    /* --- muebles --- */
    const muebles = [], tumbables = [], MED = M.MUEBLES;
    const pon = (t, x, z, g, extra) => { const [a, b, h] = MED[t], q = { t, x, z, g, hx: g % 2 ? b : a, hz: g % 2 ? a : b, h, v: r(), ...extra }; muebles.push(q); return q; };
    // Contra la pared de un corredor: `lado` ±1, `u` a lo largo. El mueble mira hacia el centro.
    const orilla = (c, d, lado, u, t, extra) => {
      const o = centro(c), porX = d % 2 === 0, m = (porX ? 1.1 : 1.4) - MED[t][1] - 0.04, x = o.x + (porX ? u : lado * m), z = o.z + (porX ? lado * m : u), g = porX ? (lado > 0 ? 2 : 0) : (lado > 0 ? 3 : 1);
      return pon(t, x, z, g, extra);
    };
    const ocupado = new Set([0, 1, LARGO, LARGO - 1, LARGO - 2]); cortes.forEach(c => { for (let k = -1; k < 3; k++) ocupado.add(c.i + k); }); desvios.forEach(o => { ocupado.add(o.i); ocupado.add(o.i - 1); }); piezas.forEach(p => ocupado.add(p.i));
    let ult = 3; const quieto = [];
    for (let i = 5; i < LARGO - 5; i++) {
      if (!recto(i) || ocupado.has(i)) continue; const lado = r() < 0.5 ? 1 : -1;
      if (i - ult >= 6 + (tumbables.length % 3)) { ult = i; const t = r.uno(["percha", "percha", "repisa", "biombo"]), q = orilla(ruta[i], dirs[i], lado, 0, t, { mio: 1, n: tumbables.length }); tumbables.push({ t, x: q.x, z: q.z, g: q.g, i, cx: centro(ruta[i]).x, cz: centro(ruta[i]).z }); }
      else if (r() < 0.30) { const t = r.uno(["camilla", "camilla", "ruedas", "carro", "silla"]); orilla(ruta[i], dirs[i], lado, (r() - 0.5) * 0.6, t === "camilla" ? "camilla" : t); quieto.push(i); }
    }
    if (tumbables.length < 14) return null;
    for (const p of piezas) { const o = centro(p.c), D = DIR[p.d]; pon("catre", o.x + D[0] * 0.2, o.z + (D[1] ? D[1] * 0.1 : 0), p.d % 2 ? (p.d === 1 ? 2 : 0) : (p.d === 0 ? 3 : 1), { v: r() }); if (r() < 0.6) pon("percha", o.x + (p.d % 2 ? 0.95 : D[0] * 0.95), o.z + (p.d % 2 ? D[1] * 0.55 : 0.75), 0); }
    for (const o of desvios) { const c = o.via[o.via.length - 1], a = centro(c); pon("camilla", a.x, a.z, r.ent(0, 1) * 1, { v: r() }); }
    { const a = centro(ruta[0]), d = dirs[0], porX = d % 2 === 0; pon("camilla", a.x + (porX ? -0.3 : 1.0), a.z + (porX ? 0.72 : -0.3), porX ? 0 : 1, { v: 0.1 }); }

    const libre = M.camina(s, muebles, 2), sD = dirs[LARGO], fC = centro(ruta[LARGO]), g = [3, 2, 1, 0][sD]; // la puerta mira hacia quien llega
    const salida = { x: fC.x + DIR[sD][0] * 1.4, z: fC.z + DIR[sD][1] * 1.1, g, sala: 0, c: -1 }; salida.fx = salida.x + GIROS[g][0] * 0.7; salida.fz = salida.z + GIROS[g][1] * 0.7;
    salida.c = M.cerca(libre, Math.floor(salida.fx / CEL), Math.floor(salida.fz / CEL), 3); if (salida.c < 0) return null;
    const falta = M.distancias(libre, salida.c), a0 = centro(ruta[0]), ini = M.cerca(libre, Math.floor(a0.x / CEL), Math.floor(a0.z / CEL), 6); if (ini < 0 || !(falta[ini] > 0)) return null;
    const total = falta[ini] * CEL; if (total < 330) return null;
    for (const o of tumbables) { const c = M.cerca(libre, Math.floor(o.cx / CEL), Math.floor(o.cz / CEL), 4); if (c < 0 || falta[c] < 0) return null; }

    // Luz: un tubo por casilla, muchos muertos. Un circuito por tramo.
    const tubos = [], alto = c => ({ x: 1.2 + (c % CX) * 3, z: 0.9 + (c / CX | 0) * 2.4 });
    let mal = 0; ruta.forEach((c, i) => { let vive = r() < 0.66; mal = vive ? 0 : mal + 1; if (mal > 2 || i < 3 || i > LARGO - 2 || desvios.some(o => o.i === i)) { vive = true; mal = 0; } tubos.push({ ...alto(c), sec: tramoDe(i), vive }); });
    cola.forEach((c, k) => tubos.push({ ...alto(c), sec: 0, vive: k < 2 })); for (const o of desvios) o.via.slice(1).forEach((c, k) => tubos.push({ ...alto(c), sec: tramoDe(o.i), vive: k === 0 ? r() < 0.7 : r() < 0.3 })); piezas.forEach(p => tubos.push({ ...alto(p.c), sec: tramoDe(p.i), vive: r() < 0.4 }));

    const salas = [], deSala = new Int16Array(NT * NT).fill(-1), sala = (c, i, extra) => { const q = { i: salas.length, x: (c % CX) * PX, z: (c / CX | 0) * PZ, w: PX, h: PZ, ady: [], sec: tramoDe(i), paso: i, ...extra }; q.cx = q.x * 0.6 + 1.6; q.cz = q.z * 0.6 + 1.3; q.c = M.cerca(libre, Math.floor(q.cx / CEL), Math.floor(q.cz / CEL), 6); q.d = q.c < 0 ? -1 : falta[q.c]; salas.push(q); for (let z = q.z; z < q.z + PZ; z++) for (let x = q.x; x < q.x + PX; x++) deSala[z * NT + x] = q.i; };
    ruta.forEach((c, i) => sala(c, i, { pasillo: true })); cola.forEach(c => sala(c, 0, { pasillo: true })); desvios.forEach(o => o.via.slice(1).forEach(c => sala(c, o.i, { pasillo: true, ciego: true }))); piezas.forEach(p => sala(p.c, p.i, {}));

    // Los papeles: el primero al despertar, tres después de cada cortafuego y tres en las piezas del lado. Pilas, donde quepan.
    const sueltos = [], piso = (c, t, dx, dz, extra) => { const o = centro(c), k = M.cerca(libre, Math.floor((o.x + dx) / CEL), Math.floor((o.z + dz) / CEL), 5); if (k < 0 || falta[k] < 0) return false; sueltos.push({ t, x: (k % N + 0.5) * CEL, z: ((k / N | 0) + 0.5) * CEL, y: 0.012, g: r() * 6.28, ...extra }); return true; };
    const D0 = DIR[dirs[0]], giro = Math.atan2(-D0[0], -D0[1]); sueltos.push({ t: "nota", x: a0.x + D0[0] * 1.5, z: a0.z + D0[1] * 1.5, y: 0.012, g: giro + 0.1, n: 60 });
    cortes.forEach((c, k) => piso(ruta[c.i + 2], "nota", 0.2, 0.2, { n: 62 + k * 2 })); const orden = piezas.slice().sort((a, b) => a.i - b.i);
    [0.12, 0.45, 0.8].forEach((f, k) => { let j = Math.floor(f * orden.length); while (j < orden.length && !piso(orden[j].c, "nota", -DIR[orden[j].d][0] * 0.9, -DIR[orden[j].d][1] * 0.8, { n: 61 + k * 2 })) j++; });
    [0.05, 0.3, 0.6, 0.93].forEach(f => { const p = orden[Math.floor(f * orden.length)]; piso(p.c, "pila", DIR[p.d][1] * 0.7 - DIR[p.d][0] * 0.9, DIR[p.d][0] * 0.6 - DIR[p.d][1] * 0.8, {}); });
    if (sueltos.filter(o => o.t === "nota").length < 7) return null;

    const f4 = centro(cola[3]);
    return {
      nivel: 6, hondo: null, pozas: [], vapor: [], N, CEL, ALTO: M.ALTOS[6], DINTEL: M.DINTEL, LADO: M.LADO, s, libre, salas, deSala, NT,
      inicio: { x: a0.x, z: a0.z, giro, sala: 0 }, fono: null, salida, tableros: [], casilleros: [], puertas: [], muebles, tubos, ductos: [], sueltos, cajones: [], faltan: [0, 0, 0],
      ruta: ruta.map(centro), dirs, desvios: desvios.map(o => ({ i: o.i, d: o.d, miente: o.miente, via: o.via.map(centro) })), letreros, cortes, tumbables, falta, total,
      pabellon: { x: f4.x - D0[0] * 1.4, z: f4.z - D0[1] * 1.1, d: dirs[0], cx: f4.x, cz: f4.z }, // las puertas por donde sale el Camillero
    };
  }
  M.EXTRA[6] = genera;
  Object.assign(M.MUEBLES, { percha: [0.2, 0.2, 1.95], repisa: [0.42, 0.2, 1.8], biombo: [0.62, 0.12, 1.75], camilla: [1.0, 0.34, 0.92], ruedas: [0.3, 0.36, 0.95], carro: [0.36, 0.24, 1.0], catre: [0.46, 0.98, 0.95] });

  /* ================= LAS REGLAS ================= */
  function empieza(est) {
    const m = est.mapa; est.hos = { tum: m.tumbables.map(() => 0), tumT: m.tumbables.map(() => -9), cor: [0, 0, 0], vida: R.vida.slice(), alarma: 0, hito: 0, traba: 0, cual: -1, avance: 0 };
    est.topes = []; est.inq.x = m.pabellon.cx; est.inq.z = m.pabellon.cz; est.inq.giro = m.inicio.giro; est.inq.campoC = -2; est.dir.calma = 99;
    for (const j of est.jug) j.hito = 0;
  }
  const faltaDe = (est, x, z) => { const c = M.cerca(est.libreInq, Math.floor(x / CEL), Math.floor(z / CEL), 5), f = c < 0 ? -1 : est.mapa.falta[c]; return f < 0 ? est.mapa.total : f * CEL; };
  // De qué lado de un cortafuego está un punto: positivo, ya lo pasó.
  const lado = (c, x, z) => (x - c.x) * DIR[c.d][0] + (z - c.z) * DIR[c.d][1];
  const cajaDe = c => { const a = c.ancho / 2; return c.eje === 0 ? [c.x - 0.06, c.z - a, c.x + 0.06, c.z + a] : [c.x - a, c.z - 0.06, c.x + a, c.z + 0.06]; };
  const topes = est => { est.topes = est.mapa.cortes.filter((_, i) => est.hos.cor[i] === 1).map(cajaDe); };
  // ¿Se interpone un cortafuego cerrado?
  // ¿El cortafuego está en el camino de él a `j`? No sirve mirar a qué lado queda: el pasillo da la vuelta, y él cruzaba la puerta cerrada como si nada.
  function medio(est, c, q, j) { if (!j.dist) return lado(c, j.x, j.z) > 0; const d = (x, z) => { const k = M.cerca(est.libreInq, Math.floor(x / CEL), Math.floor(z / CEL), 5); return k < 0 ? 1e9 : j.dist[k]; }; return d(c.x, c.z) < d(q.x, q.z); }
  function entre(est, a, b) { return est.mapa.cortes.findIndex((c, i) => est.hos.cor[i] === 1 && lado(c, a.x, a.z) * lado(c, b.x, b.z) < 0 && Math.min(Math.hypot(a.x - c.x, a.z - c.z), Math.hypot(b.x - c.x, b.z - c.z)) < 2.2); }

  function siempre(est, H) {
    const o = est.hos, m = est.mapa; let mejor = 1e9;
    est.jug.forEach((j, k) => {
      if (!j.vivo || j.fuera || j.caido > 0) return; const c = j.distC >= 0 ? m.falta[j.distC] * CEL : m.total; if (c >= 0) { j.falta = c; mejor = Math.min(mejor, c); }
      m.cortes.forEach((c, i) => { if (i + 1 > o.hito && Math.hypot(j.x - c.x, j.z - c.z) < 4 && lado(c, j.x, j.z) > 0.5) o.hito = i + 1; });
      if (!j.ajeno) { if (j.quietoT > H.K.espera && j.aire < 1) j.aire = Math.min(1, j.aire + H.DT / H.K.repone * 0.35); // el miedo da piernas
        if (j.falta < 0.9 && H.h2(j.x - m.salida.x, j.z - m.salida.z) < 1.2) { j.fuera = true; est.abre = 1; est.ev.push(["escapa", k]); } }
      if (j.falta < 7) est.abre = 1; // la puerta se abre sola para quien llega
    });
    if (mejor < 1e9) o.avance = Math.max(o.avance, 1 - mejor / m.total);
  }
  function velocidad(est, j) { // pasar por encima de lo botado cuesta
    const o = est.hos; for (let i = 0; i < o.tum.length; i++) if (o.tum[i] === 1 && est.t - o.tumT[i] > R.cae) { const t = est.mapa.tumbables[i]; if (Math.abs(j.x - t.cx) < 0.75 && Math.abs(j.z - t.cz) < 0.75) return 0.5; } return 1;
  }
  function objetivo(est, j, prueba) {
    const o = est.hos, m = est.mapa; m.tumbables.forEach((t, i) => { if (!o.tum[i]) prueba("tumba", i, t.x, t.z, 1.9, 0.3, { t: "tumba" }); });
    m.cortes.forEach((c, i) => { if (o.cor[i] === 2) return; const p = c.eje === 0 ? { t: 1 } : { t: 1 }; if (o.cor[i] === 1 && est.t - (j.cerroT || -9) < 3) return; /* quien sigue apretando después de cerrarla no la abre de nuevo */ if (o.cor[i] === 1) prueba("destraba", i, c.x - DIR[c.d][0] * 0.12 * (lado(c, j.x, j.z) > 0 ? -1 : 1), c.z - DIR[c.d][1] * 0.12 * (lado(c, j.x, j.z) > 0 ? -1 : 1), 1.5, 0, p); else if (lado(c, j.x, j.z) > 0.35) prueba("cortafuego", i, c.x, c.z, 1.75, 0, p); });
  }
  const bota = (est, i, H, j) => { const o = est.hos; if (o.tum[i]) return false; o.tum[i] = 1; o.tumT[i] = est.t; if (j) void H; return true; };
  function toca(est, j, k, q, i, H) { if (q === "tumba" && bota(est, i, H, j)) est.ev.push(["hace", k, "tumba", i]); }
  const sostiene = (est, j, q) => (q === "cortafuego" ? R.cierra : q === "destraba" ? R.destraba : 0);
  function hecho(est, j, k, q, i) { const v = q === "cortafuego" ? 1 : 0; if (est.hos.cor[i] === 2) return; if (v) j.cerroT = est.t; est.hos.cor[i] = v; topes(est); est.ev.push(["hace", k, v ? "cierra" : "abre", i]); }
  function aplica(est, e, H) {
    const o = est.hos, [, a, que, i] = e; if (e[0] === "hace") { if (que === "tumba") return bota(est, i, H); if (que === "cierra" || que === "abre") { if (!(i in o.cor) || o.cor[i] === 2) return false; o.cor[i] = que === "cierra" ? 1 : 0; topes(est); return true; } return false; }
    if (a === "alarma") o.alarma = o.alarma || est.t; else if (a === "rompe") { o.cor[que] = 2; topes(est); } else if (a === "choca") { o.tum[que] = 1; } else if (a === "aparta") o.tum[que] = 2;
    else if (a === "vuelve") { const j = est.jug[que]; if (!j) return false; pone(j, e[3], e[4], e[5]); }
    return true;
  }
  const pone = (j, x, z, g) => { Object.assign(j, { x, z, giro: g, alza: 0, vx: 0, vz: 0, aire: 1, ahogo: 0, espera: 0, caido: 0, dentro: -1, red: null, dist: null, linterna: 0 }); };
  const estado = est => { const o = est.hos; return [o.tum.join(""), o.cor.join(""), o.alarma ? 1 : 0, o.hito]; };
  function lee(est, x) {
    const o = est.hos; if (!Array.isArray(x)) return; if (typeof x[0] === "string" && x[0].length === o.tum.length) for (let i = 0; i < o.tum.length; i++) { const v = +x[0][i]; if (v > o.tum[i]) { o.tum[i] = v; o.tumT[i] = Math.min(o.tumT[i] > 0 ? o.tumT[i] : est.t - 1, est.t); } }
    if (typeof x[1] === "string") for (let i = 0; i < 3; i++) if (x[1][i] === "2" && o.cor[i] !== 2) { o.cor[i] = 2; topes(est); } if (x[2] && !o.alarma) o.alarma = est.t; o.hito = Math.max(o.hito, x[3] | 0);
  }
  // Despiertas en el último cortafuego; él vuelve a empezar unos metros más atrás.
  function despierta(est, j, k) {
    if (j.vidas <= 0) return false; const m = est.mapa, h = est.hos.hito, i = h ? m.cortes[h - 1].i + 2 : 1, p = m.ruta[i], d = DIR[m.dirs[i]], n = est.varios ? (k - 1.5) * 0.35 : 0;
    pone(j, p.x + d[1] * n, p.z + d[0] * n, Math.atan2(-d[0], -d[1])); est.ev.push(["pasa", "vuelve", k, j.x, j.z, j.giro]); return true;
  }

  /* ================= EL CAMILLERO ================= */
  function detras(est, H, metros) { // lo pone en la ruta, a tantos metros por detrás del último
    const m = est.mapa; let peor = 0; for (const p of H.activos(est)) peor = Math.max(peor, p.falta || 0); for (const p of est.jug) if (p.caido > 0 || p.espera) { const h = est.hos.hito, i = h ? m.cortes[h - 1].i + 2 : 1; peor = Math.max(peor, faltaDe(est, m.ruta[i].x, m.ruta[i].z)); }
    let mejor = null, md = 1e9; m.ruta.forEach(p => { const c = M.cerca(est.libreInq, Math.floor(p.x / CEL), Math.floor(p.z / CEL), 5); if (c < 0) return; const d = Math.abs(m.falta[c] * CEL - peor - metros); if (d < md) { md = d; mejor = c; } });
    if (peor + metros > m.total + 4) mejor = M.cerca(est.libreInq, Math.floor(m.pabellon.cx / CEL), Math.floor(m.pabellon.cz / CEL), 5); H.manda(est, mejor); est.inq.v = 0;
  }
  function paso(est, H) {
    const { DT, h2, lim, pon, camina } = H, q = est.inq, o = est.hos, m = est.mapa, tranq = est.op.tranquilo ? 1 : 0, ox = q.x, oz = q.z; q.t += DT; q.ciego = 0;
    const vivos = H.activos(est);
    if (q.est === "atrapa") { if (q.t > 2.7) { pon(q, "lejos"); q.fuera = true; est.dir.calma = 2.2; est.ev.push(["seva"]); } return; }
    if (!vivos.length) { q.v = 0; q.cerca = 99; return; }
    if (!o.alarma) { q.fuera = true; if (est.t > 14 || vivos.some(p => h2(p.x - m.inicio.x, p.z - m.inicio.z) > 5.5)) { o.alarma = est.t; est.dir.calma = 1.6; est.ev.push(["pasa", "alarma"]); } q.cerca = 99; return; }
    if (q.est === "lejos") { // detrás de las puertas del pabellón, o después de haberse llevado a alguien
      est.dir.calma -= DT; q.cerca = 99; q.v = 0; if (est.dir.calma > 0) return; if (q.salio) detras(est, H, 22); q.salio = 1; q.fuera = false; pon(q, "viene"); est.ev.push(["pasa", "sale"]);
    }
    let j = vivos[0], dc = 1e9; for (const p of vivos) { const d = H.camino(est, p); if (d < dc) { dc = d; j = p; } } q.cerca = dc; q.quien = est.jug.indexOf(j); for (const p of vivos) p.vistoT = H.seVen(est, q.x, q.z, p.x, p.z) ? 0 : p.vistoT + DT;

    // Un cortafuego cerrado: a golpes
    const k = m.cortes.findIndex((c, i) => o.cor[i] === 1 && h2(c.x - q.x, c.z - q.z) < R.frente + 0.55 && lado(c, q.x, q.z) < 0 && medio(est, c, q, j));
    if (k >= 0) {
      if (q.est !== "golpea") { pon(q, "golpea"); q.cual = k; est.ev.push(["pasa", "topa", k]); } q.v = 0; const a = o.vida[k]; o.vida[k] -= DT * (tranq ? 0.75 : 1);
      if (Math.floor(a / 1.3) !== Math.floor(o.vida[k] / 1.3)) est.ev.push(["pasa", "golpe", k, Math.max(0, o.vida[k] / R.vida[k])]);
      if (o.vida[k] <= 0) { o.cor[k] = 2; topes(est); est.ev.push(["pasa", "rompe", k]); pon(q, "viene"); } return;
    }
    if (q.est === "golpea") pon(q, "viene");
    // Algo botado en el camino: la camilla se traba
    if (q.traba > 0) { q.traba -= DT; q.v = 0; if (q.traba <= 0) { o.tum[q.cual] = 2; est.ev.push(["pasa", "aparta", q.cual]); } return; }
    const fx = q.x - Math.sin(q.giro) * R.frente * 0.7, fz = q.z - Math.cos(q.giro) * R.frente * 0.7, i = o.tum.findIndex((v, i) => v === 1 && est.t - o.tumT[i] > R.cae * 0.6 && h2(m.tumbables[i].cx - fx, m.tumbables[i].cz - fz) < 0.95);
    if (i >= 0) { q.traba = R.choca + tranq * 0.8; q.cual = i; q.v = 0; est.ev.push(["pasa", "choca", i]); return; }

    // Alcanzar: basta con que te toque la punta de la camilla
    for (const p of vivos) { const a = h2(p.x - q.x, p.z - q.z), px = q.x - Math.sin(q.giro) * R.frente, pz = q.z - Math.cos(q.giro) * R.frente; if ((a < H.K.alcance || h2(p.x - px, p.z - pz) < 0.52) && H.seVen(est, q.x, q.z, p.x, p.z) && entre(est, q, p) < 0) { H.atrapa(est, p, m.desvios.some(o => o.via.slice(1).some(v => Math.abs(v.x - p.x) < 1.6 && Math.abs(v.z - p.z) < 1.3)) ? "ciego" : p.aire < 0.12 || p.ahogo > 0 ? "sinaire" : "camilla"); return; } }

    /* A qué paso viene. De lejos trota para no perderse; de cerca afloja un poco: se tiene que
       poder escapar por las piernas, y perder por los errores. */
    const T = o.hito, cerca = dc < 11 && q.est !== "lejos"; if (cerca && q.est !== "persigue") { pon(q, "persigue"); if (est.t - (q.gritoT || -99) > 14) { q.gritoT = est.t; est.dir.persecuciones++; H.animo(j); est.ev.push(["ve", q.quien, q.x, q.z]); } } else if (dc > 15 && q.est === "persigue") pon(q, "viene");
    const v = (dc > 24 ? 6.4 : dc > 15 ? 4.9 + T * 0.08 : dc > 8 ? 3.9 + T * 0.10 : 3.5 + T * 0.12) * (tranq ? 0.88 : 1) * lim(0.45 + q.t * 0.6, 0, 1), g0 = q.giro;
    camina(est, j.distC, v); const gd = Math.abs(Math.atan2(Math.sin(q.giro - g0), Math.cos(q.giro - g0))) / DT; if (gd > 2.2) { q.v *= 0.955; if (est.t - (q.chilla || -9) > 1.6) { q.chilla = est.t; est.ev.push(["pasa", "curva", q.x, q.z]); } } // en las esquinas derrapa
    H.pisa(est, ox, oz);
  }

  /* ================= QUIEN CORRE SOLO: el jugador de mentira de las pruebas, y Tomás =================
     `habil` 0..1: cuánto aprovecha lo que hay y cuánto le cree a los letreros. */
  function robot(est, k, habil, lider) {
    const j = est.jug[k], m = est.mapa, r = M.azar(est.semilla + 77 + k), libre = M.camina(m.s, m.muebles, 2); let corre = false, giro = j.giro, yerro = {}, usado = 0, habla = null, ultima = -99, quieto = 0, px = 0, pz = 0, pausa = 0, casilla = -1;
    const di = (f, cada) => { if (lider >= 0 && est.t - ultima > cada) { habla = f; ultima = est.t; } };
    const baja = (d, sube) => { const a = M.cerca(libre, Math.floor(j.x / CEL), Math.floor(j.z / CEL), 5); if (a < 0) return; let b = a; for (let n = 0; n < 6; n++) { let w = b; for (let q = -1; q <= 1; q++) for (let i = -1; i <= 1; i++) { const o = b + q * N + i; if (d[o] >= 0 && (sube ? d[o] > d[w] : d[o] < d[w]) && (!i || !q || (d[b + i] >= 0 && d[b + q * N] >= 0))) w = o; } if (w === b) break; b = w; } if (b !== a) giro = Math.atan2(j.x - (b % N + 0.5) * CEL, j.z - ((b / N | 0) + 0.5) * CEL); };
    const campos = {}; return function () {
      const q = est.inq, o = est.hos, e = { ax: 0, az: -1, giro, alza: 0, corre: false }; if (!j.vivo || j.fuera || j.caido) return e; const viene = !q.fuera, d = viene ? H2(q.x - j.x, q.z - j.z) : 99, atras = viene ? faltaDe(est, q.x, q.z) - (j.falta || 0) : 99, jefe = lider >= 0 ? est.jug[lider] : null;
      let meta = m.falta;
      // En un desvío, el torpe le cree al letrero que miente (o se equivoca igual), va hasta el fondo y vuelve
      if (lider < 0) m.desvios.forEach((v, n) => { const p = v.via[0]; if (yerro[n] === undefined && Math.abs(p.x - j.x) < 1.4 && Math.abs(p.z - j.z) < 1.1) yerro[n] = r() < (v.miente ? 0.75 : 0.10) * (1 - habil) ? 1 : 0; if (yerro[n] === 1) { const f = v.via[Math.min(2, v.via.length - 1)]; if (Math.abs(f.x - j.x) < 1.5 && Math.abs(f.z - j.z) < 1.2) yerro[n] = 2; else meta = campos[n] || (campos[n] = M.distancias(libre, M.cerca(libre, Math.floor(f.x / CEL), Math.floor(f.z / CEL), 6))); } });
      baja(meta); e.giro = giro;
      { const n = Math.floor(j.x / 3) + Math.floor(j.z / 2.4) * CX; if (n !== casilla) { casilla = n; if (lider < 0 && Math.abs(Math.atan2(Math.sin(giro - j.giro), Math.cos(giro - j.giro))) > 0.3 && r() < 0.75 * (1 - habil)) pausa = 12 + r() * 40; } if (pausa > 0) { pausa--; e.az = -0.25; } } // la gente mira antes de doblar
      if (corre ? j.aire < 0.08 + (1 - habil) * 0.0 || j.ahogo : j.aire > (atras < 9 ? 0.3 : 0.55 + 0.3 * habil)) corre = !corre && !j.ahogo; if (atras > 30 && habil < 0.5 && viene) corre = false; e.corre = corre && o.alarma > 0;
      if (jefe) { // Tomás: a la vista de su compañero, un poco adelante si él viene cerca
        const suya = jefe.vivo && !jefe.fuera && !jefe.caido ? jefe.falta || m.total : null; if (suya !== null) { const ventaja = suya - (j.falta || m.total); if (ventaja > 7 && d > 6 || !o.alarma && ventaja > 1.5) { e.az = 0; e.corre = false; e.giro = Math.atan2(j.x - jefe.x, j.z - jefe.z); } else if (ventaja < -4) e.corre = !j.ahogo; else if (ventaja > 3 && d > 9) e.corre = false; }
        if (est.ev.some(v => v[0] === "ve")) di("corre0", 9); else if (est.ev.some(v => v[0] === "pasa" && v[1] === "topa")) di("sefue0", 40);
      }
      const x = j.mira; if (x && x.q === "tumba" && viene && atras < 40 && atras > 0 && r() < 0.03 + habil * 0.4 && est.paso - usado > 12) { e.usa = true; usado = est.paso; }
      // Cerrar el cortafuego: con él a más de unos segundos, y con todos pasados
      const c = m.cortes.findIndex((c, i) => o.cor[i] === 0 && lado(c, j.x, j.z) > 0.4 && H2(c.x - j.x, c.z - j.z) < 2.6);
      if (c >= 0 && o.alarma && habil > 0.2 && !(jefe && jefe.vivo && !jefe.fuera && lado(m.cortes[c], jefe.x, jefe.z) < 0.4 && H2(m.cortes[c].x - jefe.x, m.cortes[c].z - jefe.z) < 40)) { const q0 = m.cortes[c], l = lado(q0, j.x, j.z), dq = viene ? H2(q.x - q0.x, q.z - q0.z) : 99; if (dq > 6 || j.haz > 0.4) { if (l < 0.9) { e.corre = false; } else { e.az = e.ax = 0; e.corre = false; e.giro = Math.atan2(j.x - q0.x, j.z - q0.z); e.usa = true; } } }
      const mv = H2(j.x - px, j.z - pz); px = j.x; pz = j.z; if (e.az && mv < 0.004) { if (++quieto > 25) { e.ax = est.paso % 80 < 40 ? 1 : -1; if (quieto > 90) quieto = 0; } } else quieto = Math.max(0, quieto - 2);
      if (habla) { e.di = habla; habla = null; } return e;
    };
  }
  const H2 = (a, b) => Math.sqrt(a * a + b * b);
  return { genera, empieza, siempre, paso, objetivo, velocidad, toca, sostiene, hecho, aplica, estado, lee, despierta, robot, faltaDe, R };
});
