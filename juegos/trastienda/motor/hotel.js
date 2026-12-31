/* TRASTIENDA · nivel 4, el hotel: quién era el Botones.
   Aquí no se activa nada: se investiga. El Botones fue un huésped. En el mesón
   está el libro con los ocho posibles, y cada pista dice un rasgo suyo. Cuando
   sabes cuál es, descuelgas su retrato y se lo muestras a la cara. Si aciertas,
   se acuerda de quién es, deja de cazar y te lleva al ascensor. Si no, se ofende.

   Los rasgos son cinco, de a dos valores (`ras`: [pelo cano, bigote, lentes,
   humita, clavel rojo], 0 o 1), y las pistas también, una por rasgo. Cada
   sospechoso difiere del Botones en DOS rasgos, y cada uno en una pareja
   distinta: con cuatro pistas, sean cuales sean, queda uno solo; con tres suelen
   quedar dos. Sobra una pista: se puede evitar la que más asuste.

   Las pistas (`pis`): 0 el libro, 1 y 2 sus maletas (con un botón cosido), 3 lo
   que rayó dentro de un ropero, 4 él mismo, mirado de cerca. Forman un rastro:
   el libro dice el cuarto, el ropero la primera maleta y esa la segunda. */
(function (raiz, fabrica) {
  if (typeof module === "object" && module.exports) module.exports = fabrica();
  else raiz.TrastiendaHotel = fabrica();
})(typeof self !== "undefined" ? self : this, function () {
  "use strict";
  const APELLIDOS = ["Baeza", "Rivadeneira", "Urrutia", "Olmedo", "Larraguibel", "Quintana", "Montero", "Sanhueza", "Iturra", "Echaurren", "Poblete", "Undurraga", "Carvallo", "Barrientos", "Santelices", "Mardones"];
  const MESON = [0.85, 0.28, 1.08]; // medio ancho, medio fondo y alto del mostrador
  const DURA = { examina: 1.2, muestra: 1.4 }; // lo que hay que sostenerle la mirada
  const CERCA = 3.1, FURIA = 2.6; // a qué distancia se le ve bien; cuánto dura la oscuridad si te equivocas
  const numero = k => 401 + k * 3;

  /* ---------- el plano: se agrega a uno que ya se puede ganar ---------- */
  function prepara(m, M, semilla) {
    const { CEL, N, GIROS } = M, r = M.azar((semilla ^ 0x2c0be1) >>> 0), s = m.s, en = (x, z) => { const i = Math.floor(x / CEL), j = Math.floor(z / CEL); return i < 0 || j < 0 || i >= N || j >= N ? 1 : s[j * N + i]; };
    const salaEn = (x, z) => m.salas[m.deSala[Math.floor(z / 0.6) * m.NT + Math.floor(x / 0.6)]], celda = (x, z, k) => M.cerca(m.libre, Math.floor(x / CEL), Math.floor(z / CEL), k || 4), centro = c => [(c % N + 0.5) * CEL, ((c / N | 0) + 0.5) * CEL];
    const h = m.hotel = { num: {}, placas: [] };

    // Números de las piezas: una chapa al lado de cada puerta que da a un pasillo.
    let n = 0;
    for (const v of m.vanos) for (const sg of [-1, 1]) {
      const nx = v.eje === 0 ? sg : 0, nz = v.eje === 0 ? 0 : sg, af = salaEn(v.x + nx * 0.5, v.z + nz * 0.5), ad = salaEn(v.x - nx * 0.5, v.z - nz * 0.5); if (!af || !ad || !af.pasillo || ad.pasillo || n >= 64 && h.num[ad.i] === undefined) continue;
      for (const l of [0.8, -0.8]) { const x = v.x + nz * l, z = v.z + nx * l; if (en(x, z) !== 1 || en(x + nx * 0.2, z + nz * 0.2) || en(x + nx * 0.2 + nz * 0.1 * Math.sign(l), z + nz * 0.2 + nx * 0.1 * Math.sign(l))) continue; if (h.num[ad.i] === undefined) h.num[ad.i] = n++; h.placas.push({ x, z, nx, nz, k: h.num[ad.i] }); break; }
    }

    /* El mesón de recepción, y despertar frente a él. Va contra un muro de una pieza ancha; tapar un paso lo descarta. */
    const sitios = [];
    for (const q of m.salas) {
      if (q.pasillo || q.c < 0 || q.w < 6 || q.h < 6) continue;
      for (let g = 0; g < 4; g++) { const G = GIROS[g], L = g % 2 ? q.h : q.w; for (let t = 2; t <= L - 2; t++) {
        const x = g % 2 ? (g === 1 ? q.x * 0.6 + CEL : (q.x + q.w) * 0.6) + G[0] * (MESON[1] + 0.02) : (q.x + t) * 0.6 + 0.1, z = g % 2 ? (q.z + t) * 0.6 + 0.1 : (g === 0 ? q.z * 0.6 + CEL : (q.z + q.h) * 0.6) + G[1] * (MESON[1] + 0.02);
        sitios.push({ q, g, x, z, v: (q.salon ? 0 : 6) + r() * 4 });
      } }
    }
    sitios.sort((a, b) => a.v - b.v);
    const LADO = g => [GIROS[g][1], -GIROS[g][0]], pega = (x, z, hx, hz, e) => m.muebles.some(q => Math.abs(q.x - x) < q.hx + hx + e && Math.abs(q.z - z) < q.hz + hz + e);
    let vale = null, intentos = 0;
    for (const o of sitios) {
      if (vale || intentos > 14) break; const G = GIROS[o.g], D = LADO(o.g), hx = o.g % 2 ? MESON[1] : MESON[0], hz = o.g % 2 ? MESON[0] : MESON[1]; let bien = !pega(o.x, o.z, hx, hz, 0.05);
      for (let a = -5; a <= 5 && bien; a++) { const px = o.x + D[0] * a * 0.17, pz = o.z + D[1] * a * 0.17; if (en(px - G[0] * (MESON[1] + 0.12), pz - G[1] * (MESON[1] + 0.12)) !== 1) bien = false; for (let b = -1; b < 6 && bien; b++) if (en(px + G[0] * b * 0.2, pz + G[1] * b * 0.2)) bien = false; }
      if (!bien || pega(o.x + G[0] * 0.8, o.z + G[1] * 0.8, 0.5, 0.5, 0) || [m.fono, ...m.sueltos].some(p => p && Math.abs(p.x - o.x) < hx + 0.25 && Math.abs(p.z - o.z) < hz + 0.25)) continue;
      const mueble = { t: "meson", x: o.x, z: o.z, g: o.g, hx, hz, h: MESON[2], v: 0.4 }; m.muebles.push(mueble); intentos++;
      const libre = M.camina(s, m.muebles, 2), fx = o.x + G[0] * 0.75, fz = o.z + G[1] * 0.75, c0 = M.cerca(libre, Math.floor(fx / CEL), Math.floor(fz / CEL), 3), d = c0 >= 0 ? M.distancias(libre, c0) : null, llega = (x, z) => { const c = M.cerca(libre, Math.floor(x / CEL), Math.floor(z / CEL), 4); return c >= 0 && d[c] >= 0 ? d[c] * CEL : -1; };
      if (d && llega(m.salida.x + GIROS[m.salida.g][0] * 0.7, m.salida.z + GIROS[m.salida.g][1] * 0.7) > 18 && [...m.casilleros, ...m.cajones].every(p => llega(p.fx, p.fz) >= 0) && m.sueltos.every(p => llega(p.x, p.z) >= 0) && m.salas.every(q => q.c < 0 || llega(...centro(q.c)) >= 0)) {
        // Se despierta mirando el mesón, con el papel a medio camino y bajo una lámpara que funcione.
        const luces = m.tubos.filter(t => t.vive && Math.hypot(t.x - fx, t.z - fz) < 5), P = []; for (let j = o.q.z * 3 + 2; j < (o.q.z + o.q.h) * 3; j++) for (let i = o.q.x * 3 + 2; i < (o.q.x + o.q.w) * 3; i++) if (libre[j * N + i]) { const x = (i + 0.5) * CEL, z = (j + 0.5) * CEL, w = Math.hypot(x - o.x, z - o.z), f = ((x - o.x) * G[0] + (z - o.z) * G[1]) / w; if (w > 2.5 && w < 3.7 && f > 0.5) P.push([x, z, w - f * 2 + r() * 0.3]); }
        P.sort((a, b) => a[2] - b[2]);
        for (const [x, z] of P) {
          const w = Math.hypot(x - o.x, z - o.z), px = x + (o.x - x) / w * 1.45, pz = z + (o.z - z) / w * 1.45, c = Math.floor(pz / CEL) * N + Math.floor(px / CEL); if (!libre[c] || !M.ve(s, x, z, o.x + G[0] * 0.5, o.z + G[1] * 0.5) || !luces.some(t => (t.x - px) ** 2 + (t.z - pz) ** 2 < 5 && M.ve(s, px, pz, t.x, t.z)) || m.sueltos.some(p => p.n !== 30 && (p.x - px) ** 2 + (p.z - pz) ** 2 < 0.35)) continue;
          vale = { ...o, fx, fz, d, x0: x, z0: z, px, pz, giro: Math.atan2(x - o.x, z - o.z) }; m.libre = libre; break;
        }
      }
      if (!vale) m.muebles.pop();
    }
    if (!vale) return false;
    h.libro = { x: vale.x, z: vale.z, g: vale.g, fx: vale.fx, fz: vale.fz }; m.inicio = { x: vale.x0, z: vale.z0, giro: vale.giro, sala: vale.q.i };
    { const p = m.sueltos.find(o => o.t === "nota" && o.n === 30); p.x = vale.px; p.z = vale.pz; p.g = vale.giro; }
    const lejos = (x, z) => { const c = celda(x, z); return c >= 0 && vale.d[c] >= 0 ? vale.d[c] * CEL : 1e9; };

    /* Los ocho retratos, repartidos por los muros. */
    const muros = [];
    for (let j = 3; j < N - 3; j++) for (let i = 3; i < N - 3; i++) for (let g = 0; g < 4; g++) {
      const G = GIROS[g], D = [Math.abs(G[1]), Math.abs(G[0])]; if (s[j * N + i] || s[(j - G[1]) * N + i - G[0]] !== 1 || (i * 7 + j * 13) % 3) continue; let bien = true;
      for (let a = -3; a <= 3 && bien; a++) { const x = i + D[0] * a, z = j + D[1] * a; if (s[(z - G[1]) * N + x - G[0]] !== 1) bien = false; for (let b = 0; b < 4 && bien; b++) if (s[(z + G[1] * b) * N + x + G[0] * b]) bien = false; }
      if (!bien) continue; const x = g % 2 ? (g === 1 ? i : i + 1) * CEL : (i + 0.5) * CEL, z = g % 2 ? (j + 0.5) * CEL : (g === 0 ? j : j + 1) * CEL, fx = x + G[0] * 0.75, fz = z + G[1] * 0.75; if (!m.libre[Math.floor(fz / CEL) * N + Math.floor(fx / CEL)]) continue;
      const d = lejos(fx, fz); if (d < 5 || d > 46 || h.placas.some(p => (p.x - x) ** 2 + (p.z - z) ** 2 < 0.5) || m.puertas.some(p => (p.x - x) ** 2 + (p.z - z) ** 2 < 1.7) || m.muebles.some(q => Math.abs(q.x - x) < q.hx + 0.4 && Math.abs(q.z - z) < q.hz + 0.4)) continue;
      const luz = m.tubos.some(t => t.vive && (t.x - fx) ** 2 + (t.z - fz) ** 2 < 5 && M.ve(s, fx, fz, t.x, t.z)); muros.push({ x, z, g, fx, fz, v: r() + (luz ? 0 : 0.6) + (salaEn(fx, fz) && salaEn(fx, fz).pasillo ? 0 : 0.25) });
    }
    muros.sort((a, b) => a.v - b.v); let col = [];
    for (let sep = 9; sep > 3.5 && col.length < 8; sep -= 1) { col = []; for (const o of muros) { if (col.length < 8 && !col.some(p => (p.x - o.x) ** 2 + (p.z - o.z) ** 2 < sep * sep)) col.push(o); } }
    if (col.length < 8) return false;

    /* El ropero de su cuarto y sus dos maletas, cada vez más lejos. */
    const cas = m.casilleros.map((o, i) => ({ i, q: salaEn(o.x, o.z), d: lejos(o.fx, o.fz) })).filter(o => o.q && h.num[o.q.i] !== undefined && h.num[o.q.i] !== 7 && o.d > 8 && o.d < 38 && o.q.i !== vale.q.i), E = cas.length ? r.uno(cas) : null; if (!E) return false; // la 7 tiene el número al revés
    const nom = (x, z) => { const q = salaEn(x, z); if (q && h.num[q.i] !== undefined) return { n: h.num[q.i], en: 1 }; let b = null, bd = 1e9; for (const p of h.placas) { const d = (p.x - x) ** 2 + (p.z - z) ** 2; if (d < bd) { bd = d; b = p; } } return { n: b.k, en: 0 }; };
    const caj = m.cajones.map((o, i) => ({ i, q: salaEn(o.x, o.z), d: lejos(o.fx, o.fz) })).filter(o => o.d > 7 && o.d < 44 && o.q && o.q.i !== E.q.i && o.q.i !== vale.q.i && m.cajones[o.i].m); r.baraja(caj);
    let A = null, B = null; for (const a of caj) { for (const b of caj) if (a !== b && a.q !== b.q && Math.hypot(m.cajones[a.i].x - m.cajones[b.i].x, m.cajones[a.i].z - m.cajones[b.i].z) > 9 && nom(m.cajones[a.i].x, m.cajones[a.i].z).n !== nom(m.cajones[b.i].x, m.cajones[b.i].z).n) { A = a; B = b; break; } if (A) break; }
    if (!A) return false;
    for (const o of m.cajones) if (o.que === "fusible") o.que = "";
    const da = (o, que) => { if (o.que && o.que !== que) { const v = m.cajones.find(c => !c.que && c !== m.cajones[A.i] && c !== m.cajones[B.i]); if (v) v.que = o.que; } o.que = que; o.boton = 1; };
    da(m.cajones[A.i], "pista"); da(m.cajones[B.i], "pista"); m.faltan = [0, 0, 0];
    h.maletas = [A.i, B.i]; h.cas = E.i; h.lugar = [null, nom(m.cajones[A.i].x, m.cajones[A.i].z), nom(m.cajones[B.i].x, m.cajones[B.i].z), { n: h.num[E.q.i], en: 1 }];
    // Los dos planos que dibujó Nora llevan a las maletas.
    m.sueltos.forEach(o => { if (o.t === "plano") { const c = m.cajones[h.maletas[o.n - 100]]; o.meta = { x: c.x, z: c.z, g: c.g, fx: c.fx, fz: c.fz }; } });

    /* Quién es quién. */
    const el = [0, 0, 0, 0, 0].map(() => (r() < 0.5 ? 1 : 0)); let pares;
    do { pares = []; for (let a = 0; a < 5; a++) for (let b = a + 1; b < 5; b++) pares.push([a, b]); r.baraja(pares); pares.length = 7; } while ([0, 1, 2, 3, 4].some(t => pares.filter(p => p.includes(t)).length < 2));
    const gente = r.baraja([el, ...pares.map(p => el.map((v, t) => (p.includes(t) ? 1 - v : v)))]), nombres = r.baraja(APELLIDOS.slice());
    h.culpa = gente.indexOf(el); h.cuadros = col.map((o, i) => ({ x: o.x, z: o.z, g: o.g, fx: o.fx, fz: o.fz, ap: nombres[i], ras: gente[i] }));
    // Qué rasgo cuenta cada pista. El que lleva puesto (4) tiene que poder verse en el uniforme: la humita o el clavel.
    const suyo = r() < 0.5 ? 3 : 4; h.orden = [...r.baraja([0, 1, 2, 3, 4].filter(t => t !== suyo)), suyo];
    m.ductos = []; // los caños del techo llevaban a los relojes, y a los relojes ya no hay que ir
    return true;
  }

  /* ---------- la partida ---------- */
  const empieza = est => { est.hotel = { pis: [0, 0, 0, 0, 0], cua: est.mapa.hotel.cuadros.map(() => 0), fallos: 0, furia: 0, libre: 0, llama: 0 }; for (const j of est.jug) j.cua = -1; };
  const cuantas = est => est.hotel.pis.reduce((a, b) => a + b, 0);
  // A quiénes apuntan todavía las pistas que se tienen (y los retratos que ya se mostraron en vano).
  const quedan = est => { const H = est.mapa.hotel, h = est.hotel, el = H.cuadros[H.culpa].ras; return H.cuadros.map((_, i) => i).filter(i => h.cua[i] !== 2 && h.pis.every((v, k) => !v || H.cuadros[i].ras[H.orden[k]] === el[H.orden[k]])); };
  const enMano = (est, i) => est.jug.some(p => p.cua === i && p.vivo && !p.fuera && !p.ido);
  // Dónde está lo que falta, si ya se sabe: el libro dice el cuarto (3), el ropero la primera maleta (1), y esa la segunda (2).
  const sabe = (est, k) => { const p = est.hotel.pis; return k === 0 || k === 4 ? !!(p[0] || !k) : k === 3 ? !!p[0] : k === 1 ? !!p[3] : !!p[1]; };

  function objetivo(est, j, prueba) {
    const H = est.mapa.hotel, h = est.hotel, q = est.inq, l = H.libro; if (h.libre) return;
    prueba(h.pis[0] ? "llama" : "libro", 0, l.x, l.z, 1.55, 0.15, { g: l.g });
    H.cuadros.forEach((o, i) => { if (!h.cua[i] && !enMano(est, i)) prueba("retrato", i, o.x, o.z, 1.5, 0.05, { g: o.g }); });
    if (!q.fuera && q.est !== "lejos" && q.est !== "atrapa" && !(est.negro > 0) && (!(est.apagon > 0) || j.linterna) && (j.cua >= 0 || !h.pis[4] && h.pis[0])) prueba(j.cua >= 0 ? "muestra" : "examina", 0, q.x, q.z, CERCA, 0.75, { t: "el" });
  }
  // Lo que se hace con un toque
  function toca(est, j, k, q, i, L) {
    const h = est.hotel;
    if (q === "libro") halla(est, j, k, 0, L);
    else if (q === "retrato") { const antes = j.cua; j.cua = i; est.ev.push(["descuelga", k, i, antes]); }
    else if (q === "llama" && est.t - h.llama > 6) { const e = ["llama", k]; est.ev.push(e); aplica(est, e, L); }
  }
  function hecho(est, j, k, q, L) { if (q === "examina") halla(est, j, k, 4, L); else { const i = j.cua, e = ["muestra", k, i, i === est.mapa.hotel.culpa ? 1 : 0]; if (i < 0) return; est.ev.push(e); aplica(est, e, L); } }
  function halla(est, j, k, i, L) { if (!anota(est, j, i)) return; est.ev.push(["pista", k, i]); avanza(est, k); }
  // Con la segunda y la cuarta pista él viene a ver quién anda en sus cosas (si no se la sacaron mirándolo a él); abrir el libro solo lo pone en camino.
  function anota(est, j, i) { const h = est.hotel; if (h.pis[i]) return false; h.pis[i] = 1; if (est.rol !== "sigue" && !i) est.dir.calma = Math.min(est.dir.calma, 12); if (est.rol !== "sigue" && i > 0 && i < 4 && cuantas(est) % 2 === 0) { est.dir.corte = 3.4; est.dir.donde = { x: j.x, z: j.z }; } return true; }
  /* Mientras más se sabe, más despierta el hotel: los relojes parados echan a andar solos, y cuando dan la hora se va
     la luz. `est.tab` es eso: 1 con dos pistas, 2 con cuatro (un error también suma), 3 cuando él recuerda. */
  function avanza(est, k) {
    const n = cuantas(est), T = Math.min(2, (n > 1 ? 1 : 0) + (n > 3 ? 1 : 0) + (est.hotel.fallos ? 1 : 0));
    while (est.tab[0] + est.tab[1] + est.tab[2] < T) { const i = est.tab.indexOf(0); est.tab[i] = est.baja[i] = 1; est.ev.push(["corte", k, i]); }
  }
  const devuelve = j => { if (j.cua !== undefined) j.cua = -1; }; // el retrato que llevabas ya está colgado otra vez

  // Lo que pasó, dicho por uno mismo o llegado por la red. `undefined`: no es del hotel.
  function aplica(est, e, L) {
    const h = est.hotel, j = est.jug[e[1]], q = est.inq, manda = est.rol !== "sigue";
    switch (e[0]) {
      case "pista": if (!j || !(e[2] >= 0 && e[2] < 5) ) return false; return anota(est, j, e[2]);
      case "descuelga": if (!j || !(e[2] >= 0 && e[2] < 8)) return false; j.cua = e[2]; return true;
      case "llama": if (!j) return false; h.llama = est.t; if (manda && q.est !== "persigue" && q.est !== "atrapa" && !h.libre) { const l = est.mapa.hotel.libro; est.dir.corte = Math.max(est.dir.corte || 0, 1.6); est.dir.donde = { x: l.fx, z: l.fz }; } return true;
      case "muestra": {
        if (!j || !(e[2] >= 0 && e[2] < 8) || h.libre) return false; j.cua = -1;
        if (e[3]) { h.libre = 1; est.tab = [1, 1, 1]; est.baja = [1, 1, 1]; est.negro = 0; est.dir.corte = 0; for (const p of est.jug) p.cua = -1; if (manda) { L.pon(q, "libre"); q.fuera = false; q.v = 0; q.fijo = 0; q.meta = -1; q.bobo = 0; } return true; }
        h.cua[e[2]] = 2; h.fallos++; h.furia = FURIA;
        if (manda && q.est !== "atrapa") { L.pon(q, "acecha"); Object.assign(q, { quien: e[1], tregua: 1.3, harto: 0, irse: 0, fijo: 0, pierde: 0, toques: (q.toques || 0) + 1, sosp: null }); }
        if (!j.ajeno || j === est.jug[est.yo]) avanza(est, e[1]); return true;
      }
    }
    return undefined;
  }
  // El estado entero, por si a alguien se le perdió un suceso (red.js)
  const cuenta = (est, j) => est.hotel.pis.join("") + est.hotel.cua.map(v => (v === 2 ? 1 : 0)).join("") + (est.hotel.libre ? 1 : 0) + (j.cua >= 0 ? j.cua : "-");
  function lee(est, k, w, L) { // devuelve los sucesos que faltaban
    const h = est.hotel, o = []; if (typeof w !== "string" || w.length !== 15) return o; const hace = e => { if (aplica(est, e, L)) o.push(e); };
    for (let i = 0; i < 5; i++) if (w[i] === "1" && !h.pis[i]) hace(["pista", k, i]);
    for (let i = 0; i < 8; i++) if (w[5 + i] === "1" && h.cua[i] !== 2) h.cua[i] = 2;
    if (w[13] === "1" && !h.libre) hace(["muestra", k, est.mapa.hotel.culpa, 1]); if (!h.libre) est.jug[k].cua = w[14] === "-" ? -1 : +w[14]; return o;
  }

  /* ---------- después: ya no caza. Hace una reverencia y te lleva al ascensor ---------- */
  function guia(est, L) {
    const { M, h2 } = L, q = est.inq, s = est.mapa.salida, G = M.GIROS[s.g], ox = q.x, oz = q.z; q.t += L.DT; q.fuera = false; q.ve = 0; const v = L.activos(est); let d = 99, j = null; for (const p of v) { const w = L.camino(est, p); if (w < d) { d = w; j = p; } } q.cerca = d;
    const mira = (x, z) => { const g = Math.atan2(q.x - x, q.z - z) - q.giro; q.giro += L.lim(Math.atan2(Math.sin(g), Math.cos(g)), -L.DT * 4, L.DT * 4); };
    if (q.t < 3 || !j) { q.v = 0; if (j) mira(j.x, j.z); return; }
    const x = s.x + G[0] * 0.7 + G[1] * 1.0, z = s.z + G[1] * 0.7 - G[0] * 1.0, c = M.cerca(est.libreInq, Math.floor(x / M.CEL), Math.floor(z / M.CEL), 6);
    if (h2(q.x - s.x, q.z - s.z) < 1.9 || d > 9) { q.v *= 0.7; mira(j.x, j.z); } // llegó, o te quedaste atrás: espera
    else if (L.camina(est, c, 1.95)) mira(j.x, j.z);
    L.pisa(est, ox, oz);
  }
  return { prepara, empieza, objetivo, toca, hecho, halla, aplica, cuenta, lee, guia, devuelve, quedan, cuantas, enMano, sabe, numero, DURA, CERCA, MESON };
});
