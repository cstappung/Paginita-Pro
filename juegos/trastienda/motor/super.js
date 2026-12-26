/* TRASTIENDA · nivel 7, el supermercado: cazar.
   La salida no se abre con nada: se abre cuando la bestia deja de andar suelta.
   La Rastrera no ve. Sigue el rastro que dejan tus pies, paso por paso, unos
   segundos detrás de ti. Eso la hace peligrosa y también la hace tonta: si
   cruzas una cámara de frío, ella la cruza por donde mismo. Bajas la palanca
   cuando está adentro y mantienes el frío hasta que se quede quieta.
   Y cuando crees que terminaste, resulta que esa era la cría.

   - Las cámaras (`mapa.camaras`) son pasillos entre la sala de ventas y la
     bodega, con cortina en las dos bocas y una palanca afuera de cada una.
   - El piso mojado (`mapa.mojado`) no guarda rastro, y lava los zapatos unos pasos.
   - La carne de los congeladores (`mapa.neveras`) se lanza: va y se la come.

   Estado propio, `est.sup`: ras, el rastro {x, z, t, k}; cam[k] = {st, t, frio,
   vida}: st 0 abierta, 1 cerrada, 2 con una congelada, 3 rota por un rato;
   nev[i] 1 por abrir; presas, cuántas van; madre; gana, cuándo se ganó.
   «hace» es lo de un jugador y «pasa» lo de ella (o de quien dirige). */
(function (raiz, fabrica) {
  if (typeof module === "object" && module.exports) module.exports = fabrica(require("./mapa.js"));
  else raiz.TrastiendaSuper = fabrica(raiz.TrastiendaMapa);
})(typeof self !== "undefined" ? self : this, function (M) {
  "use strict";
  const { CEL, N, NT, GIROS, TEJ } = M, H2 = (a, b) => Math.sqrt(a * a + b * b), BANDA = 56, BODEGA = 66, P6 = 0.6;
  const R = { paso: 0.55, dura: [42, 60], lava: 3, frio: [6.5, 9], vida: [13, 17], rota: 40, abre: 3.2, baja: 0.45, come: 6.5, huele: 4.6, nevera: 0.9, segunda: 13 };
  const celda = (x, z) => Math.floor(z / CEL) * N + Math.floor(x / CEL);
  Object.assign(M.MUEBLES, { gondola: [0.6, 0.44, 1.9], nevera: [0.85, 0.42, 0.88], vitrina: [0.6, 0.36, 2.05], cajera: [0.42, 1.15, 0.95], carrito: [0.29, 0.46, 1.0], pallet: [0.6, 0.6, 1.3], rack: [1.2, 0.5, 2.9], mando: [0.2, 0.08, 1.5] });

  /* ================= EL PLANO ================= */
  function genera(semilla) {
    for (let k = 0; k < 200; k++) { const m = intenta((semilla + k * 104729) >>> 0); if (m) { m.semilla = semilla; m.vuelta = k; return m; } }
    throw new Error("sin plano para " + semilla);
  }
  function intenta(sem) {
    const r = M.azar(sem), s = new Uint8Array(N * N).fill(1), MED = M.MUEBLES, cava = (x0, x1, z0, z1, v = 0) => { for (let j = z0; j < z1; j++) for (let i = x0; i < x1; i++) s[j * N + i] = v; };
    cava(1, NT * TEJ, 1, BANDA * TEJ); cava(1, NT * TEJ, BODEGA * TEJ + 1, NT * TEJ);
    // Entre la sala y la bodega: cuatro cámaras y tres pasos corrientes, alternados.
    const camaras = [], pasos = [], sitios = [4, 15, 26, 37, 48, 59, 70].map(x => x + r.ent(0, 2));
    sitios.forEach((x, k) => {
      if (k % 2) { cava(x * TEJ + 4, x * TEJ + 14, BANDA * TEJ, BODEGA * TEJ + 1, 2); cava(x * TEJ + 4, x * TEJ + 14, BANDA * TEJ + 1, BODEGA * TEJ); pasos.push({ x: x * P6 + 1.8, z: (BANDA + BODEGA) * 0.3 }); return; }
      const c = (x + 3) * P6 + 0.1, i = (x + 3) * TEJ - 4; cava(x * TEJ + 1, (x + 6) * TEJ, BANDA * TEJ + 1, BODEGA * TEJ); cava(i, i + 9, BANDA * TEJ, BANDA * TEJ + 1, 2); cava(i, i + 9, BODEGA * TEJ, BODEGA * TEJ + 1, 2);
      const za = BANDA * P6 + 0.1, zb = BODEGA * P6 + 0.1, l = 1.55; camaras.push({ x: c, z: (za + zb) / 2, za, zb, x0: x * P6 + CEL, x1: (x + 6) * P6, ancho: 1.8, mandos: [{ x: c + l, z: za - 0.18, g: 2 }, { x: c + l, z: zb + 0.18, g: 0 }] });
    });
    // La bodega, partida en tres con pasos anchos.
    for (const x of [27, 54]) { const p = x + r.ent(-1, 1), a = BODEGA + r.ent(2, 7); for (let j = BODEGA * TEJ; j < NT * TEJ; j++) if (j < a * TEJ || j > (a + 5) * TEJ) s[j * N + p * TEJ] = 1; }

    const muebles = [], ocupa = [], cabe = (x, z, hx, hz, m) => !ocupa.some(o => Math.abs(o[0] - x) < o[2] + hx + m && Math.abs(o[1] - z) < o[3] + hz + m), pon = (t, x, z, g, extra) => { const [a, b, h] = MED[t], q = { t, x, z, g, hx: g % 2 ? b : a, hz: g % 2 ? a : b, h, v: r(), ...extra }; muebles.push(q); ocupa.push([x, z, q.hx, q.hz]); return q; };
    camaras.forEach((c, k) => c.mandos.forEach((o, i) => { pon("mando", o.x, o.z + (i ? -0.1 : 0.1), o.g, { k }); o.fx = o.x; o.fz = o.z + (i ? 0.6 : -0.6); ocupa.push([o.fx, o.fz, 0.4, 0.5]); ocupa.push([c.x, i ? c.zb + 1 : c.za - 1, 1, 1]); })); pasos.forEach(p => { ocupa.push([p.x, BANDA * P6 - 0.9, 1.1, 1]); ocupa.push([p.x, BODEGA * P6 + 1.1, 1.1, 1]); });
    /* Las góndolas: hileras a lo largo de z, en dos bandas. Los pasillos caen bajo los tubos.
       A cada hilera le falta al menos un módulo: siempre hay por dónde pasar al pasillo del lado. */
    const neveras = [], mojado = [];
    for (let a = 0; a < 15; a++) for (const [z0, n] of [[9.0, 8], [21.6, 8]]) {
      const x = 2.7 + a * 3; if (x > 46.6) continue; const t = r(), falta = r.ent(1, n - 2), dos = r() < 0.4 ? r.ent(0, n - 1) : -1;
      if (t < 0.13) { for (let k = 0; k < n - 1; k += 2) if (r() < 0.8) { pon("nevera", x, z0 + 1.2 + k * 1.2, r() < 0.5 ? 1 : 3); neveras.push(muebles[muebles.length - 1]); } continue; } // una isla de congeladores: se ve por encima
      if (t < 0.20) { for (let k = 0; k < 3; k++) pon("pallet", x + (r() - 0.5) * 0.3, z0 + 1.6 + k * 3.1, r.ent(0, 3)); continue; }
      for (let k = 0; k < n; k++) if (k !== falta && k !== dos) pon("gondola", x, z0 + 0.6 + k * 1.2, 1);
    }
    // Las cajas y los carritos, adelante; vitrinas y congeladores contra los muros de los lados.
    const cx = 24.3 + 3 * r.ent(-2, 2); for (let a = -3; a <= 3; a++) { if (a === 0) continue; const x = cx + a * 3; if (x > 2 && x < 46.5) pon("cajera", x, 5.6, 0); }
    for (let k = 0; k < 7; k++) { const x = 2 + r() * 44.5, z = 1.4 + r() * 2.2; if (Math.abs(x - cx) > 2.6 && cabe(x, z, 0.4, 0.5, 0.5)) pon("carrito", x, z, r.ent(0, 3), { gira: r() * 1.2 - 0.6 }); }
    for (const [x, g] of [[0.6, 1], [48.2, 3]]) for (let z = 9; z < 32; z += 1.25) if (r() < 0.62 && cabe(x, z, 0.36, 0.6, 0)) pon("vitrina", x, z, g);
    for (let k = 0; k < 26; k++) { const x = 1.5 + r() * 45.5, z = 41.3 + r() * 6.2, t = r() < 0.5 ? "rack" : r() < 0.6 ? "pallet" : "carrito", g = t === "rack" ? 0 : r.ent(0, 3), [a, b] = MED[t], hx = g % 2 ? b : a, hz = g % 2 ? a : b; let bien = cabe(x, z, hx, hz, 0.75); for (let j = Math.floor((z - hz - 0.5) / CEL); j <= Math.floor((z + hz + 0.4) / CEL) && bien; j++) for (let i = Math.floor((x - hx - 0.5) / CEL); i <= Math.floor((x + hx + 0.5) / CEL); i++) if (i < 1 || i >= N - 1 || j < 1 || j >= N || s[j * N + i] === 1) { bien = false; break; } if (bien) pon(t, x, z, g); }
    for (let k = 0; k < 60 && neveras.length < 9; k++) { const x = 3 + r() * 42, z = r() < 0.5 ? 19.95 : 32.6 - r() * 0.2; if (cabe(x, z, 0.85, 0.42, 0.95)) neveras.push(pon("nevera", x, z, 0)); }
    if (neveras.length < 6) return null;

    const libre = M.camina(s, muebles, 2), ini = { x: cx, z: 2.2 }, ci = M.cerca(libre, Math.floor(ini.x / CEL), Math.floor(ini.z / CEL), 5); if (ci < 0) return null; const dist = M.distancias(libre, ci);
    const llega = (x, z, q = 3) => { const c = M.cerca(libre, Math.floor(x / CEL), Math.floor(z / CEL), q); return c >= 0 && dist[c] >= 0; };
    for (const c of camaras) if (!llega(c.x, c.z) || !c.mandos.every(o => llega(o.fx, o.fz))) return null;
    const nev = neveras.map(m => { for (const g of [m.g, (m.g + 2) % 4]) { const x = m.x + GIROS[g][0] * 0.8, z = m.z + GIROS[g][1] * 0.8; if (llega(x, z, 2)) { m.g = g; return { x: m.x, z: m.z, g, fx: x, fz: z, m, que: 1 }; } } return null; }).filter(Boolean); if (nev.length < 6) return null;
    r.baraja(nev.slice()).forEach((o, i) => { if (i > nev.length * 0.75) o.que = 0; });
    // Por dónde se ve: las góndolas, las vitrinas y los racks tapan igual que un muro.
    const sv = s.slice(); for (const m of muebles) if (m.h > 1.7) for (let j = Math.floor((m.z - m.hz) / CEL + 0.3); j <= Math.floor((m.z + m.hz) / CEL - 0.3); j++) for (let i = Math.floor((m.x - m.hx) / CEL + 0.3); i <= Math.floor((m.x + m.hx) / CEL - 0.3); i++) sv[j * N + i] = 1;

    // El piso mojado: manchones que cruzan un pasillo entero
    for (let k = 0; k < 90 && mojado.length < 9; k++) { const abajo = mojado.length > 6, x = 1.2 + 3 * r.ent(0, 15), z = abajo ? 41.5 + r() * 5 : 10 + r() * 22, c = M.cerca(libre, Math.floor(x / CEL), Math.floor(z / CEL), 3); if (c < 0 || dist[c] < 0 || mojado.some(o => H2(o.x - x, o.z - z) < 7)) continue; mojado.push({ x, z, a: 1.3, b: 1.2 + r() * 0.6 }); }
    if (mojado.length < 7) return null;

    const tubos = []; for (let z = 0.9; z < 48; z += 2.4) for (let x = 1.2; x < 48; x += 3) {
      let bien = true; for (let j = -2; j < 3 && bien; j++) for (let i = -3; i < 4; i++) if (s[Math.floor(z / CEL + j) * N + Math.floor(x / CEL + i)] === 1) { bien = false; break; } if (!bien) continue;
      const fondo = z > BODEGA * P6, cam = z > BANDA * P6 && !fondo; tubos.push({ x, z, sec: fondo ? 2 : cam ? 2 : x < 24.3 ? 0 : 1, vive: cam || H2(x - ini.x, z - ini.z) < 3.4 || r() < (fondo ? 0.34 : 0.40), cam }); }
    for (const t of tubos) if (!t.cam && t.vive && H2(t.x - ini.x, t.z - ini.z) > 5 && r() < 0.07) t.sec = 3;

    const salas = [], deSala = new Int16Array(NT * NT).fill(-1), sala = (x, z, w, h, sec, extra) => { const q = { i: salas.length, x, z, w, h, ady: [], sec, ...extra }; q.cx = (x + w / 2) * P6 + 0.1; q.cz = (z + h / 2) * P6 + 0.1; q.c = M.cerca(libre, Math.floor(q.cx / CEL), Math.floor(q.cz / CEL), 9); q.d = q.c < 0 ? -1 : dist[q.c]; salas.push(q); for (let j = z; j < z + h; j++) for (let i = x; i < x + w; i++) deSala[j * NT + i] = q.i; };
    for (const [z, h] of [[0, 14], [14, 18], [32, 14], [46, 10]]) for (let x = 0; x < 80; x += 20) sala(x, z, x === 60 ? 21 : 20, h, x < 40 ? 0 : 1); for (let x = 0; x < 81; x += 27) sala(x, BODEGA, 27, 15, 2); camaras.forEach((c, k) => sala(sitios[k * 2], BANDA, 6, BODEGA - BANDA, 2, { camara: k }));

    const sueltos = [{ t: "nota", x: ini.x, z: ini.z + 1.5, y: 0.012, g: Math.PI + 0.1, n: 70 }], hay = (x, z, t, extra) => { const c = M.cerca(libre, Math.floor(x / CEL), Math.floor(z / CEL), 6); if (c < 0 || dist[c] < 0) return false; const a = (c % N + 0.5) * CEL, b = ((c / N | 0) + 0.5) * CEL; if (sueltos.some(o => H2(o.x - a, o.z - b) < 1)) return false; sueltos.push({ t, x: a, z: b, y: 0.012, g: r() * 6.28, ...extra }); return true; };
    { const c = r.baraja(camaras.slice()), cs = c.slice().sort((a, b) => Math.abs(a.x - ini.x) - Math.abs(b.x - ini.x));
      const donde = [[ini.x + 3 * r.uno([-1, 1]), 8.2], [cs[0].x - 1.5, cs[0].za - 1.2], [cs[0].x, cs[0].zb + 2.2], [1.2 + 3 * r.ent(1, 14), 20.4], [1.2 + 3 * r.ent(1, 14), 14], [cs[2].x, cs[2].zb + 3.5]]; for (let k = 0; k < 6; k++) if (!hay(donde[k][0], donde[k][1], "nota", { n: 71 + k })) return null; }
    for (let k = 0, n = 0; k < 50 && n < 5; k++) if (hay(1.2 + 3 * r.ent(0, 15), 8 + r() * 24, "pila", {})) n++; for (let k = 0, n = 0; k < 50 && n < 3; k++) if (hay(1.2 + 3 * r.ent(0, 15), 9 + r() * 38, "lata", {})) n++;
    const salida = { x: cx, z: CEL, g: 0, sala: 0, c: ci, fx: cx, fz: CEL + 0.7 };
    return {
      nivel: 7, hondo: null, pozas: [], vapor: [], N, CEL, ALTO: M.ALTOS[7], DINTEL: M.DINTEL, LADO: M.LADO, s, sv, libre, salas, deSala, NT,
      inicio: { x: ini.x, z: ini.z, giro: Math.PI, sala: 0 }, fono: null, salida, tableros: [], casilleros: [], puertas: [], muebles, tubos, ductos: [], sueltos, cajones: [], faltan: [0, 0, 0],
      camaras, pasos, neveras: nev, mojado,
    };
  }
  M.EXTRA[7] = genera;

  /* ================= LAS REGLAS ================= */
  function empieza(est) {
    const m = est.mapa; est.sup = { ras: [], cam: m.camaras.map(() => ({ st: 0, t: -99, frio: 0, vida: 0 })), nev: m.neveras.map(() => 1), presas: 0, madre: 0, gana: 0, ocupa: m.camaras.map(() => 0) }; est.base = est.libreInq; est.topes = [];
    est.jug.forEach(j => { j.rx = j.x; j.rz = j.z; j.limpio = 0; }); est.dir.calma = 26; est.inq.madre = 0; est.inq.recelo = 0;
  }
  const dentro = (c, x, z, m = 0) => x > c.x0 - m && x < c.x1 + m && z > c.za - m && z < c.zb + m;
  const enCam = (est, x, z, m) => est.mapa.camaras.findIndex(c => dentro(c, x, z, m));
  const seVe = (est, x0, z0, x1, z1) => M.ve(est.mapa.sv, x0, z0, x1, z1) && !est.topes.some(t => { const z = (t[1] + t[3]) / 2; if ((z0 - z) * (z1 - z) >= 0) return false; const x = x0 + (x1 - x0) * (z - z0) / (z1 - z0); return x > t[0] && x < t[2]; });
  // Una cortina abajo cierra el paso a todos, y a ella le cambia el mapa.
  function cierra(est) {
    const l = est.base.slice(); est.topes = []; est.mapa.camaras.forEach((c, k) => { const s = est.sup.cam[k].st; if (s !== 1 && s !== 2) return; for (const z of [c.za, c.zb]) { est.topes.push([c.x - 0.95, z - 0.07, c.x + 0.95, z + 0.07]); const f = Math.floor(z / CEL); for (let j = f - 1; j <= f + 1; j++) for (let i = Math.floor((c.x - 1) / CEL); i <= Math.floor((c.x + 1) / CEL); i++) l[j * N + i] = 0; } });
    est.libreInq = est.pisaInq = l; est.inq.campoC = -2; for (const j of est.jug) j.dist = null;
  }
  const pasaA = (est, k, st) => { const c = est.sup.cam[k]; c.st = st; c.t = est.t; if (st === 1) { c.frio = 0; c.vida = R.vida[est.sup.madre]; } cierra(est); };
  const moja = (est, x, z) => est.mapa.mojado.some(o => Math.abs(x - o.x) < o.a && Math.abs(z - o.z) < o.b);

  function siempre(est, H) {
    const o = est.sup, m = est.mapa, q = est.inq;
    for (const [k, j] of est.jug.entries()) {
      if (!j.vivo || j.fuera || j.caido > 0) { j.rx = j.x; j.rz = j.z; continue; } if (j.red && j.ajeno && H2(j.x - j.rx, j.z - j.rz) > 4) { j.rx = j.x; j.rz = j.z; }
      if (moja(est, j.x, j.z)) { if (!(j.limpio > est.t) && !j.ajeno && est.t - (j.lavoT || -99) > 12) { j.lavoT = est.t; est.ev.push(["pasa", "lava", k]); } j.limpio = est.t + R.lava; j.rx = j.x; j.rz = j.z; }
      else if (H2(j.x - j.rx, j.z - j.rz) >= R.paso) { if (!(j.limpio > est.t) && !j.suave) o.ras.push({ x: j.x, z: j.z, t: est.t, k, g: Math.atan2(j.rx - j.x, j.rz - j.z), l: j.lado }); j.rx = j.x; j.rz = j.z; }
    }
    while (o.ras.length && (est.t - o.ras[0].t > R.dura[o.madre] + 4 || o.ras.length > 700)) o.ras.shift();
    m.camaras.forEach((c, k) => { // qué hay adentro, y cuánto frío lleva
      let n = !q.fuera && dentro(c, q.x, q.z) || o.cam[k].st === 2 ? 1 : 0; for (const j of est.jug) if (j.vivo && !j.fuera && !(j.caido > 0) && dentro(c, j.x, j.z)) n = 1; o.ocupa[k] = n;
      const s = o.cam[k]; if (s.st === 1 && q.est === "encerrada" && q.cam === k) { let h = 0; for (const j of est.jug) if (j.haz > 0 && c.mandos.some(p => H2(p.fx - j.x, p.fz - j.z) < 1.3)) h++; if (h) s.frio = Math.min(1, s.frio + H.DT / R.frio[o.madre] * (h > 1 ? 1.5 : 1) * (est.op.tranquilo ? 1.2 : 1)); else s.frio = Math.max(0, s.frio - H.DT * 0.02); }
    });
    if (o.gana && est.t - o.gana > 4.2) est.jug.forEach((j, k) => { if (!j.ajeno && j.vivo && !j.fuera) { if (j.caido > 0) return; j.fuera = true; est.ev.push(["escapa", k]); } }); // se acabó: salen todos los que sigan en pie
    if (o.gana) est.abre = 1;
  }
  const velocidad = () => 1;
  function objetivo(est, j, prueba) {
    const o = est.sup, m = est.mapa; m.camaras.forEach((c, k) => { const s = o.cam[k].st; c.mandos.forEach((p, i) => { if (s === 0) prueba("cortina", k * 2 + i, p.x, p.z, 1.4, 0.3, { t: 1 }); else if (s === 1 && est.inq.est === "encerrada" && est.inq.cam === k) prueba("frio", k * 2 + i, p.x, p.z, 1.5, 0.5, { t: 1 }); }); });
    m.neveras.forEach((p, i) => { if (o.nev[i]) prueba("nevera", i, p.x, p.z, 1.45, 0, p); });
    if (!o.gana) prueba("cerradas", 0, m.salida.x, m.salida.z, 1.3, -0.2, { t: 1 });
  }
  function toca(est, j, k, q, i, H) {
    if (q === "cortina") { const c = i >> 1; if (est.sup.cam[c].st) return; pasaA(est, c, 1); est.ev.push(["hace", k, "cortina", c]); j.usaA = 1; H.estallo(est, j.x, j.z, 20, "cortina"); }
    else if (q === "cerradas") est.ev.push(["hace", k, "cerradas", 0]);
  }
  const sostiene = (est, j, q) => (q === "nevera" ? R.nevera : q === "frio" ? 60 : 0);
  function hecho(est, j, k, q, i, H) { if (q !== "nevera" || !est.sup.nev[i]) return; est.sup.nev[i] = 0; const h = est.mapa.neveras[i].que; if (h && j.latas < H.K.latas) j.latas++; est.ev.push(["hace", k, "nevera", i, h]); }
  function aplica(est, e) {
    const o = est.sup, [t, a, b, c, d] = e;
    if (t === "hace") { if (b === "cortina") { if (!o.cam[c] || o.cam[c].st) return false; pasaA(est, c, 1); return true; } if (b === "nevera") { if (!o.nev[c]) return false; o.nev[c] = 0; return true; } return false; }
    if (a === "abre" || a === "revienta" || a === "hiela" || a === "arregla") { if (!o.cam[b]) return false; const st = { abre: 0, revienta: 3, hiela: 2, arregla: 0 }[a]; if (o.cam[b].st !== st) pasaA(est, b, st); if (a === "hiela") { o.cam[b].quien = c > 1 ? 1 : 0; o.presas = Math.max(o.presas, c); if (c > 1) o.gana = o.gana || est.t; } }
    else if (a === "madre") { o.madre = 1; est.inq.madre = 1; } else if (a === "come") { const l = est.latas.filter(l => !l.comida).sort((p, q) => H2(p.x - b, p.z - c) - H2(q.x - b, q.z - c))[0]; if (l) l.comida = est.t; } else if (a === "vuelve") { const j = est.jug[b]; if (!j) return false; pone(j, c, d, e[5]); } else if (a === "encierra") est.inq.cam = b;
    return true;
  }
  const pone = (j, x, z, g) => { Object.assign(j, { x, z, giro: g, alza: 0, vx: 0, vz: 0, aire: 0.8, ahogo: 0, espera: 0, caido: 0, dentro: -1, red: null, dist: null, linterna: 0, rx: x, rz: z }); };
  const estado = est => { const o = est.sup; return [o.cam.map(c => [c.st, Math.round(c.frio * 100) / 100]), o.nev.join(""), o.presas, o.madre, est.inq.cam === undefined ? -1 : est.inq.cam, o.gana ? 1 : 0]; };
  function lee(est, x) {
    const o = est.sup; if (!Array.isArray(x) || !Array.isArray(x[0])) return; x[0].forEach((c, k) => { const s = o.cam[k]; if (!s || !Array.isArray(c)) return; if (s.st !== c[0] && est.t - s.t > 1.5) { pasaA(est, k, c[0] | 0); } if (Math.abs(s.frio - c[1]) > 0.12) s.frio = +c[1] || 0; });
    if (typeof x[1] === "string") for (let i = 0; i < o.nev.length; i++) if (x[1][i] === "0") o.nev[i] = 0; o.presas = Math.max(o.presas, x[2] | 0); if (x[3]) o.madre = est.inq.madre = 1; est.inq.cam = x[4]; if (x[5] && !o.gana) o.gana = est.t;
  }
  function despierta(est, j, k, H) { // lejos de ella, y nunca dentro de una cámara
    if (j.vidas <= 0) return false; let mejor = null, mv = -1; for (const q of est.mapa.salas) { if (q.c < 0 || q.camara !== undefined) continue; const x = (q.c % N + 0.5) * CEL, z = ((q.c / N | 0) + 0.5) * CEL, v = Math.min(H.h2(x - est.inq.x, z - est.inq.z), 26) + est.r() * 6; if (v > mv) { mv = v; mejor = { x, z }; } }
    pone(j, mejor.x, mejor.z, est.r() * 6.28); est.ev.push(["pasa", "vuelve", k, j.x, j.z, j.giro]); return true;
  }

  /* ================= LA RASTRERA ================= */
  function paso(est, H) {
    const { DT, h2, lim, pon, camina } = H, q = est.inq, o = est.sup, D = est.dir, m = est.mapa, tranq = est.op.tranquilo ? 1 : 0, ox = q.x, oz = q.z, MA = o.madre, vida = R.dura[MA]; q.t += DT; q.ciego = 0;
    // Las cortinas: la vacía se abre sola; la rota se arregla al rato
    o.cam.forEach((c, k) => { const u = est.t - c.t; if (c.st === 1 && !(q.est === "encerrada" && q.cam === k)) { if (u > R.baja && u - DT <= R.baja + 1e-9) { if (!q.fuera && dentro(m.camaras[k], q.x, q.z, 0.15) && q.est !== "atrapa") { pon(q, "encerrada"); q.cam = k; q.v = 0; est.ev.push(["pasa", "encierra", k]); } else if (!q.fuera && h2(q.x - m.camaras[k].x, q.z - m.camaras[k].z) < 16) q.recelo = Math.min(2, (q.recelo || 0) + 1); } else if (u > R.abre) { pasaA(est, k, 0); est.ev.push(["pasa", "abre", k]); } } else if (c.st === 3 && u > R.rota) { pasaA(est, k, 0); est.ev.push(["pasa", "arregla", k]); } });
    const vivos = H.activos(est);
    if (q.est === "atrapa") { if (q.t > 2.7) H.retira(est, 20 - MA * 4); return; }
    if (o.gana) { q.fuera = true; q.est = "lejos"; q.cerca = 99; return; }
    if (q.est === "encerrada") {
      const k = q.cam, c = o.cam[k], C = m.camaras[k], p = vivos.find(p => dentro(C, p.x, p.z)); q.cerca = 6; q.v = 0; q.x += (C.x - q.x) * 0.03; q.z += (C.z + (q.boca || 1) * 2.1 - q.z) * 0.05; q.giro += lim(Math.atan2(Math.sin((q.boca > 0 ? Math.PI : 0) - q.giro), Math.cos((q.boca > 0 ? Math.PI : 0) - q.giro)), -DT * 5, DT * 5);
      if (p && q.t > 0.9) { pasaA(est, k, 0); est.ev.push(["pasa", "abre", k]); H.atrapa(est, p, "adentro"); return; }
      const a = c.vida; c.vida -= DT; if (Math.floor(a / 1.15) !== Math.floor(c.vida / 1.15)) { if (est.r() < 0.35) q.boca = -(q.boca || 1); est.ev.push(["pasa", "embiste", k, q.boca || 1]); }
      if (c.frio >= 1) { o.presas++; q.cam = -1; pasaA(est, k, 2); est.ev.push(["pasa", "hiela", k, o.presas]); q.fuera = true; q.est = "lejos"; q.t = 0; q.recelo = 0; q.cerca = 99; o.cam[k].quien = MA; if (o.presas > 1) o.gana = est.t; D.calma = R.segunda; return; }
      if (c.vida <= 0) { pasaA(est, k, 3); est.ev.push(["pasa", "revienta", k]); q.cam = -1; q.recelo = Math.min(2, (q.recelo || 0) + 1); let j = null, d = 1e9; for (const p of vivos) { const v = h2(p.x - q.x, p.z - q.z); if (v < d) { d = v; j = p; } } if (j) { pon(q, "persigue"); q.quien = est.jug.indexOf(j); q.pierde = 0; q.ener = 3; H.animo(j); est.ev.push(["ve", q.quien, q.x, q.z]); } }
      return;
    }
    if (!vivos.length) { q.v = 0; q.cerca = 99; return; }
    let j = vivos[0], dc = 1e9; for (const p of vivos) { const d = H.camino(est, p); if (d < dc) { dc = d; j = p; } } q.cerca = dc; for (const p of vivos) p.vistoT += DT;

    /* --- la carne --- */
    if (q.est !== "lejos" && q.est !== "come" && est.paso % 5 === 0) { const l = est.latas.find(l => !l.comida && (l.fin || l.t > 1.2) && h2(l.x - q.x, l.z - q.z) < (q.est === "persigue" ? (q.t > 0.4 ? 7 : 0) : 15)); if (l) { q.ben = l; pon(q, "come"); q.duda = 0.5; q.mastica = 0; est.ev.push(["embobado", l.x, l.z]); } }

    const caza = p => { pon(q, "persigue"); q.quien = est.jug.indexOf(p); q.pierde = 0; q.ener = 3.1 + MA * 0.7; H.animo(p); D.persecuciones++; q.sosp = null; est.ev.push(["ve", q.quien, q.x, q.z]); };
    // Muy cerca ya no necesita rastro: el olor le llega en el aire. Los pasos corriendo, también los siente.
    if (q.est !== "persigue" && q.est !== "come" && q.est !== "lejos" && !(q.saciada > est.t)) { const p = vivos.find(p => { const d = h2(p.x - q.x, p.z - q.z); return d < (R.huele + MA * 0.8 + (p.modo === 3 ? 4 : p.modo === 1 ? -1 : 0) - (p.suave ? 2.6 : 0) - (q.est === "rastrea" ? 0.8 : 0)) * (tranq ? 0.75 : 1) && seVe(est, q.x, q.z, p.x, p.z); }); if (p) caza(p); }
    const huella = (desde, k) => { let a = null; for (const u of o.ras) if (u.t > desde && est.t - u.t < vida && (k === undefined || u.k === k)) { a = u; break; } return a; };
    const sigue = (u, ya) => { if (!ya) { pon(q, "rastrea"); est.ev.push(["pasa", "husmea", q.x, q.z]); } q.hilo = u.k; q.rt = u.t - 0.001; q.meta = -1; q.umbral = -1; };

    switch (q.est) {
      case "lejos": {
        D.calma -= DT; q.v = 0; if (D.calma > 0) break; if (o.presas && !o.madre) { o.madre = 1; q.madre = 1; q.recelo = 0; est.ev.push(["pasa", "madre"]); D.calma = 5; break; }
        const u = huella(est.t - 34), c = u ? M.cerca(est.libreInq, Math.floor(u.x / CEL), Math.floor(u.z / CEL), 5) : H.aDistancia(est, j, 18, 30); let bien = c >= 0; if (bien && u) bien = vivos.every(p => h2(p.x - u.x, p.z - u.z) > 11 && !seVe(est, p.x, p.z, u.x, u.z)) && enCam(est, u.x, u.z, 0.5) < 0;
        const a = bien ? c : H.aDistancia(est, j, 18, 32); if (a < 0) { D.calma = 1; break; } H.manda(est, a); q.fuera = false; q.v = 0; if (bien && u) sigue(u); else { pon(q, "ronda"); q.meta = -1; q.vueltas = 0; } break;
      }
      case "ronda": { // busca por dónde pasó alguien
        const u = est.paso % 10 === 0 ? o.ras.find(u => est.t - u.t < vida && h2(u.x - q.x, u.z - q.z) < 2.6) : null; if (u) { sigue(u); break; }
        if (q.meta < 0 || camina(est, q.meta, 2.2 + MA * 0.3)) { q.vueltas = (q.vueltas || 0) + 1; const a = huella(est.t - vida * 0.7); q.meta = a && est.r() < 0.75 ? M.cerca(est.libreInq, Math.floor(a.x / CEL), Math.floor(a.z / CEL), 5) : H.cercaDe(est, j, 4, 16); }
        if (q.vueltas > 9) H.retira(est, 12); break;
      }
      case "rastrea": { // pisa donde pisaste, en el mismo orden
        let u = huella(q.rt, q.hilo); while (u && h2(u.x - q.x, u.z - q.z) < 0.55) { q.rt = u.t; u = huella(q.rt, q.hilo); }
        if (!u || h2(u.x - q.x, u.z - q.z) > 7) { pon(q, "husmea"); q.vueltas = 0; q.meta = -1; est.ev.push(["pasa", "pierde", q.x, q.z]); break; } // se cortó: piso mojado, o se secó
        const k = enCam(est, u.x, u.z), ya = enCam(est, q.x, q.z) === k; // en la boca de una cámara lo piensa
        if (k >= 0 && !ya && q.umbral !== k) { q.umbral = k; q.duda = (0.9 + (q.recelo || 0) * 1.6 + MA * 0.8); est.ev.push(["pasa", "duda", q.x, q.z, k]); }
        if (q.duda > 0) { q.duda -= DT; q.v *= 0.8; break; }
        camina(est, M.cerca(est.libreInq, Math.floor(u.x / CEL), Math.floor(u.z / CEL), 4), (2.55 + MA * 0.32 + Math.min(0.5, (est.t - u.t) * 0.02)) * (ya ? 0.82 : 1) * (tranq ? 0.88 : 1)); break;
      }
      case "husmea": { // da vueltas donde se cortó
        const u = est.paso % 8 === 0 ? o.ras.find(u => u.t > q.rt + 0.4 && est.t - u.t < vida && h2(u.x - q.x, u.z - q.z) < 2.8) : null; if (u) { sigue(u, 1); pon(q, "rastrea"); break; }
        if (q.espera > 0) { q.espera -= DT; q.v *= 0.8; q.giro += Math.sin(q.t * 3) * DT * 1.6; } else if (q.meta < 0 || camina(est, q.meta, 1.9)) { q.vueltas++; q.espera = 0.5; q.meta = H.vecina(est, q.x, q.z, 1.5, 4.5); }
        if (q.vueltas > 4 + MA) { est.ev.push(["perdio", q.x, q.z]); H.retira(est, 10 - MA * 3 + est.r() * 6); } break;
      }
      case "come": {
        const l = q.ben; if (!l || l.comida) { q.ben = null; pon(q, "ronda"); q.meta = -1; q.vueltas = 2; break; } if (q.duda > 0) { q.duda -= DT; q.v *= 0.8; break; }
        if (h2(l.x - q.x, l.z - q.z) > 0.9 && !q.mastica) { if (camina(est, M.cerca(est.libreInq, Math.floor(l.x / CEL), Math.floor(l.z / CEL), 10), 3 + MA * 0.3) && h2(l.x - q.x, l.z - q.z) > 1.6 || q.t > 14) { l.comida = est.t; } break; }
        if (!q.mastica) est.ev.push(["pasa", "muerde", q.x, q.z]); q.v *= 0.7; q.mastica = (q.mastica || 0) + DT; for (const p of vivos) if (h2(p.x - q.x, p.z - q.z) < 1.5) { l.comida = est.t; est.ev.push(["pasa", "come", l.x, l.z]); q.mastica = 0; caza(p); return; }
        if (q.mastica > R.come - MA * 1.5) { l.comida = est.t; est.ev.push(["pasa", "come", l.x, l.z]); q.mastica = 0; q.ben = null; q.saciada = est.t + 2; const u = o.ras.filter(u => est.t - u.t < vida && h2(u.x - q.x, u.z - q.z) < 5).pop(); if (u) sigue(u); else { pon(q, "ronda"); q.meta = -1; q.vueltas = 3; } } break;
      }
      case "persigue": {
        const p = est.jug[q.quien]; if (!p || !p.vivo || p.fuera || p.caido || p.preso) { H.retira(est, 16); break; } const d = h2(p.x - q.x, p.z - q.z), s = seVe(est, q.x, q.z, p.x, p.z); if (s && d < 12) q.pierde = 0; else q.pierde += DT; p.vistoT = 0;
        if (q.t < 0.8) { q.v = 0; q.giro += lim(Math.atan2(Math.sin(Math.atan2(q.x - p.x, q.z - p.z) - q.giro), Math.cos(Math.atan2(q.x - p.x, q.z - p.z) - q.giro)), -DT * 7, DT * 7); break; }
        if (d < H.K.alcance + MA * 0.12 && s) { H.atrapa(est, p, p.modo === 0 ? "quieto" : "bestia"); return; }
        q.ener -= DT; camina(est, p.distC, (q.ener > 0 ? 5.25 : 2.7) * (tranq ? 0.88 : 1)); // un arranque corto, y se cansa
        if (q.ener < -1.4 || q.pierde > 1.8) { const u = o.ras.filter(u => u.k === q.quien && est.t - u.t < 9).sort((a, b) => h2(a.x - q.x, a.z - q.z) - h2(b.x - q.x, b.z - q.z))[0]; q.saciada = est.t + 1.5; if (u && h2(u.x - q.x, u.z - q.z) < 7) { sigue(u); q.duda = 1.2; } else { pon(q, "husmea"); q.rt = est.t - 9; q.vueltas = 0; q.meta = -1; } }
        break;
      }
      default: pon(q, "ronda"); q.meta = -1; q.vueltas = 0;
    }
    H.pisa(est, ox, oz);
  }

  /* ================= QUIEN CAZA SOLO: las pruebas, y Tomás =================
     `habil` 0..1: cuán bien elige el momento de bajar la palanca. */
  function robot(est, k, habil, lider) {
    const j = est.jug[k], m = est.mapa, r = M.azar(est.semilla + 77 + k); let plan = null, giro = j.giro, habla = null, ultima = -99, reac = 0, soltar = 0, campo = null, campoC = -1, campoL = null;
    const di = (f, cada) => { if (lider >= 0 && est.t - ultima > cada) { habla = f; ultima = est.t; } };
    const va = (e, x, z) => { // un paso hacia allá; devuelve cuánto falta
      const L = est.libreInq, c = M.cerca(L, Math.floor(x / CEL), Math.floor(z / CEL), 6); if (c !== campoC || campoL !== L) { campo = M.distancias(L, c); campoC = c; campoL = L; } const a = M.cerca(L, Math.floor(j.x / CEL), Math.floor(j.z / CEL), 5); if (a < 0 || campo[a] < 0) return 99; let b = a;
      for (let n = 0; n < 5; n++) { let w = b; for (let q = -1; q <= 1; q++) for (let i = -1; i <= 1; i++) { const o = b + q * N + i; if (campo[o] >= 0 && campo[o] < campo[w] && (!i || !q || (campo[b + i] >= 0 && campo[b + q * N] >= 0))) w = o; } b = w; } if (b !== a) giro = Math.atan2(j.x - (b % N + 0.5) * CEL, j.z - ((b / N | 0) + 0.5) * CEL); e.giro = giro; e.az = -1; return campo[a] * CEL; };
    const lejosDe = q => { let mejor = null, mv = -1; for (const s of m.salas) { if (s.c < 0 || s.camara !== undefined) continue; const v = Math.min(30, H2(s.cx - q.x, s.cz - q.z)) - H2(s.cx - j.x, s.cz - j.z) * 0.4 + r() * 5; if (v > mv) { mv = v; mejor = s; } } return { x: (mejor.c % N + 0.5) * CEL, z: ((mejor.c / N | 0) + 0.5) * CEL }; };
    const f = function () {
      const q = est.inq, o = est.sup, e = { ax: 0, az: 0, giro, alza: 0, corre: false, suave: 0 }; if (!j.vivo || j.fuera || j.caido) { plan = null; return e; } const d = q.fuera ? 99 : H2(q.x - j.x, q.z - j.z), jefe = lider >= 0 && est.jug[lider].vivo && !est.jug[lider].fuera ? est.jug[lider] : null;
      e.suave = jefe ? 1 : 0; const presa = q.est === "encerrada" ? q.cam : -1;
      if (presa >= 0) { const p = m.camaras[presa].mandos.slice().sort((a, b) => H2(a.fx - j.x, a.fz - j.z) - H2(b.fx - j.x, b.fz - j.z))[0]; if (H2(p.fx - j.x, p.fz - j.z) > 0.5 && !j.haz) { va(e, p.fx, p.fz); e.corre = !j.ahogo; } else { e.giro = Math.atan2(j.x - p.x, j.z - p.z); e.usa = true; if (j.usaA && !j.haz && ++soltar % 20 === 0) e.usa = false; } plan = null; return e; }
      if (q.est === "persigue" && q.quien === k) { if (!plan || plan.q !== "huye") plan = { q: "huye", ...lejosDe(q), t: est.t }; if (va(e, plan.x, plan.z) < 1) plan = null; e.corre = !j.ahogo; if (j.latas > 0 && d < 7 && habil > 0.4) { e.lanza = est.paso % 2 === 0; e.giro = Math.atan2(j.x - q.x, j.z - q.z); } return e; }
      if (jefe) { // Tomás pisa donde pisas: no deja rastro propio
        if (est.ev.some(v => v[0] === "ve")) di("corre0", 8); else if (est.ev.some(v => v[0] === "pasa" && v[1] === "hiela" && est.sup.presas < 2)) di("sefue0", 40); else if (est.ev.some(v => v[0] === "pasa" && v[1] === "madre")) di("oye0", 8); if (d < 5.5 && q.est !== "encerrada" && q.est !== "atrapa") { if (!plan || plan.q !== "aparta" || est.t - plan.t > 6) plan = { q: "aparta", ...lejosDe(q), t: est.t }; va(e, plan.x, plan.z); e.corre = d < 4 && !j.ahogo; return e; } plan = null; const dj = H2(jefe.x - j.x, jefe.z - j.z); if (dj > (enCam(est, j.x, j.z, 0.6) >= 0 ? 0.9 : 2.6)) { va(e, jefe.x, jefe.z); e.corre = dj > 6 && !j.ahogo; } else e.giro = giro; if (habla) { e.di = habla; habla = null; } return e;
      }
      if (plan && plan.q === "huye") plan = null;
      if (!plan) { const l = m.camaras.map((c, i) => i).filter(i => o.cam[i].st === 0); if (!l.length) return e; const i = l.sort((a, b) => H2(m.camaras[a].x - j.x, m.camaras[a].z - j.z) - H2(m.camaras[b].x - j.x, m.camaras[b].z - j.z))[Math.min(l.length - 1, r.ent(0, 1))], c = m.camaras[i], abajo = j.z > c.z; plan = { q: "pasea", i, n: 0, de: abajo ? 1 : 0, pts: [[Math.max(2, Math.min(46, c.x + (r() - 0.5) * 12)), abajo ? c.zb + 3 : c.za - 6 - r() * 8]] }; }
      const c = m.camaras[plan.i]; if (o.cam[plan.i].st && plan.q !== "espera") { plan = null; return e; }
      if (plan.q === "pasea") { // dejar rastro hasta que lo siga, y entonces cruzar
        const p = plan.pts[0]; if (va(e, p[0], p[1]) < 1.2) { const s = plan.de; plan.pts = [[Math.max(2, Math.min(46, c.x + (r() - 0.5) * 16)), s ? c.zb + 2 + r() * 5 : c.za - 3 - r() * 12]]; plan.n++; } if (q.est === "rastrea" && q.hilo === k && d < 17 || plan.n > 14) plan = { ...plan, q: "cruza" }; return e; }
      const zs = plan.de ? c.za : c.zb, man = c.mandos[plan.de ? 0 : 1];
      if (plan.q === "cruza") { if (va(e, c.x, zs + (plan.de ? -0.9 : 0.9)) < 0.7) { plan = { ...plan, q: "espera", t: est.t }; reac = 0; } return e; }
      if (plan.q === "espera") { // al lado de la palanca, mirando la luz
        if (H2(man.fx - j.x, man.fz - j.z) > 0.45) { va(e, man.fx, man.fz); return e; } e.giro = Math.atan2(j.x - man.x, j.z - man.z); const ad = !q.fuera && dentro(c, q.x, q.z); if (ad) reac += H2(0, 1) / 60; if (ad && reac > 0.25 + (1 - habil) * 1.1 * (plan.a || (plan.a = 0.3 + r() * 0.7)) || (!ad && habil < 0.5 && d < 7 && r() < 0.012 * (1 - habil))) e.usa = !j.usaA; if (est.t - plan.t > 32 || o.cam[plan.i].st) plan = null; return e; }
      return e;
    };
    f.plan = () => plan; return f;
  }
  return { genera, empieza, siempre, paso, objetivo, velocidad, toca, sostiene, hecho, aplica, estado, lee, despierta, robot, seVe, dentro, moja, R };
});
