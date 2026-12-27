/* TRASTIENDA · la partida. Puro: sin pantalla, sin reloj, corre en Node.
   60 pasos por segundo. Un solo equipo la lleva (en una sala, el anfitrión) y
   los demás dibujan lo que él cuenta: por eso todo lo que pasa sale por
   `est.ev`, y los jugadores son una lista aunque se juegue solo.

   entrada = {ax, az (−1..1; az −1 = adelante), giro, alza (radianes), corre,
              agacha, usa (mantenido), linterna, cinta, lanza, aguanta} */
(function (raiz, fabrica) {
  if (typeof module === "object" && module.exports) module.exports = fabrica(require("./mapa.js"), require("./farolero.js"), require("./banista.js"), require("./botones.js"), require("./animador.js"), require("./fila.js"), require("./fuego.js"), require("./hotel.js"), require("./piscinas.js"), require("./hospital.js"), require("./super.js"), require("./nieve.js"));
  else raiz.TrastiendaMotor = fabrica(raiz.TrastiendaMapa, raiz.TrastiendaFarolero, raiz.TrastiendaBanista, raiz.TrastiendaBotones, raiz.TrastiendaAnimador, raiz.TrastiendaFila, raiz.TrastiendaFuego, raiz.TrastiendaHotel, raiz.TrastiendaPiscinas, raiz.TrastiendaHospital, raiz.TrastiendaSuper, raiz.TrastiendaNieve);
})(typeof self !== "undefined" ? self : this, function (M, Farolero, Banista, Botones, Animador, Fila, Fuego, Hotel, Piscinas, Hospital, Super, Nieve) {
  "use strict";
  const { CEL, N, GIROS } = M;
  /* Los niveles que no se ganan activando tableros llevan sus reglas en su archivo y se
     enchufan aquí. Todo es opcional: empieza, paso (el monstruo), siempre (cada paso, dirija
     quien dirija), objetivo, topes (lo que cierra el paso), velocidad, toca, sostiene (cuántos
     segundos se mantiene), hecho, aplica, estado y lee (lo que viaja por la red), despierta. */
  const PROPIO = { 6: Hospital, 7: Nieve, 8: Super }, propio = est => PROPIO[est.nivel];
  const DT = 1 / 60, VERSION = 4;
  const K = {
    radio: 0.26, cuclillas: 1.15, anda: 2.15, corre: 4.8, parte: 3.1, agota: 3.75, aire: 8, repone: 10, espera: 0.9, ahogo: 3.2,
    oyeCuclillas: 1.6, oyeAnda: 6.2, oyeCorre: 17,
    bateria: 330, pila: 0.55, cintas: 14, vidas: 3, bajar: 2.4, abrir: 2.6, aliento: 25, toma: 2.5, // aguantas 25 s y lo recuperas en 2,5
    alcance: 0.95, rescata: 1.7, preso: 150, registra: 1.5, fusible: 0.95, nivel: 1.1, latas: 3, tira: 9.5, oyeLata: 16,
    mete: 1.3, meteCorre: 0.85, saca: 0.95,
    ronda: 1.15, investiga: 2.3, persigue: 4.2, extra: 0.16,
    bengala: 22, // segundos que arde
    olaCuclillas: 3.4, olaAnda: 12, olaCorre: 22,
    hora: 38, avisaHora: 2, negro: [0, 1.2, 2, 2.8], // nivel 4: cada cuánto dan la hora los relojes, cuánto antes suena, y lo que dura el corte con 0, 1, 2 y 3 andando
    ciegas: 0.62, // nivel 5: a qué paso se anda con los ojos cerrados
  };
  const suave = u => { u = u < 0 ? 0 : u > 1 ? 1 : u; return u * u * (3 - 2 * u); };
  const h2 = (a, b) => Math.sqrt(a * a + b * b);
  const lim = (v, a, b) => v < a ? a : v > b ? b : v;
  const celda = (x, z) => Math.floor(z / CEL) * N + Math.floor(x / CEL);

  function crea(semilla, op) {
    const mapa = op && op.mapa || M.genera(semilla, op && op.nivel);
    const est = {
      semilla, mapa, nivel: mapa.nivel || 1, agua: -9, op: { tranquilo: false, ...op, mapa: undefined }, t: 0, paso: 0, ev: [], fin: null,
      tab: [0, 0, 0], baja: [0, 0, 0], puertas: mapa.puertas.map(p => ({ ab: p.abierta, v: p.abierta ? 1 : 0 })),
      sueltos: mapa.sueltos.map(() => 1), marcas: [], jug: [], abre: 0,
      caj: mapa.cajones.map(() => 1), fus: mapa.faltan.map(v => v ? 0 : 1), llevan: 0, latas: [], usos: mapa.casilleros.map(() => 0), // `llevan`: los fusibles son del grupo
      r: M.azar((semilla ^ 0x51ab3) >>> 0),
      suc: eligeSucesos(semilla, op && op.evita, mapa), sucN: 0, sucT: 0, fono: 0, apagon: 0, sillas: 0, // lo distinto de esta partida
      sala: !!mapa.sala, hastas: [], anfitrion: op && op.anfitrion || 0, elige: 0, // la antesala: hasta qué nivel tiene abierto cada uno, quién abre la sala y la puerta que se abrió
    };
    if (est.nivel === 3) Piscinas.empieza(est); // el agua, las rejas y la piscina honda
    est.libreInq = est.pisaInq = M.camina(mapa.s, mapa.muebles, 2); // `pisaInq`: por dónde puede ir él (el Bañista, solo por el agua)
    // `yo`: a quién maneja esta pantalla. `rol`: "dirige" mueve al Inquilino y decide a quién atrapa; "sigue" lo recibe (red.js).
    const n = lim(op && op.n || 1, 1, 4); est.yo = op && op.yo || 0; est.rol = op && op.rol || "dirige"; est.varios = n > 1;
    for (let k = 0; k < n; k++) { est.jug.push(jugador(lugar(est, mapa.inicio, k))); est.hastas.push(k === est.yo && op && op.hasta || 1); }
    est.inq = {
      x: 1, z: 1, giro: 0, v: 0, est: "lejos", t: 0, meta: -1, campo: new Float32Array(N * N), campoT: 0, campoC: -2,
      ve: 0, sigue: 0, sosp: null, ira: 0, pie: 0, quieto: 0, fuera: true, ultimo: null, px: 0, pz: 0, asomo: 0, hx: 0, hz: 0,
    };
    est.dir = { tension: 0, calma: 60, acechos: 0, asomos: 0, proximoAsomo: 95, persecuciones: 0 }; Fuego.crea(est); // túneles: la llama que hay que traer (est.fue)
    manda(est, lejano(est, 26)); if (est.nivel === 3) Banista.empieza(est, H); if (est.nivel === 4) Hotel.empieza(est);
    if (est.nivel === 5) { est.fus = [1, 1, 1]; Fila.empieza(est, H); } if (propio(est)) propio(est).empieza(est, H);
    return est;
  }

  /* ---------- lo distinto de cada partida: dos sucesos de cuatro ----------
     No cambian las reglas: llegan en los ratos de calma. `evita`: los de la partida anterior. */
  const SUCESOS = ["apagon", "puertas", "telefono", "sillas"], SUC2 = ["calderas", "puertas", "telefono"], SUC3 = ["apagon", "puertas", "oleaje"], SUC4 = ["apagon", "puertas", "telefono"], SUC5 = ["apagon", "puertas"], SUC = [null, null, SUC2, SUC3, SUC4, SUC5, [], [], []];
  function eligeSucesos(semilla, evita, mapa) {
    const r = M.azar((semilla ^ 0x77e1) >>> 0), pares = [];
    if (mapa.nivel > 1) { const l = SUC[mapa.nivel].filter(s => s !== "telefono" || mapa.fono); r.baraja(l); let p = l.slice(0, 2); if (p.join("+") === evita) p = [p[1], p[0]]; return Object.assign(p, { pausa: r() * 40, cual: r.ent(0, 2) }); }
    for (let a = 0; a < 4; a++) for (let b = a + 1; b < 4; b++) { const p = [SUCESOS[a], SUCESOS[b]]; if (p.join("+") !== evita && (mapa.fono || b !== 2 && a !== 2)) pares.push(p); }
    return Object.assign(r.uno(pares).slice(), { pausa: r() * 40, cual: r.ent(0, 2) });
  }
  function sucesos(est) {
    const q = est.inq, T = est.tab[0] + est.tab[1] + est.tab[2], n = est.sucN;
    if (n >= est.suc.length || est.t < 70 + est.suc.pausa || est.t - est.sucT < 50 || !(n ? T > 1 || est.t > 230 : T || est.t > 120)) return;
    if (q.est === "persigue" || q.est === "atrapa" || est.dir.corte > 0 || est.fila && est.fila.modo !== "espera" || !(q.fuera || q.cerca > 13) || est.jug.some(j => j.haz > 0 || j.caido > 0)) return;
    est.sucN++; est.sucT = est.t; let s = est.suc[n]; if (s === "apagon" && T === 3 && cortaLuz(est)) s = est.nivel === 1 ? "sillas" : "puertas"; // sin luz no hay qué apagar
    est.ev.push(["suceso", s]); suceso(est, s);
    if (s === "puertas") est.mapa.puertas.forEach((p, i) => { if (est.puertas[i].ab && !est.jug.some(j => h2(j.x - p.x, j.z - p.z) < 1.3) && h2(q.x - p.x, q.z - p.z) > 1.3) mueve(est, i, false, 11, -1); });
  }
  function suceso(est, s) { if (s === "apagon") est.apagon = 6.5; else if (s === "telefono") est.fono = 32; else if (s === "sillas") est.sillas = 1; else if (s === "calderas") est.calla = 15; else if (s === "oleaje") est.oleaje = 9; else if (s === "silencio") est.mudo = 16; }
  function pasaSucesos(est) { // lo que dura
    if (est.apagon > 0) est.apagon = Math.max(0, est.apagon - DT);
    if (est.calla > 0) est.calla = Math.max(0, est.calla - DT); if (est.oleaje > 0) est.oleaje = Math.max(0, est.oleaje - DT); if (est.mudo > 0) est.mudo = Math.max(0, est.mudo - DT); if (est.nivel === 4) daLaHora(est);
    if (est.fono > 0) { if (Math.floor(est.fono / 4) !== Math.floor((est.fono - DT) / 4) || est.fono === 32) { est.ev.push(["timbre"]); if (est.rol !== "sigue") estallo(est, est.mapa.fono.fx, est.mapa.fono.fz, 14, "timbre"); } est.fono = Math.max(0, est.fono - DT); }
  }

  /* Hotel: los relojes que andan dan la hora todos juntos, con un aviso, y la luz se
     va un momento. Sale del tiempo de la partida: en grupo, a todos les toca igual. */
  function daLaHora(est) {
    const f = est.hotel; if (f.furia > 0) f.furia = Math.max(0, f.furia - DT); // le mostraron a otro: se va la luz
    const T = f.libre ? 0 : est.tab[0] + est.tab[1] + est.tab[2], u = (est.t + (est.desfase || 0)) % K.hora, antes = est.horaU === undefined ? u : est.horaU; est.horaU = u;
    if (!T) { est.negro = f.furia > 0 ? 1 : 0; return; }
    const da = K.hora - 6; if (antes < da - K.avisaHora && u >= da - K.avisaHora) est.ev.push(["campanadas", T]);
    est.negro = f.furia > 0 || u >= da && u < da + K.negro[T] ? 1 : 0;
  }
  const cortaLuz = est => est.nivel === 1 || est.nivel === 5; // donde cada tablero apaga su parte del lugar

  function lugar(est, i, k) { // en ronda alrededor de donde se despierta
    if (!k) return i;
    const a = i.giro + [0, 2.1, -2.1, 3.14][k], c = M.cerca(est.libreInq, Math.floor((i.x - Math.sin(a) * 0.9) / CEL), Math.floor((i.z - Math.cos(a) * 0.9) / CEL), 9);
    const p = c < 0 ? i : { x: (c % N + 0.5) * CEL, z: ((c / N | 0) + 0.5) * CEL, giro: i.giro };
    return est.rejas && !M.ve(est.mapa.s, i.x, i.z, p.x, p.z) ? i : p; // en las piscinas, nunca del otro lado de un muro: podría quedar detrás de una reja
  }
  /* ---------- la antesala: ahí solo se camina y se elige una puerta ----------
     Abre el anfitrión, y valen los niveles que él pasó. Si se fue, abre el siguiente que quede, con los suyos. */
  function quienAbre(est) { const va = k => est.jug[k] && !est.jug[k].ido && !est.jug[k].mudo; if (va(est.anfitrion)) return est.anfitrion; const k = est.jug.findIndex((_, i) => va(i)); return k < 0 ? est.yo : k; }
  const hastaDe = est => lim(est.hastas[quienAbre(est)] || 1, 1, est.mapa.niveles.length);
  const puedeAbrir = (est, k, i) => est.sala && !est.elige && quienAbre(est) === k && est.mapa.niveles[i].n <= hastaDe(est);

  /* ---------- lo propio de los túneles y de las piscinas ---------- */
  // Cuánto vapor sale ahora de la fuga i: 0..1. Sopla ocho segundos y descansa cuatro; cerrada su llave, no sale más.
  function nube(est, i) { const v = est.mapa.vapor[i]; if (est.tab[v.sec] || est.calla > 0) return 0; const u = (est.t + (est.desfase || 0) + v.fase + 1200) % 12; return suave(u / 1.2) * (1 - suave((u - 8) / 1.4)); }
  function tapa(est, x0, z0, x1, z1) { // ¿hay una nube entre los dos?
    const V = est.mapa.vapor; if (!V || !V.length) return false; const dx = x1 - x0, dz = z1 - z0, l = dx * dx + dz * dz || 1;
    for (let i = 0; i < V.length; i++) { const v = V[i], u = lim(((v.x - x0) * dx + (v.z - z0) * dz) / l, 0, 1), a = x0 + dx * u - v.x, b = z0 + dz * u - v.z; if (a * a + b * b < 1.7 && nube(est, i) > 0.45) return true; }
    return false;
  }
  const hondoEn = (est, x, z) => est.mapa.hondo ? Piscinas.fondo(est, x, z) : 0;
  const alturaAgua = (est, x, z) => est.nivel === 3 ? Piscinas.altura(est, x, z) : -9; // hasta dónde llega ahí
  const cuantaAgua = (est, x, z) => est.nivel === 3 ? Math.max(0, Piscinas.altura(est, x, z) + hondoEn(est, x, z)) : 0; // metros de agua en ese punto
  // Bajar a la piscina es rápido y salir cuesta: el cuerpo trepa el borde.
  // Donde no se toca fondo se nada: los pies quedan a `P.nada` de la superficie y la cabeza afuera.
  function pisoDe(est, j) { const y = alturaAgua(est, j.x, j.z), h = Math.min(hondoEn(est, j.x, j.z), Math.max(0, Piscinas.P.nada - y)), a = j.hund || 0; j.nada = h < hondoEn(est, j.x, j.z) - 0.05 ? 1 : 0; j.hund = a + lim(h - a, -DT * 1.25, DT * 2.6); j.trepa = a - h > 0.12 ? 1 : 0; j.hasta = Math.max(0, y + j.hund); }

  const jugador = i => ({
    x: i.x, z: i.z, giro: i.giro, alza: 0, vx: 0, vz: 0, modo: 0, aire: 1, ahogo: 0, alto: 1.62, linterna: 0, bateria: 1,
    dentro: -1, aliento: 1, aguanta: 0, vidas: K.vidas, vivo: true, caido: 0, usaA: 0, linA: 0, cinA: 0, haz: 0, hazQ: null, notas: [], cintas: K.cintas,
    pie: 0, lado: 1, dist: null, distC: -1, fuera: false, mira: null, ruido: 0, vistoT: 9, preso: 0, presoT: 0, tocaT: 0, ajeno: false,
    imp: 0, quietoT: 9, tras: 0, trasD: 1, trasQ: 0, trasI: -1, trx: 0, trz: 0, trg: 0, latas: 0, lanA: 0, lanz: 0, deCas: -1,
  });

  /* ---------- la luz que hay en un punto, a ojo (para saber si te ven) ---------- */
  function claridad(est, x, z) {
    let l = 0; if (est.apagon > 0 || est.negro > 0) return 0;
    for (const t of est.mapa.tubos) {
      if (!t.vive || cortaLuz(est) && (t.sec < 3 ? est.tab[t.sec] : est.tab[0] + est.tab[1] + est.tab[2] === 3)) continue;
      const d = (t.x - x) * (t.x - x) + (t.z - z) * (t.z - z);
      if (d < 30 && M.ve(est.mapa.s, x, z, t.x, t.z)) l += 3.2 / (2.4 + d);
    }
    return Math.min(1, l);
  }

  /* ---------- choques ---------- */
  /* Se resuelve primero el choque más hondo y se vuelve a mirar: de a uno y en orden, las esquinas de las
     celdas vecinas empujaban de lado, y en una rendija entre un mueble y el muro el cuerpo quedaba clavado. */
  function empuja(est, q, r, ox, oz) {
    const cajas = estorbos(est, q, r);
    let queda = suelto(cajas, q, r);
    // No cabe: se prueba resbalar por un eje, y si tampoco, se queda donde estaba. Nadie entra a una rendija de la que no sale.
    if (queda > 0.02 && ox !== undefined) {
      const antes = hondura(cajas, ox, oz, r); if (queda <= antes) return;
      const nx = q.x, nz = q.z;
      for (const [x, z] of [[nx, oz], [ox, nz]]) { const p = { x, z }; queda = suelto(cajas, p, r); if (queda <= 0.02) { q.x = p.x; q.z = p.z; return; } }
      q.x = ox; q.z = oz;
    }
  }
  function estorbos(est, q, r) { // lo que hay a mano, en cajas
    const s = est.mapa.s, o = [], R = r + 0.25, i0 = Math.floor((q.x - R) / CEL), i1 = Math.floor((q.x + R) / CEL), j0 = Math.floor((q.z - R) / CEL), j1 = Math.floor((q.z + R) / CEL);
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) if (!(i >= 0 && j >= 0 && i < N && j < N && s[j * N + i] !== 1) || est.poz && Piscinas.tapado(est, j * N + i)) o.push([i * CEL, j * CEL, (i + 1) * CEL, (j + 1) * CEL]);
    for (const m of est.mapa.muebles) if (Math.abs(m.x - q.x) < m.hx + R && Math.abs(m.z - q.z) < m.hz + R) o.push([m.x - m.hx, m.z - m.hz, m.x + m.hx, m.z + m.hz]);
    est.mapa.puertas.forEach((p, k) => { if (!(est.puertas[k].v > 0.35 || Math.abs(p.x - q.x) > 1.4 || Math.abs(p.z - q.z) > 1.4)) o.push(p.eje === 0 ? [p.x - 0.05, p.z - 0.5, p.x + 0.05, p.z + 0.5] : [p.x - 0.5, p.z - 0.05, p.x + 0.5, p.z + 0.05]); });
    if (est.rejas) est.mapa.rejas.forEach((p, k) => { if (!est.rejas[k].ab && Math.abs(p.x - q.x) < 1.4 && Math.abs(p.z - q.z) < 1.4) o.push(Piscinas.cajaReja(p)); });
    if (est.topes) for (const t of est.topes) if (t[0] < q.x + R && t[2] > q.x - R && t[1] < q.z + R && t[3] > q.z - R) o.push(t);
    return o;
  }
  const dentroDe = (c, x, z, r) => { const cx = x - lim(x, c[0], c[2]), cz = z - lim(z, c[1], c[3]), d = cx * cx + cz * cz; return d >= r * r ? 0 : d > 1e-9 ? r - Math.sqrt(d) : r + Math.min(x - c[0], c[2] - x, z - c[1], c[3] - z); };
  function hondura(cajas, x, z, r) { let m = 0; for (const c of cajas) m = Math.max(m, dentroDe(c, x, z, r)); return m; }
  function suelto(cajas, q, r) { // devuelve cuánto queda metido al terminar
    for (let v = 0; v < 6; v++) {
      let peor = null, m = 1e-6; for (const c of cajas) { const h = dentroDe(c, q.x, q.z, r); if (h > m) { m = h; peor = c; } }
      if (!peor) return 0; fuera(q, r, ...peor);
    }
    return hondura(cajas, q.x, q.z, r);
  }
  function fuera(q, r, x0, z0, x1, z1) {
    const cx = lim(q.x, x0, x1), cz = lim(q.z, z0, z1), dx = q.x - cx, dz = q.z - cz, d = dx * dx + dz * dz;
    if (d >= r * r) return;
    if (d > 1e-9) { const l = Math.sqrt(d), f = (r - l) / l; q.x += dx * f; q.z += dz * f; return; }
    const a = q.x - x0, b = x1 - q.x, c = q.z - z0, e = z1 - q.z, m = Math.min(a, b, c, e);
    if (m === a) q.x = x0 - r; else if (m === b) q.x = x1 + r; else if (m === c) q.z = z0 - r; else q.z = z1 + r;
  }

  /* ---------- lo que tienes a mano ---------- */
  function objetivo(est, j) {
    const m = est.mapa;
    if (j.tras > 0) return null;
    if (j.preso) return { q: "toca", i: j.dentro };
    if (j.dentro >= 0) return { q: "sale", i: j.dentro };
    const mx = -Math.sin(j.giro), mz = -Math.cos(j.giro);
    let mejor = null, mv = 0;
    // Nada se usa a través de un muro ni de una puerta cerrada: hay que ver el frente de la cosa. Se prueban sus dos lados, para que una esquina no estorbe.
    const alFrente = (o, x, z) => {
      if (o.eje !== undefined) return seVen(est, j.x, j.z, o.eje === 0 ? x + (j.x < x ? -0.12 : 0.12) : x, o.eje === 0 ? z : z + (j.z < z ? -0.12 : 0.12));
      if (o.g === undefined || o.t) return seVen(est, j.x, j.z, x, z);
      const G = GIROS[o.g]; for (const l of [0, 0.22, -0.22]) if (seVen(est, j.x, j.z, x + G[0] * 0.42 + G[1] * l, z + G[1] * 0.42 - G[0] * l)) return true;
      return false;
    };
    const prueba = (q, i, x, z, alc, y, o) => {
      const dx = x - j.x, dz = z - j.z, d = h2(dx, dz);
      if (d > alc) return;
      const cara = d < 0.25 ? 1 : (dx * mx + dz * mz) / d;
      if (cara < 0.55) return;
      const v = cara * 1.4 - d * 0.35 + (y || 0) + (j.haz > 0 && j.hazQ === q && j.hazI === i ? 0.5 : 0); // lo que ya estás haciendo no se te va por mover la vista
      if (v > mv && alFrente(o, x, z)) { mv = v; mejor = { q, i }; }
    };
    m.sueltos.forEach((o, i) => { if (est.sueltos[i]) prueba(o.t, i, o.x, o.z, 1.6, j.alza < -0.25 ? 0.3 : 0, o); });
    if (!est.fila) if (est.hotel) Hotel.objetivo(est, j, prueba); else m.tableros.forEach((o, i) => { if (!est.tab[i]) prueba(est.fus[i] ? "tablero" : "fusible", i, o.x, o.z, 1.35, 0.1, o); });
    m.cajones.forEach((o, i) => { if (est.caj[i]) prueba("registra", i, o.x, o.z, 1.3, 0, o); });
    m.casilleros.forEach((o, i) => prueba(est.varios && est.jug.some(p => p.preso && p.dentro === i) ? "rescate" : "casillero", i, o.x, o.z, 1.35, 0, o));
    m.puertas.forEach((o, i) => prueba("puerta", i, o.x, o.z, 1.45, -0.1, o));
    if (propio(est)) propio(est).objetivo(est, j, prueba, H);
    if (m.sala) { m.niveles.forEach((o, i) => prueba("nivel", i, o.x, o.z, 1.6, 0.1, o)); return mejor; }
    if (est.fue) Fuego.objetivo(est, est.jug.indexOf(j), j, prueba);
    if (est.rejas) m.rejas.forEach((o, i) => { if (!est.rejas[i].ab) prueba("reja", i, o.x, o.z, 1.6, -0.2, o); });
    if (est.nivel !== 3 || est.nada) if (!propio(est)) prueba("salida", 0, m.salida.x, m.salida.z, 1.4, 0.1, m.salida);
    if (est.fono > 0) prueba("telefono", 0, m.fono.x, m.fono.z, 1.6, 0.4, { t: "fono" });
    return mejor || (est.fue ? Fuego.dejar(est, est.jug.indexOf(j), j) : null);
  }

  const abierta = est => est.fila ? Fila.lista(est) : est.tab[0] + est.tab[1] + est.tab[2] === 3; // la puerta de salida
  const estallo = (est, x, z, radio, que) => { est.ruidos.push({ x, z, radio, que }); };

  /* ---------- un paso ---------- */
  function paso(est, entradas) {
    est.ev.length = 0; est.ruidos = [];
    if (est.fin) return est;
    est.t += DT; est.paso++;
    est.jug.forEach((j, i) => pasoJugador(est, j, i, entradas[i] || {}));
    est.puertas.forEach(p => { p.v += lim(p.ab - p.v, -DT * 2.6, DT * 2.6); });
    if (est.fila) Fila.paso(est, H);
    for (const l of est.latas) if (!l.fin) vuela(est, l);
    if (est.sala) return est; // aquí no hay nadie más, y no se gana ni se pierde
    pasaSucesos(est); if (est.nivel === 3) Piscinas.paso(est, DT); Fuego.paso(est);
    if (propio(est)) propio(est).siempre(est, H);
    if (est.rol === "sigue") sigueInquilino(est); else { pasoInquilino(est); encierros(est); sucesos(est); }
    siente(est);
    if (est.jug.every(j => j.fuera || (!j.vivo && !j.caido)) && !est.fin) {
      est.fin = est.jug.some(j => j.fuera) ? "sale" : "muere";
      est.ev.push(["fin", est.fin]);
    }
    return est;
  }

  function pasoJugador(est, j, k, e) {
    if (!j.vivo || j.fuera) { j.modo = 0; return; }
    if (j.ajeno && !(j.caido > 0)) { pasoAjeno(est, j, k); return; }
    if (j.caido > 0) { // te lleva
      j.caido -= DT; j.modo = 0; j.vx = j.vz = 0;
      if (j.caido <= 0) { j.caido = 0; if (est.rol !== "sigue") despierta(est, j, k); else j.espera = 1; }
      return;
    }
    if (e.di) est.ev.push(["dice", k, e.di]);
    if (e.orden && !j.ordA) { j.orden = j.orden ? 0 : 1; est.ev.push(["orden", k, j.orden]); } j.ordA = e.orden ? 1 : 0; // solo la oye el compañero simulado
    if (typeof e.giro === "number") { j.giro = e.giro; j.alza = lim(e.alza || 0, -1.45, 1.45); }
    if (j.espera) { j.modo = 0; return; } // ya lo atraparon: falta saber dónde despierta
    if (j.preso) { // encerrado: solo queda golpear la puerta y esperar
      j.modo = 0; j.vx = j.vz = 0; j.linterna = 0; j.mira = objetivo(est, j); j.presoT += DT; j.tocaT = Math.max(0, j.tocaT - DT);
      if (e.usa && !j.usaA && !j.tocaT) { j.tocaT = 0.9; est.ev.push(["toca", k]); estallo(est, j.x, j.z, 8, "toca"); }
      j.usaA = e.usa ? 1 : 0; j.linA = e.linterna ? 1 : 0; campo(est, j, k); return;
    }
    if (j.tras > 0) { j.usaA = e.usa ? 1 : 0; j.linA = e.linterna ? 1 : 0; j.lanA = e.lanza ? 1 : 0; j.mira = null; pasoTras(est, j, k); repone(j); if (est.fue) Fuego.cuida(est, j, k, e, nube); campo(est, j, k); return; }
    const llama = Fuego.llama(est, k); // con el farol encendido en la mano, la misma tecla lo tapa y lo destapa
    if (e.linterna && !j.linA && (j.bateria > 0 || llama) && !(llama && j.dentro >= 0)) { j.linterna = j.linterna ? 0 : 1; est.ev.push([llama ? "tapa" : "linterna", k, j.linterna]); }
    j.linA = e.linterna ? 1 : 0;
    if (j.linterna && !llama) { j.bateria = Math.max(0, j.bateria - DT / K.bateria); if (!j.bateria) { j.linterna = 0; est.ev.push(["sinpila", k]); } }

    // Moverse
    let ax = lim(e.ax || 0, -1, 1), az = lim(e.az || 0, -1, 1), l = h2(ax, az);
    if (l > 1) { ax /= l; az /= l; l = 1; }
    const agachado = !!e.agacha && !j.nada;
    const ciegas = est.nivel === 5 && j.dentro < 0 && j.aguanta; let corre = !!e.corre && !agachado && az < -0.3 && !j.ahogo && l > 0.5 && !ciegas;
    if (j.dentro >= 0 || j.haz > 0) { ax = az = l = 0; corre = false; }
    // Correr toma impulso, y las piernas pesan antes de que se acabe el aire.
    j.imp = lim(j.imp + (corre ? DT / 0.9 : -DT / 0.45), 0, 1);
    const vel0 = agachado ? K.cuclillas : corre ? Math.min(K.parte + (K.corre - K.parte) * suave(j.imp), K.agota + (K.corre - K.agota) * suave(j.aire / 0.4)) : K.anda * (az > 0.2 ? 0.8 : 1) * (j.ahogo > 0 ? 0.78 : 1), vel1 = vel0 * (est.nivel === 3 ? (1 - 0.56 * Math.min(1, j.hasta || 0)) * (j.trepa ? 0.5 : 1) : ciegas ? K.ciegas : propio(est) ? propio(est).velocidad(est, j, corre) : 1), vel = est.fila && !corre && !ciegas && az < -0.3 ? Fila.paso1(est, j, vel1) : vel1; // el agua frena, y a ciegas se tantea
    const s = Math.sin(j.giro), c = Math.cos(j.giro);
    const qx = (ax * c + az * s) * vel, qz = (-ax * s + az * c) * vel, f = 1 - Math.exp(-DT * (j.imp > 0.3 ? 6 : l > 0 ? 9 : 12)); // lanzado, cuesta doblar y frenar
    j.vx += (qx - j.vx) * f; j.vz += (qz - j.vz) * f;
    const ox = j.x, oz = j.z;
    if (j.dentro < 0) { j.x += j.vx * DT; j.z += j.vz * DT; empuja(est, j, K.radio, ox, oz); } if (est.nivel === 3) pisoDe(est, j);
    const real = h2(j.x - ox, j.z - oz) / DT;
    j.v = real;
    j.modo = real < 0.25 ? 0 : agachado ? 1 : corre ? 3 : 2;
    j.agachado = agachado;
    j.alto += ((agachado ? 0.98 : 1.62) - j.alto) * (1 - Math.exp(-DT * 9));
    if (corre && real > 1) { j.quietoT = 0; j.aire = Math.max(0, j.aire - DT / K.aire); if (!j.aire) { j.ahogo = K.ahogo; est.ev.push(["ahogo", k]); } }
    else repone(j);

    if (est.fue) Fuego.cuida(est, j, k, e, nube);
    // Pisadas
    j.pie += real * DT / (corre ? 1.18 : agachado ? 0.62 : 0.76);
    if (j.pie >= 1) { j.pie -= 1; j.lado = -j.lado; est.ev.push(["pie", k, j.modo, j.x, j.z, j.lado]); }
    j.ruido = j.modo === 0 ? 0 : j.modo === 1 ? K.oyeCuclillas : j.modo === 2 ? K.oyeAnda : K.oyeCorre * (0.6 + 0.4 * j.imp);
    // En el agua, lo que cuenta es la ola: `ola` es hasta dónde la siente el Bañista.
    if (est.nivel === 3) { const h = j.hasta > 0.02 && j.dentro < 0 ? 0.7 + 0.5 * Math.min(1, j.hasta) : 0; j.ola = h * (j.modo === 0 ? 0 : j.modo === 1 ? K.olaCuclillas : j.modo === 2 ? K.olaAnda : K.olaCorre); if (e.suave) j.ola *= 0.6; if (j.haz > 0 && j.hazQ === "salida") j.ola = Piscinas.P.olaTrepa; /* colgarse de la escalera mueve el agua */ j.quieto = j.modo ? 0 : (j.quieto || 0) + DT; }
    if (e.suave) j.ruido *= 0.5; j.suave = e.suave ? 1 : 0; // el compañero que te sigue pisa donde pisas
    if (j.aire < 0.35 && j.dentro < 0) j.ruido = Math.max(j.ruido, 7 * (1 - j.aire / 0.35)); // jadeas, aunque estés quieto

    // Contener la respiración (solo vale escondido; en la fiesta es cerrar los ojos, y vale en cualquier parte)
    if ((j.dentro >= 0 || est.nivel === 5 && !j.haz) && e.aguanta && !j.sinAire) {
      j.aguanta = 1; j.aliento = Math.max(0, j.aliento - DT / (est.nivel === 2 || est.nivel === 5 ? 60 : est.nivel === 4 ? 40 : K.aliento)); // cerrar los ojos casi no cansa
      if (!j.aliento) { j.sinAire = 1.5; j.aguanta = 0; est.ev.push(["jadeo", k]); if (est.nivel !== 5) estallo(est, j.x, j.z, 7, "jadeo"); }
    } else { j.aguanta = 0; j.aliento = Math.min(1, j.aliento + DT / K.toma); if (j.sinAire) j.sinAire = Math.max(0, j.sinAire - DT); }

    // Lanzar una lata: medio gesto y sale
    if (e.lanza && !j.lanA && j.dentro < 0 && !j.lanz && !j.haz) { if (j.latas > 0) j.lanz = 0.23; else est.ev.push(["sinlata", k]); }
    j.lanA = e.lanza ? 1 : 0;
    if (j.lanz > 0 && (j.lanz -= DT) <= 0) {
      j.lanz = 0; j.latas--; const a = lim(j.alza + 0.2, -1.3, 1.3), h = Math.cos(a) * K.tira, y = Math.max(0.5, j.alto - 0.12);
      const e2 = ["lanza", k, j.x - s * 0.2, y, j.z - c * 0.2, -s * h + j.vx * 0.6, Math.sin(a) * K.tira, -c * h + j.vz * 0.6]; est.ev.push(e2); lanza(est, e2);
    }

    // Cinta en el muro
    if (e.cinta && !j.cinA && j.dentro < 0 && j.cintas > 0) {
      const mx = -Math.sin(j.giro), mz = -Math.cos(j.giro), d = M.rayo(est.mapa.s, j.x, j.z, mx, mz, 1.8);
      if (d < 1.8) {
        const px = j.x + mx * d, pz = j.z + mz * d, i = (px / CEL + mx * 0.05), g = (pz / CEL + mz * 0.05);
        // La cara: la que se cruza al entrar en la celda.
        const fx = Math.abs(px / CEL - Math.round(px / CEL)), fz = Math.abs(pz / CEL - Math.round(pz / CEL));
        const cara = fx < fz ? (mx > 0 ? 3 : 1) : (mz > 0 ? 2 : 0);
        const y = lim(j.alto + Math.tan(j.alza) * d, 0.5, 2.1);
        est.marcas.push({ x: px, z: pz, y, g: cara, i: i | 0, j: g | 0, k }); j.cintas--;
        est.ev.push(["cinta", k, est.marcas.length - 1, est.marcas[est.marcas.length - 1]]);
      } else est.ev.push(["lejos", k]);
    }
    j.cinA = e.cinta ? 1 : 0;

    if (est.fila && Fila.cruza(est, j)) { j.fuera = true; est.abre = 1; est.ev.push(["escapa", k]); return; } // salir con ellos es seguir caminando

    // Usar
    j.mira = est.nivel === 5 && j.dentro < 0 && j.aguanta ? null : objetivo(est, j);
    const usa = !!e.usa, toca = usa && !j.usaA;
    if (toca && j.mira) {
      const { q, i } = j.mira;
      if (q === "nota" || q === "plano") { est.sueltos[i] = 0; j.notas.push(est.mapa.sueltos[i].n); est.ev.push(["nota", k, est.mapa.sueltos[i].n, i]); }
      else if (q === "pila") { est.sueltos[i] = 0; j.bateria = Math.min(1, j.bateria + K.pila); est.ev.push(["pila", k, i]); }
      else if (q === "lata") { if (j.latas >= K.latas) est.ev.push(["llenas", k]); else { est.sueltos[i] = 0; j.latas++; est.ev.push(["lata", k, i]); } }
      else if (q === "fusible" && est.llevan < 1) est.ev.push(["falta", k, i]);
      else if (q === "puerta") mueve(est, i, !est.puertas[i].ab, h2(j.vx, j.vz) > 3 ? 11 : 5.5, k);
      else if (q === "casillero" && j.dentro < 0) {
        const o = est.mapa.casilleros[i];
        if (est.jug.some(p => p !== j && (p.dentro === i || (p.tras > 0 && p.trasQ > 0 && p.trasI === i)))) est.ev.push(["ocupado", k]);
        else { const r = j.v > 2.9 ? 1 : 0; mete(est, j, i, r); est.ev.push(["entra", k, i, r]); estallo(est, o.x, o.z, r ? 9 : 4, "casillero"); }
      } else if (q === "sale") sale(est, j, k);
      else if (q === "telefono") { est.fono = 0; est.descolgado = 1; est.ev.push(["contesta", k, est.suc.cual]); }
      else if (q === "registra" && est.nivel === 3 && !Piscinas.cede(est)) est.ev.push(["nocede", k]);
      else if (q === "salida" && !abierta(est)) est.ev.push(["trabada", k]);
      else if (propio(est)) propio(est).toca(est, j, k, q, i, H);
      else if (q === "nivel" && !puedeAbrir(est, k, i)) est.ev.push(["cerrada", k, i]);
      else if (est.hotel) Hotel.toca(est, j, k, q, i, H);
    }
    // Lo que se mantiene: la palanca, la salida, registrar un archivador, poner un fusible.
    const q = j.mira && !(j.tras > 0) && j.mira.q, fuego = Fuego.dura(est, q, j.mira && j.mira.i), sost = usa && (fuego > 0 || q === "tablero" || q === "rescate" || Hotel.DURA[q] || q === "registra" && (est.nivel !== 3 || Piscinas.cede(est)) || (q === "nivel" && puedeAbrir(est, k, j.mira.i)) || (q && propio(est) && propio(est).sostiene(est, j, q, j.mira.i) > 0) || (q === "fusible" && est.llevan > 0) || (q === "salida" && abierta(est))) && l < 0.3;
    if (sost) {
      if (j.haz > 0 && (j.hazQ !== q || j.hazI !== j.mira.i)) { est.ev.push(["suelta", k]); j.haz = 0; if (j.hazQ === "tablero" && !est.tab[j.hazI]) est.baja[j.hazI] = 0; } // otra cosa: se empieza de nuevo
      if (j.haz === 0) est.ev.push(["agarra", k, q, j.mira.i]);
      if (j.haz === 0 && q === "registra") estallo(est, j.x, j.z, 4, "cajon");
      j.haz += DT / (propio(est) ? propio(est).sostiene(est, j, q, j.mira.i) : Hotel.DURA[q] || (q === "tablero" ? K.bajar : q === "rescate" ? K.rescata : q === "registra" ? est.nivel === 3 ? Piscinas.P.tapon : K.registra : q === "fusible" ? K.fusible : q === "nivel" ? K.nivel : fuego || (est.nivel === 3 ? Piscinas.P.trepa : K.abrir))); j.hazQ = q; j.hazI = j.mira.i;
      if (q === "tablero") est.baja[j.mira.i] = j.haz;
      if (j.haz >= 1) {
        j.haz = 0; j.hazQ = null;
        if (propio(est)) propio(est).hecho(est, j, k, q, j.mira.i, H);
        else if (q === "tablero") { est.tab[j.mira.i] = 1; est.baja[j.mira.i] = 1; est.ev.push(["corte", k, j.mira.i]); estallo(est, j.x, j.z, 34, "corte"); est.dir.corte = 3.4; est.dir.donde = { x: j.x, z: j.z }; }
        else if (q === "registra") { const i = j.mira.i, h = est.mapa.cajones[i].que, a = j.da >= 0 && est.jug[j.da].vivo ? est.jug[j.da] : j; abreCajon(est, i); if (h === "pila") a.bateria = Math.min(1, a.bateria + K.pila); if (h === "lata" && a.latas < K.latas) a.latas++; est.ev.push(["registra", k, i, h]); estallo(est, j.x, j.z, 5, "cajon"); if (h === "pista") Hotel.halla(est, j, k, est.mapa.hotel.maletas.indexOf(i) + 1, H); }
        else if (q === "fusible") { est.fus[j.mira.i] = 1; est.llevan = Math.max(0, est.llevan - 1); est.ev.push(["fusible", k, j.mira.i]); estallo(est, j.x, j.z, 4, "cajon"); }
        else if (q === "rescate") { const p = est.jug.findIndex(p => p.preso && p.dentro === j.mira.i); if (p >= 0) { suelta(est, p); est.ev.push(["rescata", k, p]); estallo(est, j.x, j.z, 6, "casillero"); } }
        else if (fuego) Fuego.hecho(est, j, k, q, j.mira.i);
        else if (q === "nivel") { est.elige = est.mapa.niveles[j.mira.i].n; est.ev.push(["elige", k, est.elige]); }
        else if (Hotel.DURA[q]) Hotel.hecho(est, j, k, q, H);
        else { j.fuera = true; est.abre = 1; Hotel.devuelve(j); est.ev.push(["escapa", k]); }
      }
    } else if (j.haz > 0) { if (j.hazQ === "tablero") est.baja.forEach((v, i) => { if (!est.tab[i]) est.baja[i] = 0; }); est.ev.push(["suelta", k]); j.haz = 0; j.hazQ = null; }
    j.usaA = usa ? 1 : 0;

    campo(est, j, k);
  }

  // El aire vuelve, pero no de inmediato; caminando, más lento que quieto.
  function repone(j) {
    j.quietoT += DT; if (j.ahogo > 0) j.ahogo = Math.max(0, j.ahogo - DT);
    if (j.quietoT > K.espera) j.aire = Math.min(1, j.aire + DT / (j.modo === 0 ? K.repone * 0.6 : j.modo === 1 ? K.repone * 0.8 : K.repone));
  }

  /* ---------- meterse a un casillero y salir: toma su tiempo, y mientras tanto te ven ---------- */
  const haciaFuera = o => Math.atan2(-GIROS[o.g][0], -GIROS[o.g][1]);
  function mete(est, j, i, rapido) { Object.assign(j, { tras: rapido ? K.meteCorre : K.mete, trasD: rapido ? K.meteCorre : K.mete, trasQ: 1, trasI: i, trx: j.x, trz: j.z, trg: j.giro, vx: 0, vz: 0, haz: 0, aguanta: 0 }); }
  function saca(est, j, i) { const o = est.mapa.casilleros[i]; Object.assign(j, { tras: K.saca, trasD: K.saca, trasQ: -1, trasI: i, trx: o.x, trz: o.z, trg: haciaFuera(o), dentro: -1, x: o.x, z: o.z, vx: 0, vz: 0, aguanta: 0 }); }
  function pasoTras(est, j, k) {
    const o = est.mapa.casilleros[j.trasI], D = haciaFuera(o), ox = j.x, oz = j.z; j.tras = Math.max(0, j.tras - DT);
    const u = 1 - j.tras / j.trasD, gira = (a, b, t) => a + Math.atan2(Math.sin(b - a), Math.cos(b - a)) * t;
    if (j.trasQ > 0) { // hasta la puerta, adentro, y media vuelta para mirar por las rendijas
      const a = suave(u / 0.34), b = suave((u - 0.32) / 0.36); j.x = j.trx + (o.fx - j.trx) * a; j.z = j.trz + (o.fz - j.trz) * a; j.x += (o.x - j.x) * b; j.z += (o.z - j.z) * b;
      const g = gira(j.trg, D + Math.PI, a); j.giro = g + (D + Math.PI * 2 - (D + Math.PI)) * suave((u - 0.42) / 0.4);
    } else { const a = suave((u - 0.24) / 0.56); j.x = o.x + (o.fx - o.x) * a; j.z = o.z + (o.fz - o.z) * a; j.giro = D; }
    j.v = h2(j.x - ox, j.z - oz) / DT; j.modo = 0; j.vx = (j.x - ox) / DT; j.vz = (j.z - oz) / DT; j.ruido = 0; j.alto += (1.62 - j.alto) * 0.12; j.agachado = false; j.pie += j.v * DT / 0.76; if (j.pie >= 1) { j.pie -= 1; j.lado = -j.lado; }
    if (j.tras > 0) return;
    j.vx = j.vz = 0; j.v = 0; j.giro = D;
    if (j.trasQ > 0) { j.dentro = j.trasI; j.x = o.x; j.z = o.z; j.entro = est.t; j.aliento = 0.85 + 0.15 * j.aire; j.sinAire = 0; est.usos[j.trasI]++; est.ev.push(["adentro", k, j.trasI, est.usos[j.trasI]]); if (est.hotel && !j.ajeno && j.trasI === est.mapa.hotel.cas) Hotel.halla(est, j, k, 3, H); } else est.ev.push(["afuera", k]);
  }
  // Cuánto está abierta la puerta del casillero i: 0 cerrada, 1 de par en par.
  function hojaCas(est, i) {
    let v = 0;
    for (const j of est.jug) {
      if (j.tras > 0 && j.trasI === i) { const u = 1 - j.tras / j.trasD; v = Math.max(v, j.trasQ > 0 ? suave((u - 0.05) / 0.26) * (1 - suave((u - 0.72) / 0.26)) : suave(u / 0.24) * (1 - suave((u - 0.7) / 0.28))); }
      if (j.caido > 0 && j.deCas === i) v = Math.max(v, suave((2.7 - j.caido) * 7));
    }
    return v;
  }

  /* ---------- latas ---------- */
  function lanza(est, e) { est.latas.push({ x: e[2], y: e[3], z: e[4], vx: e[5], vy: e[6], vz: e[7], k: e[1], t0: est.t, t: 0, n: 0, fin: 0 }); if (est.latas.length > 14) est.latas.shift(); }
  function vuela(est, l) {
    l.t += DT; l.vy -= 9.8 * DT; const nx = l.x + l.vx * DT, nz = l.z + l.vz * DT, y = l.y + l.vy * DT;
    const topa = (x, z) => {
      if (est.mapa.s[celda(x, z)] === 1 || (est.mapa.s[celda(x, z)] === 2 && y > 2.05)) return true;
      if (est.mapa.puertas.some((p, i) => est.puertas[i].v < 0.4 && Math.abs(p.x - x) < (p.eje ? 0.5 : 0.06) && Math.abs(p.z - z) < (p.eje ? 0.06 : 0.5))) return true;
      if (y < -0.02 && est.nivel === 3 && !hondoEn(est, x, z)) return true; // el borde de la piscina, por dentro
      return y < 1.2 && est.mapa.muebles.some(m => Math.abs(m.x - x) < m.hx && Math.abs(m.z - z) < m.hz);
    };
    let f = 0;
    if (topa(nx, l.z)) { f = Math.abs(l.vx); l.vx *= -0.32; l.vz *= 0.7; } else l.x = nx;
    if (topa(l.x, nz)) { f = Math.max(f, Math.abs(l.vz)); l.vz *= -0.32; l.vx *= 0.7; } else l.z = nz;
    l.y = y; const cielo = est.mapa.ALTO - 0.08, piso = 0.034 - hondoEn(est, l.x, l.z); if (l.y > cielo) { l.y = cielo; f = Math.max(f, l.vy); l.vy *= -0.3; }
    const agua = alturaAgua(est, l.x, l.z); if (est.nivel === 3 && l.y < agua + 0.03 && cuantaAgua(est, l.x, l.z) > 0.06) { // cae al agua: chapotea y queda flotando
      if (!l.n++) { est.ev.push(["cae", l.x, agua, l.z, Math.max(3, -l.vy)]); if (est.rol !== "sigue") estallo(est, l.x, l.z, K.oyeLata + 3, "boya"); } l.y = agua + 0.03; l.vy = 0; l.vx *= 0.94; l.vz *= 0.94; if (l.t > 6 || h2(l.vx, l.vz) < 0.06) l.fin = 1; return; }
    if (l.y < piso) { l.y = piso; f = Math.max(f, -l.vy); l.vy = l.vy < -0.9 ? -l.vy * 0.36 : 0; l.vx *= l.vy ? 0.62 : 0.93; l.vz *= l.vy ? 0.62 : 0.93; }
    if (f > 0.9) { est.ev.push(["cae", l.x, l.y, l.z, f]); if (!l.n++ && est.rol !== "sigue") estallo(est, l.x, l.z, K.oyeLata, "lata"); }
    if (l.t > 6 || (l.y < piso + 0.006 && !l.vy && h2(l.vx, l.vz) < 0.08)) l.fin = 1;
  }
  function abreCajon(est, i) { if (!est.caj[i]) return false; est.caj[i] = 0; if (est.mapa.cajones[i].que === "fusible") est.llevan++; if (est.nivel === 3) Piscinas.saca(est, i, est.mapa.cajones[i]); return true; }

  // Cuánto falta caminar desde aquí a cualquier parte: sirve al oído de todos.
  function campo(est, j, k) {
    const cc = M.cerca(est.libreInq, Math.floor(j.x / CEL), Math.floor(j.z / CEL), 5);
    if (cc !== j.distC && (est.paso + k * 7) % 14 === 0 || !j.dist) { j.dist = M.distancias(est.libreInq, cc, 0, j.dist); j.distC = cc; }
  }

  /* ---------- los demás: llegan por la red y aquí solo se suavizan ---------- */
  function pasoAjeno(est, j, k) {
    if (j.tras > 0) { pasoTras(est, j, k); if (est.rol !== "sigue") campo(est, j, k); return; }
    const ox = j.x, oz = j.z, r = j.red;
    if (r) {
      const f = 1 - Math.exp(-DT * 11), a = Math.min(0.25, est.t - r.t), tx = r.x + r.vx * a, tz = r.z + r.vz * a;
      if (h2(tx - j.x, tz - j.z) > 3) { j.x = tx; j.z = tz; } else { j.x += (tx - j.x) * f; j.z += (tz - j.z) * f; }
      const g = Math.atan2(Math.sin(r.giro - j.giro), Math.cos(r.giro - j.giro)); j.giro += g * (1 - Math.exp(-DT * 14)); j.alza += (r.alza - j.alza) * f;
    }
    const m = h2(j.x - ox, j.z - oz), v = m < 0.5 ? m / DT : 0; j.vx = m < 0.5 ? (j.x - ox) / DT : 0; j.vz = m < 0.5 ? (j.z - oz) / DT : 0; j.v = (j.v || 0) + (v - (j.v || 0)) * 0.2;
    j.alto += ((j.agachado ? 0.98 : 1.62) - j.alto) * (1 - Math.exp(-DT * 9));
    if (j.preso) { j.modo = 0; j.presoT += DT; }
    if (j.dentro < 0) { j.pie += v * DT / (j.modo === 3 ? 1.18 : j.modo === 1 ? 0.62 : 0.76); if (j.pie >= 1) { j.pie = 0; j.lado = -j.lado; if (j.modo) est.ev.push(["pie", k, j.modo, j.x, j.z, j.lado]); } }
    if (j.modo === 3) { j.quietoT = 0; j.aire = Math.max(0, j.aire - DT / K.aire); } else repone(j); // de lo suyo solo se ve el cuerpo: con estimarlo basta
    j.ruido = [0, K.oyeCuclillas, K.oyeAnda, K.oyeCorre][j.modo] || 0;
    if (est.nivel === 3) { pisoDe(est, j); j.ola = j.hasta > 0.02 && j.dentro < 0 ? (0.7 + 0.5 * Math.min(1, j.hasta)) * [0, K.olaCuclillas, K.olaAnda, K.olaCorre][j.modo] : 0; j.quieto = j.modo ? 0 : (j.quieto || 0) + DT; }
    if (est.rol !== "sigue") campo(est, j, k);
  }

  /* ---------- encierros: con compañeros, atrapado no es perdido ---------- */
  function encierra(est, k, i) { const j = est.jug[k], o = est.mapa.casilleros[i]; j.preso = 1; j.presoT = 0; j.dentro = i; j.x = o.x; j.z = o.z; j.giro = Math.atan2(-GIROS[o.g][0], -GIROS[o.g][1]); j.alza = 0; j.vx = j.vz = 0; j.linterna = 0; j.aguanta = 0; j.dist = null; j.red = null; j.espera = 0; }
  function suelta(est, k) { const j = est.jug[k], i = j.dentro; j.preso = 0; j.dentro = -1; if (est.mapa.casilleros[i]) saca(est, j, i); j.red = null; j.aire = 0.6; j.dist = null; }
  function encierros(est) {
    if (!est.varios) return;
    const nadie = !est.jug.some(j => j.vivo && !j.fuera && !j.preso);
    est.jug.forEach((j, k) => { if (j.preso && j.vivo && (nadie || j.presoT > K.preso)) { j.vivo = false; j.preso = 0; est.ev.push(["muere", k]); } });
  }
  function celdaPreso(est, j) { // un casillero libre, lejos de él y a unos 20 m de quien pueda venir
    let mejor = -1, mv = -1e9; const van = est.jug.filter(p => p !== j && p.vivo && !p.fuera && !p.preso);
    est.mapa.casilleros.forEach((o, i) => {
      if (est.jug.some(p => p.dentro === i) || est.rejas && !Piscinas.llega(est, o.fx, o.fz)) return; const c = M.cerca(est.libreInq, Math.floor(o.fx / CEL), Math.floor(o.fz / CEL), 4); if (c < 0) return;
      let d = 99; for (const p of van) if (p.dist && p.dist[c] >= 0) d = Math.min(d, p.dist[c] * CEL);
      const v = -Math.abs(d - 22) + Math.min(14, h2(o.x - est.inq.x, o.z - est.inq.z)) * 0.8 + est.r() * 6; if (v > mv) { mv = v; mejor = i; }
    });
    return mejor;
  }

  // Lo que hizo otro (o quien dirige) y llegó por la red. Devuelve si había que contarlo.
  function aplica(est, e) {
    const j = est.jug[e[1]], h = est.hotel && Hotel.aplica(est, e, H); if (h === true || h === false) return h;
    switch (e[0]) {
      case "puerta": if (!est.puertas[e[1]]) return false; est.puertas[e[1]].ab = e[2] ? 1 : 0; est.puertas[e[1]].cuando = est.t; if (est.rol !== "sigue") { const p = est.mapa.puertas[e[1]]; estallo(est, p.x, p.z, e[4] ? 11 : 5.5, "puerta"); } break;
      case "lata": if (!j || !(e[2] >= 0 && e[2] < est.sueltos.length)) return false; est.sueltos[e[2]] = 0; break;
      case "lanza": if (!j || e.length < 8) return false; lanza(est, e); break;
      case "registra": if (!est.mapa.cajones[e[2]] || !abreCajon(est, e[2])) return false; if (est.rol !== "sigue" && j) estallo(est, j.x, j.z, 5, "cajon"); break;
      case "fusible": if (!(e[2] >= 0 && e[2] < 3) || est.fus[e[2]]) return false; est.fus[e[2]] = 1; est.llevan = Math.max(0, est.llevan - 1); break;
      case "deslumbra": if (!j) return false; est.inq.ciego = 1.5; if (!j.ajeno) j.bateria = Math.max(0, j.bateria - 0.16); break;
      case "ve": if (j) animo(j); break;
      case "nota": case "pila": { const i = e[0] === "nota" ? e[3] : e[2]; if (!j || i < 0 || i >= est.sueltos.length) return false; est.sueltos[i] = 0; if (e[0] === "nota" && !j.notas.includes(e[2])) j.notas.push(e[2]); break; }
      case "cinta": if (!e[3] || est.marcas.length > 90) return false; est.marcas.push({ ...e[3], k: e[1] }); break;
      case "corte": if (!j || !(e[2] >= 0 && e[2] < 3) || est.tab[e[2]]) return false; est.tab[e[2]] = est.baja[e[2]] = 1; if (est.rol !== "sigue" && !est.hotel) { const t = est.mapa.tableros[e[2]]; estallo(est, t.x, t.z, 34, "corte"); est.dir.corte = 3.4; est.dir.donde = { x: t.x, z: t.z }; } break;
      case "entra": if (!j || !est.mapa.casilleros[e[2]] || j.preso || j.caido > 0) return false; if (j.dentro !== e[2]) mete(est, j, e[2], e[3]); if (est.rol !== "sigue") estallo(est, j.x, j.z, e[3] ? 9 : 4, "casillero"); break;
      case "sale": if (!j || !est.mapa.casilleros[e[2]] || j.preso || j.caido > 0) return false; saca(est, j, e[2]); if (est.rol !== "sigue") estallo(est, j.x, j.z, 4, "casillero"); break;
      case "jadeo": case "toca": if (!j) return false; if (est.rol !== "sigue") estallo(est, j.x, j.z, 8, e[0]); break;
      case "escapa": if (!j) return false; j.fuera = true; est.abre = 1; Hotel.devuelve(j); break;
      case "rescata": if (!est.jug[e[2]] || !est.jug[e[2]].preso) return false; suelta(est, e[2]); break;
      case "atrapa": if (!j) return false; cae(j, e[2], e[3]); break;
      case "preso": if (!j || !est.mapa.casilleros[e[2]]) return false; j.caido = 0; encierra(est, e[1], e[2]); break;
      case "muere": if (!j) return false; j.caido = 0; j.vivo = false; j.preso = 0; j.espera = 0; break;
      case "suceso": suceso(est, e[1]); est.sucN++; est.sucT = est.t; break; // contarlo: si después le toca dirigir, no lo repite
      case "sopla": if (!(e[1] >= 0 && e[1] < 3) || est.tab[e[1]]) return false; est.tab[e[1]] = est.baja[e[1]] = 1; break;
      case "revienta": if (est.fila && est.fila.inv[e[1]]) est.fila.inv[e[1]].vivo = 0; break;
      case "contesta": est.fono = 0; est.descolgado = 1; break;
      case "sacude": est.inq.cas = e[1]; est.inq.oido = 1; break; // solo para dibujar la silla que se mueve
      case "portazo": if (est.puertas[e[1]]) { est.puertas[e[1]].ab = 1; est.puertas[e[1]].cuando = est.t; } break;
      case "hace": case "pasa": return !!propio(est) && propio(est).aplica(est, e, H);
      default: break;
    }
    return true;
  }

  function sale(est, j, k) {
    const i = j.dentro, o = est.mapa.casilleros[i]; saca(est, j, i);
    est.ev.push(["sale", k, i]); estallo(est, o.fx, o.fz, 4, "casillero");
  }
  function mueve(est, i, ab, ruido, k) {
    est.puertas[i].ab = ab ? 1 : 0;
    const p = est.mapa.puertas[i];
    est.ev.push(["puerta", i, ab ? 1 : 0, k, ruido > 8 ? 1 : 0]);
    if (k >= 0) estallo(est, p.x, p.z, ruido, "puerta");
  }

  function despierta(est, j, k) {
    if (j.vidas <= 0) { j.vivo = false; est.ev.push(["muere", k]); return; }
    if (propio(est) && propio(est).despierta(est, j, k, H)) return;
    if (est.varios) { const i = celdaPreso(est, j); if (i >= 0) { encierra(est, k, i); est.ev.push(["preso", k, i]); return; } }
    // Lejos de él y de donde cayó, y no pegado a la salida.
    let mejor = null, mv = -1;
    for (let n = 0; n < 40; n++) {
      const q = est.r.uno(est.mapa.salas);
      if (q.c < 0 || q.d < 0) continue;
      const x = (q.c % N + 0.5) * CEL, z = ((q.c / N | 0) + 0.5) * CEL;
      if (est.rejas && !Piscinas.llega(est, x, z)) continue; // nunca detrás de una reja que todavía no se abre
      const v = Math.min(h2(x - est.inq.x, z - est.inq.z), 24) + Math.min(h2(x - j.x, z - j.z), 18) + Math.min(h2(x - est.mapa.salida.x, z - est.mapa.salida.z), 10) + est.r() * 5;
      if (v > mv) { mv = v; mejor = { x, z }; }
    }
    if (!mejor) mejor = est.mapa.inicio;
    j.x = mejor.x; j.z = mejor.z; j.giro = est.r() * 6.28; j.alza = 0; j.bateria = Math.max(0.12, j.bateria - 0.25); j.linterna = 0; j.aire = 0.5; j.dentro = -1; j.vistoT = 9; j.dist = null;
    est.ev.push(["despierta", k, j.vidas]);
  }

  /* ================= EL INQUILINO ================= */
  const pon = (q, e, t) => { q.est = e; q.t = t || 0; q.seva = 0; };
  const activos = est => est.jug.filter(j => j.vivo && !j.fuera && !j.caido && !j.preso);

  function lejano(est, min) { // una sala lejos de todos
    let mejor = null, mv = -1;
    for (let n = 0; n < 24; n++) {
      const q = est.r.uno(est.mapa.salas);
      if (q.c < 0 || q.d < 0) continue;
      const x = (q.c % N + 0.5) * CEL, z = ((q.c / N | 0) + 0.5) * CEL;
      let d = 99; for (const j of est.jug) d = Math.min(d, h2(x - j.x, z - j.z));
      const v = Math.min(d, min) + est.r() * 4;
      if (v > mv) { mv = v; mejor = q.c; }
    }
    return mejor;
  }
  function manda(est, c) { est.inq.x = (c % N + 0.5) * CEL; est.inq.z = ((c / N | 0) + 0.5) * CEL; est.inq.campoC = -2; }

  // Caminar hacia una celda: mira el camino por delante y va en línea recta mientras se pueda.
  function camina(est, c, vel) {
    const q = est.inq;
    if (c < 0) return true;
    if (c !== q.campoC && (est.paso - q.campoT > 15 || q.campoC === -2)) { M.distancias(est.pisaInq, c, 0, q.campo); q.campoC = c; q.campoT = est.paso; q.rumboT = 0; }
    const d = q.campo, a = M.cerca(est.pisaInq, Math.floor(q.x / CEL), Math.floor(q.z / CEL), 4);
    if (a < 0 || d[a] < 0) return true;
    const falta = d[a] * CEL;
    if (falta < 0.3) { q.v += (0 - q.v) * 0.2; return true; }
    if (!(q.rumboT > est.paso)) {
      let b = a, bueno = a;
      for (let n = 0; n < 26; n++) {
        let m = b, md = d[b];
        for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) { const o = b + j * N + i; if (d[o] >= 0 && d[o] < md && (!i || !j || (d[b + i] >= 0 && d[b + j * N] >= 0))) { md = d[o]; m = o; } }
        if (m === b) break;
        b = m;
        if (n < 3 || recta(est, q.x, q.z, b)) bueno = b; else break;
      }
      q.rx = (bueno % N + 0.5) * CEL; q.rz = ((bueno / N | 0) + 0.5) * CEL; q.rumboT = est.paso + 5;
    }
    const dx = q.rx - q.x, dz = q.rz - q.z, l = h2(dx, dz) || 1;
    // Puertas cerradas en el camino: se detiene, la empuja y pasa.
    for (let i = 0; i < est.puertas.length; i++) {
      const p = est.mapa.puertas[i];
      if (est.puertas[i].ab || h2(p.x - q.x, p.z - q.z) > 1.0) continue;
      if ((p.x - q.x) * dx + (p.z - q.z) * dz < 0) continue;
      q.v *= 0.7; q.traba = (q.traba || 0) + DT;
      if (q.traba > (q.est === "persigue" ? 1.7 : 1.1)) { q.traba = 0; mueve(est, i, true, 0, -1); est.ev.push(["portazo", i]); }
      else if (Math.floor((q.traba - DT) / 0.55) !== Math.floor(q.traba / 0.55)) est.ev.push(["golpe", i]);
      return false;
    }
    q.v += lim(vel - q.v, -DT * 9, DT * 7);
    q.x += dx / l * q.v * DT; q.z += dz / l * q.v * DT;
    let g = Math.atan2(-dx, -dz) - q.giro; g = Math.atan2(Math.sin(g), Math.cos(g));
    q.giro += lim(g, -DT * 7, DT * 7);
    return false;
  }
  function recta(est, x, z, b) {
    const L = est.pisaInq, bx = (b % N + 0.5) * CEL, bz = ((b / N | 0) + 0.5) * CEL, n = Math.ceil(h2(bx - x, bz - z) / 0.12);
    for (let i = 1; i < n; i++) if (!L[celda(x + (bx - x) * i / n, z + (bz - z) * i / n)]) return false;
    return true;
  }

  const puertaEntre = (est, x0, z0, x1, z1) => {
    for (let i = 0; i < est.puertas.length; i++) {
      if (est.puertas[i].v > 0.4) continue;
      const p = est.mapa.puertas[i];
      if (p.eje === 0) { if ((x0 - p.x) * (x1 - p.x) < 0) { const u = (p.x - x0) / (x1 - x0), z = z0 + (z1 - z0) * u; if (Math.abs(z - p.z) < 0.5) return true; } }
      else if ((z0 - p.z) * (z1 - p.z) < 0) { const u = (p.z - z0) / (z1 - z0), x = x0 + (x1 - x0) * u; if (Math.abs(x - p.x) < 0.5) return true; }
    }
    return false;
  };
  const seVen = (est, x0, z0, x1, z1) => M.ve(est.mapa.s, x0, z0, x1, z1) && !puertaEntre(est, x0, z0, x1, z1);
  const camino = (est, j) => { // metros a pie entre él y el jugador
    if (!j.dist) return 99;
    const c = M.cerca(est.libreInq, Math.floor(est.inq.x / CEL), Math.floor(est.inq.z / CEL), 4);
    return c < 0 || j.dist[c] < 0 ? 99 : j.dist[c] * CEL;
  };
  // ¿Lo tiene el jugador delante de los ojos?
  function loMira(est, j, x, z, cono) {
    const dx = x - j.x, dz = z - j.z, d = h2(dx, dz);
    if (d > 26 || j.dentro >= 0) return false;
    const c = (dx * -Math.sin(j.giro) + dz * -Math.cos(j.giro)) / (d || 1);
    return c > (cono || 0.62) && seVen(est, j.x, j.z, x, z);
  }

  function cazar(est, vivos, alguien, cerca, T, tranq) {
    const q = est.inq;
    const p = est.jug[q.quien], ve = alguien === p && alguien;
    if (!p || !p.vivo || p.fuera || p.caido || p.preso) { retira(est, 25); return 0; }
    if (ve) { q.pierde = 0; q.sosp = null; } else q.pierde += DT;
    // La linterna de frente y de cerca lo encandila: un respiro, una vez, y se come la pila.
    if (est.nivel === 1 && ve && p.linterna && !q.desl && p.bateria > 0.05 && h2(p.x - q.x, p.z - q.z) < 6.5 && loMira(est, p, q.x, q.z, 0.95) && Math.abs(p.alza) < 0.5) {
      q.luz = (q.luz || 0) + DT; if (q.luz > 0.3 && q.t > 0.5) { q.luz = 0; q.desl = 16; q.ciego = 1.5; if (!p.ajeno) p.bateria = Math.max(0, p.bateria - 0.16); est.ev.push(["deslumbra", q.quien, q.x, q.z]); }
    } else q.luz = 0;
    // Te vio entrar: no sirve esconderse.
    if (p.dentro >= 0 && (p.entro - (q.ultimo && q.ultimo.k === q.quien ? q.ultimo.t : -9) < 0.7) && !q.sabe) q.sabe = p.dentro + 1;
    let c;
    if (q.sabe && p.dentro === q.sabe - 1) {
      const o = est.mapa.casilleros[p.dentro]; c = M.cerca(est.libreInq, Math.floor(o.fx / CEL), Math.floor(o.fz / CEL), 4);
      if (h2(q.x - o.fx, q.z - o.fz) < 0.8) { // no abre de inmediato: golpea dos veces, y ahí entiendes que te vio entrar
        const a = q.toca || 0; q.toca = a + DT; q.pierde = 0; q.v *= 0.7; if (!a || (a < 0.45 && q.toca >= 0.45)) est.ev.push(["golpea", p.dentro]);
        let g = Math.atan2(q.x - o.x, q.z - o.z) - q.giro; g = Math.atan2(Math.sin(g), Math.cos(g)); q.giro += lim(g, -DT * 7, DT * 7);
        if (q.toca > 1) { q.sabe = 0; q.toca = 0; atrapa(est, p, "casillero"); return 1; } return 0;
      }
    } else {
      q.sabe = 0; q.toca = 0;
      // Durante un segundo adivina hacia dónde doblaste; después, solo el último lugar.
      const u = q.ultimo || { x: p.x, z: p.z, vx: 0, vz: 0 }; // quien toma el relevo no sabe dónde lo vio el otro
      c = q.pierde < 1.1 ? p.distC : M.cerca(est.libreInq, Math.floor((u.x + u.vx * 0.5) / CEL), Math.floor((u.z + u.vz * 0.5) / CEL), 6);
      if (q.sosp) c = M.cerca(est.libreInq, Math.floor(q.sosp.x / CEL), Math.floor(q.sosp.z / CEL), 6);
      else if (q.pierde >= 1.1 && p.modo === 3 && cerca < (est.nivel === 2 ? 5 : 13)) { q.pierde = 1.1; c = p.distC; } // corriendo, te sigue el oído
    }
    // Al descubrirte se yergue un instante: es tu ventaja para correr.
    const llego = camina(est, c, q.t < 0.7 || q.ciego > 0 ? 0.2 : (K.persigue + T * K.extra + Math.min(0.5, q.t * 0.03)) * (tranq ? 0.9 : 1));
    if ((llego && q.pierde > 1.1) || q.pierde > 9) { est.ev.push(["perdio", q.x, q.z]); q.sosp = null; pon(q, "busca"); q.meta = -1; q.vueltas = 0; q.ve = 0; }
    return 0;
  }
  const DESCUIDO = [0, 0, "brilla", 0, "descuida", "mirada"]; // por qué te saca del escondite: ojos que brillan, dejar de vigilarlo, mirarlo
  /* Lo que se lanza para entretenerlos (el espejo del hotel, la caja de aplausos): van y se quedan
     hasta que se acaba. Devuelve si está en eso. La bengala del Farolero es anterior y lleva su propia cuenta. */
  function senuelo(est, q, activo) {
    if (!activo) { q.bobo = 0; return false; }
    if (!(q.bobo > 0)) {
      if (q.est === "persigue" && q.t < 0.6) return false;
      for (const l of est.latas) {
        const queda = K.bengala - (est.t - l.t0); if (queda < 1.5 || l.t < 0.5 && !l.fin) continue; const d = h2(l.x - q.x, l.z - q.z);
        if (d < 22 && seVen(est, q.x, q.z, l.x, l.z) || d < 9) { q.ben = l; q.sosp = { x: l.x, z: l.z, que: "bengala", t: est.t }; pon(q, "investiga"); q.duda = 0.5; q.bobo = 1; q.oido = 0; q.harto = 0; est.ev.push(["embobado", l.x, l.z]); break; }
      }
      if (!(q.bobo > 0)) return false;
    }
    const l = q.ben; if (!l || est.t - l.t0 > K.bengala) { q.v *= 0.8; q.duda2 = (q.duda2 || 0) + DT; if (q.duda2 > 1.6) { q.duda2 = 0; q.bobo = 0; q.ben = null; retira(est, 25 - (est.tab[0] + est.tab[1] + est.tab[2]) * 5 + est.r() * 10); } return true; }
    if (q.duda > 0) { q.duda -= DT; q.v *= 0.8; return true; }
    if (h2(l.x - q.x, l.z - q.z) > 1.1) camina(est, M.cerca(est.libreInq, Math.floor(l.x / CEL), Math.floor(l.z / CEL), 10), 2.2);
    else { q.v *= 0.7; const g = Math.atan2(q.x - l.x, q.z - l.z) - q.giro; q.giro += lim(Math.atan2(Math.sin(g), Math.cos(g)), -DT * 3, DT * 3); }
    return true;
  }
  // Revisa alrededor; junto a un casillero, se queda oyendo. 1: terminó el turno, 2: nada más que hacer en este paso.
  function buscar(est, vivos, T, tranq) {
    const q = est.inq;
    if (q.oido > 0) {
      q.oido -= DT; q.v *= 0.8;
      const o = est.mapa.casilleros[q.cas]; let g = Math.atan2(q.x - o.x, q.z - o.z) - q.giro; g = Math.atan2(Math.sin(g), Math.cos(g)); q.giro += lim(g, -DT * 3, DT * 3);
      const p = vivos.find(v => v.dentro === q.cas);
      /* el que usas siempre, lo abre */ if (p && q.forza && q.oido < 1.2) { q.forza = 0; q.oyendo = 0; q.oido = 0; atrapa(est, p, "abre"); return 1; }
      if (p && !p.aguanta) { q.oyendo = (q.oyendo || 0) + DT; if (q.oyendo > (tranq ? 2 : 1.3)) { q.oyendo = 0; q.oido = 0; atrapa(est, p, DESCUIDO[est.nivel] || "respira"); return 1; } }
      if (q.oido <= 0) {
        q.oyendo = 0; q.revisados = (q.revisados || []).concat(q.cas).slice(-4);
        if (p) { // aguantaste: se convence y se va caminando, y sus pasos dicen cuándo puedes soltar el aire
          const d = M.distancias(est.libreInq, M.cerca(est.libreInq, Math.floor(q.x / CEL), Math.floor(q.z / CEL), 4)), lejos = []; for (let c = 0; c < d.length; c++) { const m = d[c] * CEL; if (m > 13 && m < 19) lejos.push(c); }
          q.meta = lejos.length ? lejos[Math.floor(est.r() * lejos.length)] : lejano(est, 12); q.seva = 16; est.ev.push(["desiste", q.cas]);
        }
      }
    } else if (q.seva > 0) {
      q.seva -= DT; if (camina(est, q.meta, 1.9) || q.seva <= 0) { q.revisados = []; retira(est, 34 - T * 6 + est.r() * 14); return 1; }
    } else if (q.espera > 0) { q.espera -= DT; q.v *= 0.85; q.giro += Math.sin(q.t * 2.1) * DT * 1.3; }
    else if (q.meta < 0 || camina(est, q.meta, 1.7 + T * 0.1)) {
      q.espera = q.meta < 0 ? 0.4 : 0.5 + est.r() * 1.2; q.vueltas = (q.vueltas || 0) + 1;
      const i = est.mapa.casilleros.findIndex((o, n) => h2(o.fx - q.x, o.fz - q.z) < 0.9 && !(q.revisados || []).includes(n));
      if (i >= 0) { q.cas = i; q.oido = 3 + est.r() * 1.6; q.oyendo = 0; q.espera = 0; q.forza = est.usos[i] > 2 && !tranq && est.r() < 0.6 ? 1 : 0; est.ev.push(["escucha", i]); q.meta = -1; return 2; }
      const cas = est.mapa.casilleros.map((o, n) => [h2(o.fx - q.x, o.fz - q.z), n]).filter(o => o[0] < 9 && !(q.revisados || []).includes(o[1])).sort((a, b) => a[0] - b[0])[0];
      if (cas && est.r() < 0.62) { const o = est.mapa.casilleros[cas[1]]; q.meta = M.cerca(est.libreInq, Math.floor(o.fx / CEL), Math.floor(o.fz / CEL), 4); }
      else q.meta = vecina(est, q.x, q.z, 3, 9);
    }
    return 0;
  }
  // Lo que las otras criaturas (farolero.js, banista.js) usan del motor.
  const H = { M, K, DT, h2, lim, celda, suave, pon, activos, camina, manda, lejano, cercaDe: (...a) => cercaDe(...a), aDistancia: (...a) => aDistancia(...a), vecina: (...a) => vecina(...a), retira: (...a) => retira(...a), atrapa: (...a) => atrapa(...a), animo: p => animo(p), pisa: (...a) => pisa(...a), seVen, loMira, camino, buscar, cazar, tapa, nube, cuantaAgua, alturaAgua, hondoEn, claridad, senuelo, mueve, Fuego, estallo: (...a) => estallo(...a), propio };

  function pasoInquilino(est) {
    const otro = [0, 0, Farolero, Banista, Botones, Animador, Hospital, Nieve, Super][est.nivel]; if (otro) return otro.paso(est, H);
    const q = est.inq, D = est.dir, T = est.tab[0] + est.tab[1] + est.tab[2], tranq = est.op.tranquilo ? 1 : 0;
    const ox = q.x, oz = q.z;
    q.t += DT;
    const vivos = activos(est);
    if (q.est === "atrapa") { if (q.t > 2.7) { retira(est, est.varios ? 24 - T * 4 : 45 - T * 6); } return; }
    if (!vivos.length) { q.v = 0; return; }

    // El más cercano a pie
    let j = vivos[0], dc = 1e9;
    for (const p of vivos) { const d = camino(est, p); if (d < dc) { dc = d; j = p; } }
    const cerca = dc, k = est.jug.indexOf(j);
    q.cerca = cerca;

    /* --- oír --- */
    if (q.est !== "persigue" && q.est !== "asoma") {
      const oye = (x, z, radio, que, d) => {
        if (d > radio * (tranq ? 0.75 : 1)) return;
        const e = que === "corte" ? 1.5 : d * 0.16;
        q.sosp = { x: x + (est.r() - 0.5) * 2 * e, z: z + (est.r() - 0.5) * 2 * e, que, t: est.t };
        if (q.est !== "investiga") { est.ev.push(["oyo", q.x, q.z, d]); pon(q, "investiga"); q.duda = que === "corte" ? 2.6 : 0.7; } else if (que !== "paso") q.duda = 0;
      };
      if (!(D.calma > 0 && q.est === "lejos")) for (const p of vivos) {
        // En calma no te oye. Acechando, tus pasos ya los conoce: solo lo llama que corras.
        if (p.ruido && !(q.est === "acecha" && p.modo < 3)) { const d = camino(est, p); if (d < p.ruido && est.paso % 12 === 0) oye(p.x, p.z, p.ruido, "paso", d); }
      }
      for (const n of est.ruidos) {
        const c = M.cerca(est.libreInq, Math.floor(n.x / CEL), Math.floor(n.z / CEL), 6); if (c < 0) continue;
        const d = j.dist && camino(est, j) < 98 ? h2(n.x - j.x, n.z - j.z) + camino(est, j) : 99;
        if (n.que !== "corte" && !(D.calma > 0 && q.est === "lejos")) oye(n.x, n.z, n.radio, n.que, d);
      }
    } else if (q.est === "persigue") for (const n of est.ruidos) if (n.que === "jadeo" || (n.que === "lata" && q.pierde > 0.6)) q.sosp = { x: n.x, z: n.z, que: n.que, t: est.t };

    /* --- cortar un tablero lo llama siempre, pero da tiempo a irse --- */
    if (D.corte > 0) {
      D.corte -= DT;
      if (D.corte <= 0 && q.est !== "persigue") {
        D.calma = 0; q.fuera = false;
        // Parte desde lejos: a entre 20 y 34 metros caminando.
        if (cerca > 34 || cerca < 14) { const c = aDistancia(est, j, 21, 33); if (c >= 0) manda(est, c); }
        q.sosp = { x: D.donde.x, z: D.donde.z, que: "corte", t: est.t }; pon(q, "investiga"); q.duda = 0.4;
        est.ev.push(["llamado", q.x, q.z]);
      }
    }

    /* --- ver --- */
    let alguien = null, sube = 0; q.ciego = Math.max(0, (q.ciego || 0) - DT); q.desl = Math.max(0, (q.desl || 0) - DT);
    if (q.est !== "lejos" || D.calma <= 0) for (const p of vivos) {
      if (p.dentro >= 0) continue;
      const dx = p.x - q.x, dz = p.z - q.z, d = h2(dx, dz);
      if (d > 20 || !seVen(est, q.x, q.z, p.x, p.z)) continue;
      const frente = (dx * -Math.sin(q.giro) + dz * -Math.cos(q.giro)) / (d || 1);
      if (frente < (q.est === "persigue" ? -0.3 : 0.25) && d > 1.6) continue;
      if (est.paso % 10 === 0 || p.claro === undefined) p.claro = claridad(est, p.x, p.z);
      const alcance = p.linterna ? 19 : (3.2 + 13 * p.claro) * (p.agachado ? 0.66 : 1) * (p.suave ? 0.6 : 1);
      if (d > alcance * (tranq ? 0.8 : 1)) continue;
      const v = (1.15 - d / alcance) * (p.modo === 0 ? 1.1 : p.modo === 1 ? 1.2 : 2.1) * (d < 3 ? 2.4 : 1);
      if (v > sube) { sube = v; alguien = p; }
    }
    if (alguien) { q.ve = Math.min(1, q.ve + sube * DT * (q.est === "persigue" ? 6 : tranq ? 0.7 : 1)); q.ultimo = { x: alguien.x, z: alguien.z, vx: alguien.vx, vz: alguien.vz, t: est.t, k: est.jug.indexOf(alguien) }; alguien.vistoT = 0; }
    else q.ve = Math.max(0, q.ve - DT * 0.5);
    for (const p of vivos) p.vistoT += DT;

    /* --- atrapar --- */
    if (q.est === "persigue" || q.est === "investiga" || q.est === "busca") for (const p of vivos) {
      if (p.dentro < 0 && h2(p.x - q.x, p.z - q.z) < (q.est === "persigue" ? K.alcance : 1) && seVen(est, q.x, q.z, p.x, p.z)) { atrapa(est, p, p.tras > 0 && p.trasQ > 0 ? "casillero" : q.est === "persigue" ? "alcanza" : "roza"); return; }
    }

    const persigue = p => {
      if (q.est === "persigue") return;
      pon(q, "persigue"); q.quien = est.jug.indexOf(p); q.pierde = 0; q.luz = 0; animo(p); D.persecuciones++; q.ve = 1;
      est.ev.push(["ve", q.quien, q.x, q.z]);
    };

    switch (q.est) {
      case "lejos": { // descanso: camina por otra parte y no molesta
        D.calma -= DT;
        if (q.meta < 0 || camina(est, q.meta, K.ronda)) q.meta = lejano(est, 30);
        if (cerca < 20 && D.calma > 0) { const c = lejano(est, 34); if (!loMira(est, j, q.x, q.z, 0.3) && c !== null && est.jug.every(p => !seVen(est, p.x, p.z, (c % N) * CEL, (c / N | 0) * CEL))) { manda(est, c); q.meta = -1; } }
        if (D.calma <= 0) {
          q.fuera = false;
          const c = aDistancia(est, j, 17, 26); if (c >= 0 && (cerca > 28 || cerca < 12)) manda(est, c);
          pon(q, D.acechos++ < 1 || est.r() < 0.7 ? "acecha" : "ronda"); q.meta = -1; q.vueltas = 0;
        }
        break;
      }
      case "ronda": { // pasea por salas cercanas al jugador, sin saber dónde está
        if (q.espera > 0) { q.espera -= DT; q.v *= 0.85; q.giro += Math.sin(q.t * 1.7) * DT * 0.7; }
        else if (q.meta < 0 || camina(est, q.meta, K.ronda)) { q.espera = q.meta < 0 ? 0 : 1.2 + est.r() * 2; q.meta = cercaDe(est, j, 5, 15); q.vueltas = (q.vueltas || 0) + 1; }
        if (q.ve > 0.75) persigue(alguien || j);
        else if (q.vueltas > 6) { pon(q, "acecha"); q.vueltas = 0; }
        break;
      }
      case "acecha": { // camina cuando caminas
        const mueve = j.modo > 0 && j.dentro < 0, ideal = 8.5 - T * 0.9, vista = loMira(est, j, q.x, q.z);
        if (mueve) { q.sigue = 0.34; q.para = 1; }
        else if (q.sigue > 0) { q.sigue -= DT; if (q.sigue <= 0 && q.para) { q.para = 0; if (cerca < 15) { q.demas = 0.42; } } }
        if (q.demas > 0) { // el paso de más
          q.demas -= DT;
          if (q.demas <= 0) { q.demas = 0; est.ev.push(["demas", q.x, q.z, cerca]); if (cerca > 3.4) { camina(est, j.distC, 1.6); q.x += (q.rx - q.x) * 0.05; q.z += (q.rz - q.z) * 0.05; } }
          q.v *= 0.8;
        } else if (q.sigue > 0 && cerca > ideal) camina(est, j.distC, lim(j.v * 1.06 + (cerca - ideal) * 0.12, 0, 3.1));
        else q.v *= 0.8;
        if (vista) { q.mirado = (q.mirado || 0) + DT; } else q.mirado = Math.max(0, (q.mirado || 0) - DT * 0.5);
        if (q.mirado > 0.55 || (vista && cerca < 4)) {
          q.mirado = 0; est.ev.push(["visto", q.x, q.z, cerca]);
          if (est.r() < 0.12 + T * 0.24 + (cerca < 5 ? 0.35 : 0) - tranq * 0.15) persigue(j); else { pon(q, "retira"); q.meta = -1; }
        } else if (q.ve > 0.9 && !vista && cerca < 6 && est.r() < DT * (0.10 + 0.14 * T)) persigue(j);
        else if (q.t > 55 - T * 8) { if (est.r() < 0.35 + T * 0.18) { q.sosp = { x: j.x, z: j.z, que: "paso", t: est.t }; pon(q, "investiga"); q.duda = 0; } else retira(est, 22 - T * 4); }
        break;
      }
      case "retira": { // se mete por donde no lo ves
        if (q.t < 0.35) { q.v *= 0.7; break; }
        if (q.meta < 0) q.meta = escondrijo(est, j);
        if (camina(est, q.meta, 3.4) || (q.t > 2 && !loMira(est, j, q.x, q.z, 0.1)) || q.t > 7) { if (!loMira(est, j, q.x, q.z, 0.1)) retira(est, 16 + est.r() * 14 - T * 4); else q.meta = -1; }
        if (cerca < 2.4) persigue(j);
        break;
      }
      case "asoma": { // se deja ver un momento, lejos, a medio cuerpo
        const m = loMira(est, j, q.x, q.z, 0.8);
        if (q.t < 0.8) { q.x += (q.hx - q.x) * 0.05; q.z += (q.hz - q.z) * 0.05; }
        q.giro = Math.atan2(q.x - j.x, q.z - j.z); q.v = 0;
        if (m) q.mirado = (q.mirado || 0) + DT;
        if (q.mirado > 0.8 || q.t > 14 || cerca < 6) {
          if (q.mirado > 0.3 && !q.vuelve) est.ev.push(["visto", q.x, q.z, cerca]);
          q.vuelve = (q.vuelve || 0) + DT; q.x += (q.px - q.x) * 0.09; q.z += (q.pz - q.z) * 0.09;
          if (q.vuelve > 0.9) { q.vuelve = 0; q.mirado = 0; retira(est, 14 + est.r() * 16); }
        }
        break;
      }
      case "investiga": {
        if (q.duda > 0) { q.duda -= DT; q.v *= 0.85; if (q.sosp) { let g = Math.atan2(q.x - q.sosp.x, q.z - q.sosp.z) - q.giro; g = Math.atan2(Math.sin(g), Math.cos(g)); q.giro += lim(g, -DT * 2.4, DT * 2.4); } }
        else if (q.sosp) {
          const c = M.cerca(est.libreInq, Math.floor(q.sosp.x / CEL), Math.floor(q.sosp.z / CEL), 12);
          if (camina(est, c, q.sosp.que === "corte" ? 2.9 : K.investiga + T * 0.12)) { q.sosp = null; pon(q, "busca"); q.meta = -1; q.vueltas = 0; }
        } else { pon(q, "busca"); q.meta = -1; q.vueltas = 0; }
        if (q.ve > 0.55) persigue(alguien || j);
        else if (q.t > 26) { pon(q, "busca"); q.vueltas = 0; }
        break;
      }
      case "persigue": if (cazar(est, vivos, alguien, cerca, T, tranq)) return; break;
      case "busca": {
        const h = buscar(est, vivos, T, tranq); if (h === 1) return; if (h === 2) break;
        if (q.ve > 0.5) persigue(alguien || j);
        else if (q.vueltas > 5 + T && !(q.oido > 0)) { q.revisados = []; retira(est, 40 - T * 7 + est.r() * 14); }
        break;
      }
    }

    /* --- el director: cuándo asomarse --- */
    D.proximoAsomo -= DT;
    if (D.proximoAsomo <= 0 && (q.est === "lejos" || (q.est === "ronda" && cerca > 14)) && est.paso % 15 === 0 && !est.op.sinAsomos) {
      const a = asomo(est, j);
      if (a) {
        q.px = a.x; q.pz = a.z; q.hx = a.hx; q.hz = a.hz; q.x = a.x; q.z = a.z; q.campoC = -2; q.mirado = 0; q.vuelve = 0; q.fuera = false;
        pon(q, "asoma"); D.asomos++; D.proximoAsomo = 100 + est.r() * 90; est.ev.push(["asoma", a.hx, a.hz]);
      }
    }

    pisa(est, ox, oz);
  }

  function pisa(est, ox, oz) {
    const q = est.inq, m = h2(q.x - ox, q.z - oz);
    if (m < 0.4 && !q.fuera) {
      q.pie += m / (q.est === "persigue" ? 1.35 : 0.92);
      if (q.pie >= 1) { q.pie -= 1; est.ev.push(["pisa", q.x, q.z, q.v, q.est === "persigue" ? 1 : 0, q.cerca]); }
    }
    q.anda = m / DT;
  }

  // Lo que siente quien mira esta pantalla: qué tan cerca lo tiene.
  function siente(est) {
    const q = est.inq, D = est.dir, j = est.jug[est.yo]; let cerca = q.cerca;
    if (est.varios) { cerca = j.vivo && !j.fuera ? camino(est, j) : 99; q.cerca = cerca; }
    const pel = !j.vivo || j.fuera || est.hotel && est.hotel.libre ? 0 : q.est === "persigue" && (!est.varios || q.quien === est.yo || cerca < 9) ? 1 : q.fuera ? 0 : lim(1.15 - cerca / 13, 0, 0.85) * (q.est === "busca" || q.est === "investiga" ? 1 : 0.8);
    D.tension += (pel - D.tension) * DT * (pel > D.tension ? 1.6 : 0.22);
  }

  // Quien no dirige: el Inquilino llega por la red.
  function sigueInquilino(est) {
    const q = est.inq, r = q.red, ox = q.x, oz = q.z; q.t += DT; q.oido = Math.max(0, (q.oido || 0) - DT); if (!r) return;
    const a = Math.min(0.25, est.t - r.t), tx = r.x + r.vx * a, tz = r.z + r.vz * a, d = h2(tx - q.x, tz - q.z), f = 1 - Math.exp(-DT * 11);
    if (d > 2.5) { q.x = tx; q.z = tz; } else { q.x += (tx - q.x) * f; q.z += (tz - q.z) * f; }
    q.giro += Math.atan2(Math.sin(r.giro - q.giro), Math.cos(r.giro - q.giro)) * f; q.v = h2(r.vx, r.vz); pisa(est, ox, oz);
  }

  function retira(est, calma) { const q = est.inq; pon(q, "lejos"); q.meta = -1; q.ve = 0; q.sosp = null; q.fuera = true; q.sabe = 0; q.toca = 0; q.oido = 0; q.espera = 0; est.dir.calma = Math.max(8, calma * (est.op.tranquilo ? 1.4 : 1)); est.ev.push(["seva"]); }

  function animo(p) { p.aire = Math.min(1, p.aire + 0.35); p.ahogo = 0; } // el susto da piernas
  function cae(p, como, vidas) { p.deCas = p.dentro >= 0 ? p.dentro : p.tras > 0 ? p.trasI : -1; p.tras = 0; p.lanz = 0; p.vidas = vidas; p.caido = 2.7; p.haz = 0; Hotel.devuelve(p); p.como = como; p.dentro = -1; p.aguanta = 0; }
  function atrapa(est, p, como) {
    const q = est.inq, k = est.jug.indexOf(p); est.dir.corte = 0;
    if (p.dentro >= 0) { const o = est.mapa.casilleros[p.dentro]; p.x = o.x; p.z = o.z; }
    Fuego.cae(est, k); cae(p, como, p.vidas - 1);
    pon(q, "atrapa"); q.v = 0; q.giro = Math.atan2(q.x - p.x, q.z - p.z); q.sabe = 0; q.oido = 0;
    est.baja.forEach((v, i) => { if (!est.tab[i]) est.baja[i] = 0; });
    est.ev.push(["atrapa", k, como, p.vidas]);
  }

  // Celdas útiles, según lo que se camina desde el jugador.
  function aDistancia(est, j, a, b) {
    for (let n = 0; n < 260; n++) {
      const c = (est.r() * N * N) | 0;
      if (!est.libreInq[c] || !j.dist) continue;
      const d = j.dist[c] * CEL; if (d < a || d > b) continue;
      const x = (c % N + 0.5) * CEL, z = ((c / N | 0) + 0.5) * CEL;
      if (est.jug.some(p => p.vivo && seVen(est, p.x, p.z, x, z))) continue;
      return c;
    }
    return -1;
  }
  function cercaDe(est, j, a, b) { const c = aDistancia(est, j, a, b); return c >= 0 ? c : lejano(est, 12); }
  function vecina(est, x, z, a, b) {
    for (let n = 0; n < 60; n++) {
      const t = est.r() * 6.283, d = a + est.r() * (b - a), c = M.cerca(est.libreInq, Math.floor((x + Math.sin(t) * d) / CEL), Math.floor((z + Math.cos(t) * d) / CEL), 3);
      if (c >= 0) return c;
    }
    return -1;
  }
  function escondrijo(est, j) {
    let mejor = -1, mv = 1e9;
    for (let n = 0; n < 70; n++) {
      const c = vecina(est, est.inq.x, est.inq.z, 1.5, 9); if (c < 0) continue;
      const x = (c % N + 0.5) * CEL, z = ((c / N | 0) + 0.5) * CEL;
      if (M.ve(est.mapa.s, j.x, j.z, x, z)) continue;
      const v = h2(x - est.inq.x, z - est.inq.z) - 0.7 * h2(x - j.x, z - j.z);
      if (v < mv) { mv = v; mejor = c; }
    }
    return mejor;
  }
  function asomo(est, j) {
    if (j.dentro >= 0 || j.haz) return null;
    for (let n = 0; n < 50; n++) {
      const a = j.giro + (est.r() - 0.5) * 1.1, dx = -Math.sin(a), dz = -Math.cos(a), l = M.rayo(est.mapa.s, j.x, j.z, dx, dz, 21);
      if (l < 10.5) continue;
      const d = 10 + est.r() * (Math.min(l, 19) - 10.3), x = j.x + dx * d, z = j.z + dz * d;
      if (!est.libreInq[celda(x, z)] || puertaEntre(est, j.x, j.z, x, z)) continue;
      for (let i = 0; i < 8; i++) {
        const t = i * Math.PI / 4, ex = x + Math.sin(t) * 0.75, ez = z + Math.cos(t) * 0.75;
        if (!est.libreInq[celda(ex, ez)] || seVen(est, j.x, j.z, ex, ez)) continue;
        // Detrás de la esquina no asoma ni un hombro.
        const px = -dz * 0.3, pz = dx * 0.3, hx = ex + Math.sin(t) * 0.3, hz = ez + Math.cos(t) * 0.3;
        if (M.ve(est.mapa.s, j.x, j.z, ex + px, ez + pz) || M.ve(est.mapa.s, j.x, j.z, ex - px, ez - pz)) continue;
        void hx; void hz;
        return { x: ex, z: ez, hx: x, hz: z };
      }
    }
    return null;
  }

  return { Fila, Fuego, propio, quienAbre, hastaDe, puedeAbrir, crea, paso, aplica, despierta, jugador, claridad, objetivo, seVen, camino, SUCESOS, hojaCas, haciaFuera, nube, tapa, cuantaAgua, alturaAgua, Piscinas, K, DT, VERSION, celda, H };
});
