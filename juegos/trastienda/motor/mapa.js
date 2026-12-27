/* TRASTIENDA · el plano de una partida, a partir de una semilla.
   Puro: sin reloj, sin azar del navegador. La misma semilla da el mismo lugar
   en todos los equipos (en una sala solo viaja la semilla).

   La planta es una cuadrícula de celdas de 20 cm: 0 libre, 1 muro, 2 vano con
   dintel (se pasa por debajo de 2,1 m). Los muros van en múltiplos de tres
   celdas, para calzar con las palmetas de 60 cm del cielo raso. */
(function (raiz, fabrica) {
  if (typeof module === "object" && module.exports) module.exports = fabrica(require("./hotel.js"), require("./piscinas.js"));
  else raiz.TrastiendaMapa = fabrica(raiz.TrastiendaHotel, raiz.TrastiendaPiscinas);
})(typeof self !== "undefined" ? self : this, function (Hotel, Piscinas) {
  "use strict";
  const CEL = 0.2, TEJ = 3, NT = 81, N = NT * TEJ + 1, LADO = N * CEL;
  const ALTO = 2.7, DINTEL = 2.1;
  /* Los niveles: 1 oficinas, 2 túneles de servicio, 3 piscinas, 4 hotel, 5 fiesta.
     Comparten todo lo que sigue (tres cortes, salida, escondites, cajones); lo que
     cambia lleva T2..T5. Los niveles que ya existen tienen que salir idénticos con
     la misma semilla: nada de azar nuevo en su camino (hay una prueba). */
  const NIVELES = 8, ALTOS = [0, ALTO, 2.55, 3.9, 2.9, 3.1, 2.7, 60, 3.9], HONDO = Piscinas.HONDURA[1];

  function azar(semilla) {
    let a = semilla >>> 0;
    const r = () => {
      a = (a + 0x6D2B79F5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
    r.ent = (a, b) => a + Math.floor(r() * (b - a + 1));
    r.uno = l => l[Math.floor(r() * l.length)];
    r.baraja = l => { for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; } return l; };
    return r;
  }

  /* ---- piezas ---- */
  // Medidas de cada mueble: medio ancho, medio fondo, alto. `luz`: hace sombra.
  const MUEBLES = {
    casillero: [0.4, 0.3, 1.95], archivador: [0.24, 0.31, 1.32], escritorio: [0.75, 0.38, 0.74],
    silla: [0.27, 0.27, 0.88], cajas: [0.42, 0.36, 0.82], bidon: [0.17, 0.17, 1.05],
    mesa: [0.6, 0.6, 0.72], estante: [0.5, 0.2, 1.85], tablero: [0.3, 0.09, 1.7],
    herramienta: [0.32, 0.18, 0.3], caldera: [0.45, 0.45, 1.75], silla_alta: [0.36, 0.42, 1.95], banca: [0.7, 0.2, 0.45],
    reloj: [0.3, 0.2, 2.1], ropero: [0.4, 0.3, 1.95], maleta: [0.34, 0.21, 0.3], cama: [0.72, 1.0, 0.95], velador: [0.23, 0.2, 0.56], sillon: [0.42, 0.42, 0.92],
    torta: [0.42, 0.42, 1.02], mantel: [0.85, 0.42, 0.76], regalo: [0.27, 0.27, 0.44], caballito: [0.2, 0.42, 0.86],
  };
  const GIROS = [[0, 1], [1, 0], [0, -1], [-1, 0]]; // hacia dónde mira cada cuarto de vuelta

  const EXTRA = {}; // planos que se dibujan en su propio archivo (hospital.js, super.js): nivel → función de la semilla
  function genera(semilla, nivel) {
    if (EXTRA[nivel]) return EXTRA[nivel](semilla >>> 0);
    const nv = nivel >= 2 && nivel <= 5 ? nivel | 0 : 1;
    for (let k = 0; k < (nv > 1 ? 400 : 90); k++) {
      const m = intenta(((semilla >>> 0) + k * 104729) >>> 0, nv);
      if (m) { m.semilla = semilla >>> 0; m.vuelta = k; return m; }
    }
    throw new Error("sin plano para " + semilla);
  }

  function intenta(sem, nv) {
    const r = azar(sem), T2 = nv === 2, T3 = nv === 3, T4 = nv === 4, T5 = nv === 5, AMPLIO = T3 || T5, MIN = AMPLIO ? 6 : 4;
    const s = new Uint8Array(N * N);
    const en = (x, z) => x < 0 || z < 0 || x >= N || z >= N ? 1 : s[z * N + x];

    // 1. Partir la planta en salas. Todo en palmetas; el muro ocupa la primera celda.
    const salas = [];
    if (T2) tuneles(r, salas); else if (T4) hotel(r, salas); else (function parte(x, z, w, h, prof) {
      const area = w * h, puedeX = w >= MIN * 2 + 1, puedeZ = h >= MIN * 2 + 1;
      const basta = AMPLIO ? (!puedeX && !puedeZ) || (prof > 2 && area < 420 && Math.max(w, h) < 25 && r() < 0.5) : (!puedeX && !puedeZ) || (prof > 3 && area < 150 && r() < 0.42) || (prof > 2 && area < 330 && Math.max(w, h) < 21 && r() < 0.16);
      if (basta) { salas.push({ x, z, w, h }); return; }
      const porX = puedeX && (!puedeZ || (w > h * 1.25 ? true : h > w * 1.25 ? false : r() < 0.5));
      const L = porX ? w : h;
      if (L >= MIN * 2 + 5 && r() < 0.24) { // un pasillo entre dos mitades
        const c = AMPLIO ? r.ent(4, 5) : r.ent(2, 3), a = r.ent(MIN, L - c - MIN);
        if (porX) { parte(x, z, a, h, prof + 1); salas.push({ x: x + a, z, w: c, h, pasillo: true }); parte(x + a + c, z, w - a - c, h, prof + 1); }
        else { parte(x, z, w, a, prof + 1); salas.push({ x, z: z + a, w, h: c, pasillo: true }); parte(x, z + a + c, w, h - a - c, prof + 1); }
        return;
      }
      const a = r.ent(MIN, L - MIN);
      if (porX) { parte(x, z, a, h, prof + 1); parte(x + a, z, w - a, h, prof + 1); }
      else { parte(x, z, w, a, prof + 1); parte(x, z + a, w, h - a, prof + 1); }
    })(0, 0, NT, NT, 0);
    salas.forEach((q, i) => { q.i = i; q.cx = (q.x + q.w / 2) * 0.6 + 0.1; q.cz = (q.z + q.h / 2) * 0.6 + 0.1; q.ady = []; });

    if (T2) { s.fill(1); for (const q of salas) for (let j = q.z * TEJ + 1; j < (q.z + q.h) * TEJ; j++) for (let i = q.x * TEJ + 1; i < (q.x + q.w) * TEJ; i++) s[j * N + i] = 0; } // roca maciza, y se cava
    else for (const q of salas) {
      for (let i = q.x * TEJ; i <= (q.x + q.w) * TEJ; i++) { s[q.z * TEJ * N + i] = 1; s[(q.z + q.h) * TEJ * N + i] = 1; }
      for (let i = q.z * TEJ; i <= (q.z + q.h) * TEJ; i++) { s[i * N + q.x * TEJ] = 1; s[i * N + (q.x + q.w) * TEJ] = 1; }
    }

    // 2. Qué salas se tocan, y por dónde se pasa: un árbol más vueltas de sobra.
    const lados = [];
    for (let i = 0; i < salas.length; i++) for (let j = i + 1; j < salas.length; j++) {
      const a = salas[i], b = salas[j];
      let ver = null;
      if (a.x + a.w === b.x || b.x + b.w === a.x) {
        const z0 = Math.max(a.z, b.z), z1 = Math.min(a.z + a.h, b.z + b.h);
        if (z1 - z0 >= 2) ver = { eje: 0, p: a.x + a.w === b.x ? b.x : a.x, d: z0, h: z1 };
      } else if (a.z + a.h === b.z || b.z + b.h === a.z) {
        const x0 = Math.max(a.x, b.x), x1 = Math.min(a.x + a.w, b.x + b.w);
        if (x1 - x0 >= 2) ver = { eje: 1, p: a.z + a.h === b.z ? b.z : a.z, d: x0, h: x1 };
      }
      if (ver) lados.push({ a: i, b: j, ...ver });
    }
    r.baraja(lados);
    if (T4) { const va = l => (salas[l.a].pasillo ? 1 : 0) + (salas[l.b].pasillo ? 1 : 0); lados.sort((a, b) => va(b) - va(a)); } // cada pieza da al pasillo; entre piezas, casi nunca
    const jefe = salas.map((_, i) => i), raizDe = i => { while (jefe[i] !== i) i = jefe[i] = jefe[jefe[i]]; return i; };
    const grado = salas.map(() => 0);
    for (const l of lados) { const a = raizDe(l.a), b = raizDe(l.b); if (a !== b) { jefe[a] = b; l.pasa = true; grado[l.a]++; grado[l.b]++; } }
    if (T2 || T4) for (const l of lados) if (salas[l.a].pasillo && salas[l.b].pasillo && !l.pasa) { l.pasa = true; grado[l.a]++; grado[l.b]++; }
    for (const l of lados) if (!l.pasa && (r() < (T2 ? 0.12 : T4 ? 0.13 : 0.36) || !T4 && (grado[l.a] < 2 || grado[l.b] < 2))) { l.pasa = true; grado[l.a]++; grado[l.b]++; }

    const honda = T3 ? Piscinas.reparte(r, salas, lados) : null, rejas = []; if (T3 && !honda) return null; // tres zonas separadas por rejas
    const puertas = [];
    const pone = (l, i, v) => { if (l.eje === 0) s[i * N + l.p * TEJ] = v; else s[l.p * TEJ * N + i] = v; };
    for (const l of lados) {
      if (!l.pasa) continue;
      salas[l.a].ady.push(l.b); salas[l.b].ady.push(l.a);
      const d = l.d * TEJ + 1, h = l.h * TEJ - 1, largo = h - d + 1, t = l.reja ? 0 : T2 || T4 ? (salas[l.a].pasillo && salas[l.b].pasillo ? 1 : salas[l.a].salon || salas[l.b].salon ? 0.5 : 0) : r();
      if (t < 0.34 || largo < 7) { // vano de puerta, 1 m
        const w = Math.min(5, largo), i0 = d + r.ent(0, largo - w);
        for (let i = i0; i < i0 + w; i++) pone(l, i, 2);
        const c = (i0 + w / 2) * CEL, p = (l.p * TEJ + 0.5) * CEL;
        if (l.reja) rejas.push({ x: l.eje === 0 ? p : c, z: l.eje === 0 ? c : p, eje: l.eje, zona: Math.min(salas[l.a].zona, salas[l.b].zona) });
        else if (w === 5) puertas.push({ x: l.eje === 0 ? p : c, z: l.eje === 0 ? c : p, eje: l.eje, ancho: 1, c0: i0, p: l.p * TEJ });
      } else if (t < 0.72) { // paso abierto hasta el cielo
        const w = r.ent(6, Math.min(15, largo)), i0 = d + r.ent(0, largo - w);
        for (let i = i0; i < i0 + w; i++) pone(l, i, 0);
      } else { // casi sin muro: quedan los dos muñones
        const m = !T2 && largo > 12 ? r.ent(1, 4) : 0;
        for (let i = d + m; i <= h - m; i++) pone(l, i, 0);
      }
    }

    // 3. Pilares y tabiques que no sirven para nada.
    if (!T2) for (const q of salas) {
      if (q.pasillo || q.w < 7 || q.h < 7 || T4 && !q.salon || q === honda) continue;
      const t = T4 ? 0 : AMPLIO ? (r() < 0.72 ? 0 : 1) : r();
      if (t < 0.42) {
        const px = r.ent(4, 6), pz = r.ent(4, 6);
        for (let z = q.z + 3; z <= q.z + q.h - 3; z += pz) for (let x = q.x + 3; x <= q.x + q.w - 3; x += px) {
          if (r() < 0.12) continue;
          for (let a = 0; a < 3; a++) for (let b = 0; b < 3; b++) s[(z * TEJ + a) * N + x * TEJ + b] = 1;
        }
      } else if (t < 0.86) {
        const n = r.ent(1, Math.max(1, Math.floor(q.w * q.h / 55)));
        for (let k = 0; k < n; k++) {
          const largo = r.ent(3, 6), porX = r() < 0.5, ele = r() < 0.35;
          const x = q.x + r.ent(2, Math.max(2, q.w - (porX ? largo : 0) - 2)), z = q.z + r.ent(2, Math.max(2, q.h - (porX ? 0 : largo) - 2));
          for (let i = 0; i <= largo * TEJ; i++) {
            const cx = x * TEJ + (porX ? i : 0), cz = z * TEJ + (porX ? 0 : i);
            if (cx < (q.x + q.w) * TEJ && cz < (q.z + q.h) * TEJ) s[cz * N + cx] = 1;
          }
          if (ele) for (let i = 0; i <= 2 * TEJ; i++) {
            const cx = x * TEJ + (porX ? 0 : i), cz = z * TEJ + (porX ? i : 0);
            if (cx < (q.x + q.w) * TEJ && cz < (q.z + q.h) * TEJ) s[cz * N + cx] = 1;
          }
        }
      }
    }

    // Un vano no puede quedar tapado por un tabique: se despeja medio metro a cada lado.
    if (!T2) for (const l of lados) {
      if (!l.pasa) continue;
      for (let i = l.d * TEJ + 1; i < l.h * TEJ; i++) {
        const v = l.eje === 0 ? s[i * N + l.p * TEJ] : s[l.p * TEJ * N + i];
        if (v === 1) continue;
        for (let k = -4; k <= 4; k++) {
          if (!k) continue;
          const x = l.eje === 0 ? l.p * TEJ + k : i, z = l.eje === 0 ? i : l.p * TEJ + k;
          if (x > 0 && z > 0 && x < N - 1 && z < N - 1 && x % TEJ + z % TEJ > 0 && esDeMuro(salas, x, z) === false) s[z * N + x] = 0;
        }
      }
    }

    // Las piscinas: un hueco de 80 cm con borde seco alrededor; en los pasillos, un canal de lado a lado que hay que cruzar.
    const hondo = T3 ? new Uint8Array(N * N) : null, poza = T3 ? new Uint8Array(N * N) : undefined, pozas = [];
    if (T3) for (const q of salas) {
      let p = null;
      if (q === honda) p = { x: q.x + 3, z: q.z + 3, w: q.w - 6, h: q.h - 6, honda: true };
      else if (q.pasillo) { if (r() < 0.62) { const b = r.ent(3, 4); p = q.w < q.h ? { x: q.x, z: q.z + b, w: q.w, h: q.h - 2 * b } : { x: q.x + b, z: q.z, w: q.w - 2 * b, h: q.h }; } }
      else if (q.w >= 9 && q.h >= 9 && r() < 0.86) { const a = () => r.ent(2, 3); const x0 = a(), z0 = a(); p = { x: q.x + x0, z: q.z + z0, w: q.w - x0 - a(), h: q.h - z0 - a() }; }
      if (!p || p.w < 3 || p.h < 3) continue;
      q.agua = true; pozas.push(p); p.sala = q.i; p.zona = q.zona;
      for (let j = p.z * TEJ + (p.z === q.z ? 1 : 0); j < (p.z + p.h) * TEJ; j++) for (let i = p.x * TEJ + (p.x === q.x ? 1 : 0); i < (p.x + p.w) * TEJ; i++) { hondo[j * N + i] = p.honda ? 2 : 1; poza[j * N + i] = pozas.length; }
    }

    // 4. Todo se tiene que poder caminar con holgura de hombros.
    const paso = () => camina(s, null, 2);
    // Se despierta en una sala con puerta: cerrarla detrás es lo primero que conviene aprender.
    const partidas = salas.filter(q => !q.pasillo && q.w >= 5 && q.h >= 5 && q.w * q.h < 140 && !q.agua && !q.zona), junto = (q, p) => p.x > q.x * 0.6 - 0.1 && p.x < (q.x + q.w) * 0.6 + 0.3 && p.z > q.z * 0.6 - 0.1 && p.z < (q.z + q.h) * 0.6 + 0.3;
    const conPuerta = partidas.filter(q => puertas.some(p => junto(q, p))); let inicioSala = r.uno(conPuerta.length ? conPuerta : partidas);
    if (!inicioSala) return null;
    let libre = paso();
    const cen = q => cerca(libre, Math.floor(q.cx / CEL), Math.floor(q.cz / CEL), 12);
    const ini = cen(inicioSala);
    if (ini < 0) return null;
    let dist = distancias(libre, ini);
    for (const q of salas) { q.c = cen(q); q.d = q.c < 0 ? -1 : dist[q.c]; if (q.d < 0 && q.w * q.h > 20) return null; }

    // 5. La salida: una puerta en el muro de afuera, lejos del comienzo.
    const borde = [];
    for (const q of salas) {
      if (q.d < 28 / CEL) continue;
      const an = T2 || T4 ? 3 : 4; if (T4 && !q.pasillo) continue; // el ascensor, al fondo de un pasillo
      if (q.x === 0 && q.h >= an) borde.push([q, 1]);
      if (q.x + q.w === NT && q.h >= an) borde.push([q, 3]);
      if (q.z === 0 && q.w >= an) borde.push([q, 0]);
      if (q.z + q.h === NT && q.w >= an) borde.push([q, 2]);
    }
    if (!borde.length && !T3) return null;
    let salida = null;
    if (T3) { const x = Math.floor(honda.cx / CEL), z = Math.floor(honda.cz / CEL), c = z * N + x; if (libre[c] && dist[c] > 28 / CEL) salida = { x: (x + 0.5) * CEL, z: (z + 0.5) * CEL, g: r.ent(0, 3), sala: honda.i, c, t: "escotilla" }; } // la escalera cortada, sobre la piscina honda
    else for (const [q, g] of r.baraja(borde)) {
      const t = g % 2 ? (q.z + r.ent(1, q.h - 2)) * 0.6 + 0.4 : (q.x + r.ent(1, q.w - 2)) * 0.6 + 0.4;
      const x = g === 1 ? CEL : g === 3 ? LADO - CEL : t, z = g === 0 ? CEL : g === 2 ? LADO - CEL : t;
      const fx = x + GIROS[g][0] * 0.7, fz = z + GIROS[g][1] * 0.7, c = Math.floor(fz / CEL) * N + Math.floor(fx / CEL);
      if (libre[c] && dist[c] > 0 && despejado(s, fx, fz, 0.5) && !(hondo && hondo[c])) { salida = { x, z, g, sala: q.i, c }; break; }
    }
    if (!salida) return null;

    // 6. Tres circuitos de luz: cada sala es del tablero que le queda más cerca caminando.
    const dSal = distancias(libre, salida.c);
    const cand = salas.filter(q => !q.pasillo && q.w >= 4 && q.h >= 4 && q.d > 14 / CEL && dSal[q.c] > 12 / CEL && q.i !== salida.sala);
    if (cand.length < 6) return null;
    let mejor = null;
    for (let k = 0; k < 24; k++) {
      const t = [r.uno(cand), r.uno(cand), r.uno(cand)];
      if (t[0] === t[1] || t[1] === t[2] || t[0] === t[2]) continue;
      const d0 = distancias(libre, t[0].c), d1 = distancias(libre, t[1].c);
      const v = Math.min(d0[t[1].c], d0[t[2].c], d1[t[2].c]);
      if (!mejor || v > mejor.v) mejor = { v, t };
    }
    if (!mejor || mejor.v < 17 / CEL) return null;
    const dT = mejor.t.map(q => distancias(libre, q.c));
    for (const q of salas) { let b = 0; for (let k = 1; k < 3; k++) if (dT[k][q.c] < dT[b][q.c]) b = k; q.sec = q.c < 0 ? 0 : b; }

    // 7. Muebles contra los muros, y algunos donde no corresponde.
    const muebles = [];
    const ocupa = new Uint8Array(N * N);
    const libreRect = (x, z, hx, hz, m) => {
      for (let j = Math.floor((z - hz - m) / CEL); j <= Math.floor((z + hz + m) / CEL); j++)
        for (let i = Math.floor((x - hx - m) / CEL); i <= Math.floor((x + hx + m) / CEL); i++)
          if (en(i, j) || ocupa[j * N + i]) return false;
      return true;
    };
    const marca = (x, z, hx, hz, v) => {
      for (let j = Math.floor((z - hz) / CEL + 0.01); j <= Math.floor((z + hz) / CEL - 0.01); j++)
        for (let i = Math.floor((x - hx) / CEL + 0.01); i <= Math.floor((x + hx) / CEL - 0.01); i++) ocupa[j * N + i] = v;
    };
    // Cerca de un vano no se pone nada.
    for (const l of lados) if (l.pasa) for (let i = l.d * TEJ + 1; i < l.h * TEJ; i++) {
      const v = l.eje === 0 ? s[i * N + l.p * TEJ] : s[l.p * TEJ * N + i];
      if (v !== 1) for (let k = -5; k <= 5; k++) { const x = l.eje === 0 ? l.p * TEJ + k : i, z = l.eje === 0 ? i : l.p * TEJ + k; if (x >= 0 && z >= 0 && x < N && z < N) ocupa[z * N + x] = 2; }
    }
    if (hondo) for (let i = 0; i < N * N; i++) if (hondo[i]) ocupa[i] = 2;
    marca(salida.x, salida.z, 1.1, 1.1, 2);
    const ponMueble = (t, x, z, g, extra) => {
      const [a, b, h] = MUEBLES[t], hx = g % 2 ? b : a, hz = g % 2 ? a : b;
      marca(x, z, hx, hz, 1);
      const q = { t, x, z, g, hx, hz, h, ...extra };
      muebles.push(q); return q;
    };
    // Contra un muro de la sala: devuelve el sitio o null.
    const contraMuro = (q, t, sep) => {
      const [a, b] = MUEBLES[t];
      for (let k = 0; k < 14; k++) {
        const g = r.ent(0, 3), ancho = a + 0.05;
        const x0 = q.x * 0.6 + CEL, x1 = (q.x + q.w) * 0.6, z0 = q.z * 0.6 + CEL, z1 = (q.z + q.h) * 0.6;
        let x, z;
        if (g === 0) { z = z0 + b + 0.03; x = x0 + ancho + r() * Math.max(0, x1 - x0 - 2 * ancho); }
        else if (g === 2) { z = z1 - b - 0.03; x = x0 + ancho + r() * Math.max(0, x1 - x0 - 2 * ancho); }
        else if (g === 1) { x = x0 + b + 0.03; z = z0 + ancho + r() * Math.max(0, z1 - z0 - 2 * ancho); }
        else { x = x1 - b - 0.03; z = z0 + ancho + r() * Math.max(0, z1 - z0 - 2 * ancho); }
        const hx = g % 2 ? b : a, hz = g % 2 ? a : b;
        if (!libreRect(x, z, hx, hz, -0.02)) continue;
        // Tiene que haber muro detrás, en todo el ancho, y aire delante.
        let bien = true;
        for (const u of [-a * 0.95, 0, a * 0.95]) {
          const bx = x - GIROS[g][0] * (b + 0.14) + (g % 2 ? 0 : u), bz = z - GIROS[g][1] * (b + 0.14) + (g % 2 ? u : 0);
          if (en(Math.floor(bx / CEL), Math.floor(bz / CEL)) !== 1) bien = false;
        }
        const f = sep || 0.75;
        if (!bien || !libreRect(x + GIROS[g][0] * (b + f / 2), z + GIROS[g][1] * (b + f / 2), g % 2 ? f / 2 - 0.02 : a, g % 2 ? a : f / 2 - 0.02, -0.02)) continue;
        return { x, z, g };
      }
      return null;
    };
    const frente = (p, d) => ({ x: p.x + GIROS[p.g][0] * d, z: p.z + GIROS[p.g][1] * d });

    const tableros = [], fuego = T2 ? elFuego() : null; if (T2 && !fuego) return null;
    // Los túneles no tienen tableros: hay un fogón encendido lejos de la compuerta, una caldera fría junto a ella y el rincón del Farolero (fuego.js).
    function elFuego() {
      const lejos = q => dSal[q.c] + q.d * 0.7, l = cand.slice().sort((a, b) => lejos(b) - lejos(a)), f0 = l[r.ent(0, 1)], dF = distancias(libre, f0.c), o = {}; if (dSal[f0.c] < 52 / CEL || f0.d < 30 / CEL) return null; // hay que ir lejos, y volver
      const otros = mejor.t.filter(q => dF[q.c] > 14 / CEL).sort((a, b) => dF[a.c] + dSal[a.c] - dF[b.c] - dSal[b.c]);
      for (const [n, q, t, hueco, d] of [["fogon", f0, "caldera", 0.9, 0.85], ["nido", otros[0], "estante", 0.9, 0.62], ["caldera", salas[salida.sala], "caldera", 0.7, 0.85], ["llegada", inicioSala, "tablero", 1.0, 0.6]]) {
        let p = null; for (let v = 0; v < 5 && !p; v++) p = contraMuro(q, t, hueco); if (!p) return null; if (n !== "llegada") ponMueble(t, p.x, p.z, p.g, { que: n }); const f = frente(p, d); marca(f.x, f.z, 0.4, 0.4, 2); o[n] = { x: p.x, z: p.z, g: p.g, sala: q.i, fx: f.x, fz: f.z };
      }
      return o;
    }
    if (!T2) for (let k = 0; k < 3 && !T3; k++) {
      const que = T4 ? "reloj" : T5 ? "torta" : "tablero", p = contraMuro(mejor.t[k], que, 1.0);
      if (!p) return null;
      ponMueble(que, p.x, p.z, p.g, { k });
      const f = frente(p, T4 ? 0.7 : T5 ? 0.88 : 0.6); marca(f.x, f.z, 0.4, 0.4, 2);
      tableros.push({ x: p.x, z: p.z, g: p.g, sala: mejor.t[k].i, fx: f.x, fz: f.z });
    }

    // Casilleros: repartidos, para que siempre haya uno a mano.
    const casilleros = [], refugio = ["", "casillero", "casillero", "silla_alta", "ropero", "mantel"][nv];
    for (const q of r.baraja(salas.slice())) {
      if (casilleros.length >= 15) break;
      if (q.w * q.h < 24 || q === inicioSala) continue;
      if (casilleros.some(c => { const dx = c.x - q.cx, dz = c.z - q.cz; return dx * dx + dz * dz < 56; })) continue;
      const p = contraMuro(q, refugio, 0.9);
      if (!p) continue;
      ponMueble(refugio, p.x, p.z, p.g, { k: casilleros.length });
      const f = frente(p, 0.75); marca(f.x, f.z, 0.3, 0.3, 2);
      casilleros.push({ x: p.x, z: p.z, g: p.g, fx: f.x, fz: f.z });
    }
    if (casilleros.length < (T2 ? 8 : 9)) return null;

    const suelta = (q, t) => { // en medio de la sala, sola
      const [a, b] = MUEBLES[t];
      for (let k = 0; k < 10; k++) {
        const x = (q.x + 1) * 0.6 + r() * Math.max(0.1, (q.w - 2) * 0.6), z = (q.z + 1) * 0.6 + r() * Math.max(0.1, (q.h - 2) * 0.6), m = Math.max(a, b);
        if (libreRect(x, z, m, m, 0.65)) return { x, z, g: r.ent(0, 3) };
      }
      return null;
    };
    for (const q of salas) {
      if (T2 && q.pasillo) { if (q.w * q.h > 15 && r() < 0.14) { const p = contraMuro(q, "herramienta", 1.0); if (p) ponMueble("herramienta", p.x, p.z, p.g, { v: r() }); } continue; }
      if (T4 && q.pasillo) { if (q.w * q.h > 15 && r() < 0.3) { const que = r() < 0.6 ? "maleta" : "velador", p = contraMuro(q, que, 1.0); if (p) ponMueble(que, p.x, p.z, p.g, { v: r() }); } continue; }
      if (q.w * q.h < 20) continue;
      const t = r(), pon = (tipo, n) => { for (let k = 0; k < n; k++) { const p = contraMuro(q, tipo); if (p) ponMueble(tipo, p.x, p.z, p.g, { v: r() }); } };
      if (T2) { pon("herramienta", r() < 0.35 ? 2 : 1); if (t < 0.3) pon("caldera", 1); else if (t < 0.55) pon("cajas", 1); else if (t < 0.75) pon("bidon", r.ent(1, 2)); else if (t < 0.88) pon("estante", 1); }
      else if (T4) {
        if (q.salon) { const p = suelta(q, "escritorio"); if (p) ponMueble("escritorio", p.x, p.z, p.g, { v: r() }); pon("sillon", r.ent(2, 4)); pon("maleta", 2); continue; }
        pon("cama", 1); if (t < 0.6) pon("velador", 1); if (t < 0.42) pon("maleta", 1); else if (t > 0.8) pon("sillon", 1);
      } else if (T5) {
        if (q.pasillo) { if (t < 0.25) pon("regalo", 1); continue; }
        if (r() < 0.6) pon("regalo", 1);
        if (t < 0.62) { const p = suelta(q, "mesa"); if (p) { ponMueble("mesa", p.x, p.z, p.g, { v: r() }); for (let g = 0; g < 4; g++) { const f = { x: p.x + GIROS[g][0] * 0.92, z: p.z + GIROS[g][1] * 0.92 }; if (r() < 0.6 && libreRect(f.x, f.z, 0.27, 0.27, 0)) ponMueble("silla", f.x, f.z, (g + 2) % 4, { v: r(), gira: r() * 0.7 - 0.35 }); } } }
        if (t > 0.5 && t < 0.8) pon("caballito", 1); else if (t > 0.8) pon("silla", r.ent(1, 3));
      }
      else if (T3) { if (t < 0.45) pon("banca", r.ent(1, 2)); else if (t < 0.55) pon("bidon", 1); }
      else if (t < 0.34) { const p = suelta(q, "silla"); if (p && r() < 0.6) ponMueble("silla", p.x, p.z, p.g, { v: r(), gira: r() * 6.28 }); }
      else if (t < 0.5) { pon("archivador", r.ent(1, 3)); if (r() < 0.5) pon("cajas", 1); }
      else if (t < 0.68) {
        const p = suelta(q, "escritorio");
        if (p) { ponMueble("escritorio", p.x, p.z, p.g, { v: r() }); const f = frente(p, 0.72); if (libreRect(f.x, f.z, 0.27, 0.27, 0)) ponMueble("silla", f.x, f.z, (p.g + 2) % 4, { v: r(), gira: r() * 0.9 - 0.45 }); }
        pon("archivador", r.ent(0, 2));
      } else if (t < 0.8) { pon("cajas", r.ent(1, 3)); pon("estante", 1); }
      else if (t < 0.9) { pon("bidon", 1); pon("silla", r.ent(1, 3)); }
    }

    // Los muebles no pueden cerrar el paso.
    const conMuebles = camina(s, muebles, 2);
    let iniC = cerca(conMuebles, Math.floor(inicioSala.cx / CEL), Math.floor(inicioSala.cz / CEL), 14);
    if (iniC < 0) return null;
    libre = conMuebles; dist = distancias(libre, iniC);
    const llega = (x, z) => { const c = cerca(libre, Math.floor(x / CEL), Math.floor(z / CEL), 3); return c >= 0 && dist[c] >= 0; };
    for (const t of T2 ? [fuego.fogon, fuego.nido, fuego.caldera] : tableros) if (!llega(t.fx, t.fz)) return null;
    for (const t of casilleros) if (!llega(t.fx, t.fz)) return null;
    if (!llega(salida.x + GIROS[salida.g][0] * 0.7, salida.z + GIROS[salida.g][1] * 0.7)) return null;
    for (const q of salas) { q.c = cerca(libre, Math.floor(q.cx / CEL), Math.floor(q.cz / CEL), 12); q.d = q.c < 0 ? -1 : dist[q.c]; }

    // Las piscinas: los tapones, y las tres que muestran los planos y los caños (la de la primera reja, la de la honda y la primera).
    const aguas = T3 ? Piscinas.termina({ CEL, N, distancias, cerca }, rejas, pozas, libre, dist) : null; if (T3 && !aguas) return null;
    const metas = T3 ? [rejas.find(j => j.zona === 0).poza, rejas.find(j => j.zona === 1).poza, aguas.tapones.find(t => !rejas.some(j => j.poza === t.poza)).poza].map(i => { const t = aguas.tapones[pozas[i].tapon]; return { x: t.x, z: t.z, g: 0, fx: t.x, fz: t.z, n: pozas[i].n }; }) : tableros;
    // Los tres ductos que salen de la salida: cada uno termina en su tablero.
    // En los túneles son dos: el que va de donde se despierta a la caldera, para saber qué hay que encender, y el que va de ahí al fogón.
    const ductos = T2 ? [ducto(s, fuego.caldera, fuego.fogon, 0), ducto(s, fuego.caldera, fuego.nido, 1), ducto(s, fuego.llegada, fuego.caldera, 2)] : metas.map((t, k) => ducto(s, salida, t, k)), guias = [];
    if (ductos.some(d => !d)) return null;
    for (const d of ductos) for (let i = 1; i < d.length; i++) { const [ax, az] = d[i - 1], [bx, bz] = d[i], n = Math.ceil((Math.abs(bx - ax) + Math.abs(bz - az)) / 0.5); for (let k = 0; k <= n; k++) guias.push([ax + (bx - ax) * k / n, az + (bz - az) * k / n]); }
    const limpio = (x0, z0, x1, z1) => { const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(z1 - z0)) / 0.1); for (let i = 0; i <= n; i++) if (en(Math.floor((x0 + (x1 - x0) * i / n) / CEL), Math.floor((z0 + (z1 - z0) * i / n) / CEL))) return false; return true; };
    // El ducto es la guía: si desde la sala elegida no se ve ninguno, se despierta en otra que cumpla lo mismo.
    const guia = q => guias.filter(g => Math.abs(g[0] - q.cx) < q.w * 0.3 + 4 && Math.abs(g[1] - q.cz) < q.h * 0.3 + 4 && limpio(q.cx, q.cz, g[0], g[1]));
    if (nv === 1 && !guia(inicioSala).length) {
      let otra = null;
      for (const q of r.baraja(conPuerta.slice())) {
        if (q.c < 0 || q.d < 0 || !guia(q).length) continue; const d = distancias(libre, q.c);
        if (d[salida.c] * CEL < 28 || tableros.some(t => { const c = cerca(libre, Math.floor(t.fx / CEL), Math.floor(t.fz / CEL), 3); return d[c] * CEL < 14; })) continue;
        otra = q; dist = d; break;
      }
      if (!otra) return null; inicioSala = otra; iniC = otra.c; for (const q of salas) q.d = q.c < 0 ? -1 : dist[q.c];
    }

    // 8. Puertas de verdad: unas pocas, nunca dos seguidas. Se abren hacia el lado +.
    // La primera es siempre la de la sala donde se despierta, y está abierta: para cerrarla al salir.
    const hojas = []; r.baraja(puertas); { const i = puertas.findIndex(p => junto(inicioSala, p)); if (i > 0) puertas.unshift(...puertas.splice(i, 1)); }
    for (const p of puertas) {
      if (hojas.length >= (T4 ? 16 : 11)) break;
      if (hojas.some(h => (h.x - p.x) * (h.x - p.x) + (h.z - p.z) * (h.z - p.z) < 30)) continue;
      hojas.push({ x: p.x, z: p.z, eje: p.eje, abierta: (r() < 0.55 || (!hojas.length && junto(inicioSala, p))) ? 1 : 0, bis: r() < 0.5 ? 1 : -1 });
    }

    // 9. Tubos del cielo: una trama regular, con muchos muertos y unos pocos que parpadean.
    const deSala = new Int16Array(NT * NT).fill(-1);
    for (const q of salas) for (let z = q.z; z < q.z + q.h; z++) for (let x = q.x; x < q.x + q.w; x++) deSala[z * NT + x] = q.i;
    const tubos = [];
    const des = salas.map(q => { const t = r(); return T2 ? (q.pasillo ? 0.5 : t < 0.55 ? 0 : 0.5) : T4 ? (q.pasillo ? 0.74 : t < 0.3 ? 0 : 0.85) : AMPLIO ? (t < 0.08 ? 0.3 : 0.95) : t < 0.13 ? 0 : t < 0.32 ? 0.45 : 0.86; });
    des[inicioSala.i] = 1; des[salida.sala] = T3 ? 0 : 0.9; // la honda, a oscuras: la única luz entra por la escotilla
    for (let z = 1; z < NT - 1; z += 4) for (let x = 1; x < NT - 2; x += 5) {
      const q = salas[deSala[z * NT + x]];
      let bien = q && deSala[z * NT + x + 1] === q.i;
      for (let j = 0; j <= TEJ && bien; j++) for (let i = 0; i <= 2 * TEJ; i++) if (en(x * TEJ + i, z * TEJ + j)) { bien = false; break; }
      if (!bien) continue;
      const vive = r() < des[q.i], par = vive && r() < 0.055 && q !== inicioSala;
      tubos.push({ x: (x + 1) * 0.6, z: (z + 0.5) * 0.6, sec: par ? 3 : q.sec, vive });
    }

    if (T2 && tubos.filter(t => t.vive).length < 12) return null;

    // 11. Papeles, pilas y la cinta de quien estuvo antes.
    const sueltos = [];
    const enPiso = (q, t, extra) => {
      for (let k = 0; k < 20; k++) {
        const x = (q.x + 0.8) * 0.6 + r() * (q.w - 1.2) * 0.6, z = (q.z + 0.8) * 0.6 + r() * (q.h - 1.2) * 0.6;
        const c = Math.floor(z / CEL) * N + Math.floor(x / CEL);
        if (libre[c] && dist[c] >= 0 && (!hondo || !hondo[c] === (t !== "lata")) && !sueltos.some(o => (o.x - x) * (o.x - x) + (o.z - z) * (o.z - z) < 1)) { sueltos.push({ t, x, z, y: 0.012, g: r() * 6.28, ...extra }); return true; }
      }
      return false;
    };
    // Se despierta con luz, mirando el primer papel y con un ducto del cielo a la vista: si no se puede, este plano no sirve.
    const des0 = despierta(); if (!des0) return null;
    sueltos.push({ t: "nota", x: des0.px, z: des0.pz, y: 0.012, g: des0.giro + r() * 0.3 - 0.15, n: 0 });
    const orden = salas.filter(q => q !== inicioSala && q.d > 0 && q.w * q.h >= 16).sort((a, b) => a.d - b.d);
    for (let n = 1; n < 7; n++) {
      const f = [0, 0.1, 0.22, 0.38, 0.54, 0.72, 0.9][n], i = Math.min(orden.length - 1, Math.floor(f * orden.length) + r.ent(0, 2));
      let j = i; while (j < orden.length && !enPiso(orden[j], "nota", { n })) j++;
    }
    let pilas = 0;
    for (const q of r.baraja(orden.slice())) { if (pilas >= 7) break; if (enPiso(q, "pila", {})) pilas++; }

    // 12. Lo que se busca: fusibles en los archivadores cerrados, latas para lanzar y dos planos hechos a mano.
    const cajones = [];
    const guarda = ["", "", "herramienta", "", "maleta", "regalo"][nv]; // dónde se busca
    if (guarda) for (const m of muebles) if (m.t === guarda) {
      const f = frente(m, 0.6), c = cerca(libre, Math.floor(f.x / CEL), Math.floor(f.z / CEL), 3);
      if (c >= 0 && dist[c] >= 0) cajones.push({ x: m.x, z: m.z, g: m.g, fx: f.x, fz: f.z, d: dist[c], que: "", m });
    }
    if (T3) cajones.push(...aguas.tapones); // cada tapón, en el fondo de su piscina: hay que meter la cabeza
    if (nv === 1) for (const m of muebles) if (m.t === "archivador" && (m.v || 0) <= 0.6) {
      const f = frente(m, 0.72), c = cerca(libre, Math.floor(f.x / CEL), Math.floor(f.z / CEL), 3);
      if (c >= 0 && dist[c] >= 0) cajones.push({ x: m.x, z: m.z, g: m.g, fx: f.x, fz: f.z, d: dist[c], que: "", m });
    }
    if (cajones.length < (T3 ? 6 : 9)) return null;
    cajones.sort((a, b) => a.d - b.d);
    const cerradura = T2 || T3 ? [0, 0, 0] : [0, 1, 2].map(k => { const t = tableros[k], c = cerca(libre, Math.floor(t.fx / CEL), Math.floor(t.fz / CEL), 3); return dist[c]; });
    const primero = cerradura.indexOf(Math.min(...cerradura)), faltan = [0, 1, 2].map(k => T3 || k === primero || T2 ? 0 : 1); // al más cercano no le falta nada
    // Cuatro para dos tableros, repartidos: nunca hay que revisar el lugar entero.
    if (!T3) for (const f of [0.12, 0.38, 0.62, 0.88]) { let i = Math.min(cajones.length - 1, Math.floor(f * cajones.length) + r.ent(-1, 1)); while (cajones[i].que) i = (i + 1) % cajones.length; cajones[i].que = T2 ? "lata" : "fusible"; }
    if (!T3) { const l = r.baraja(cajones.filter(c => !c.que)); l.forEach((c, i) => { c.que = i < 3 ? "pila" : i < 6 ? "lata" : ""; }); }
    let latas = 0;
    for (const q of r.baraja(orden.slice())) { if (latas >= (T3 ? 8 : 6)) break; if (enPiso(q, "lata", {})) latas++; }
    [[0.16, 0], [0.5, 1]].forEach(([f, k]) => { // cada plano enseña el camino a un tablero, desde donde se encontró
      let j = Math.floor(f * orden.length); while (j < orden.length && !enPiso(orden[j], "plano", { n: 100 + k })) j++;
      const o = sueltos[sueltos.length - 1]; if (!o || o.n !== 100 + k) return;
      const c = cerca(libre, Math.floor(o.x / CEL), Math.floor(o.z / CEL), 4), d = distancias(libre, c), v = (T2 ? [fuego.caldera, fuego.fogon] : metas).map((t, i) => [d[cerca(libre, Math.floor(t.fx / CEL), Math.floor(t.fz / CEL), 3)], i]).sort((a, b) => a[0] - b[0]).map(a => a[1]);
      const ya = sueltos.find(p => p !== o && p.t === "plano"); o.tab = T2 ? k : ya && ya.tab === v[0] ? v[1] : v[0]; // en los túneles: uno a la caldera y otro al fogón
    });

    // Un mueble puesto después puede tapar lo que se registra: ese no se ofrece, y lo que guardaba pasa a otro.
    const alcanza = o => { const i0 = Math.floor(o.x / CEL), j0 = Math.floor(o.z / CEL), G = GIROS[o.g], fx = o.x + (o.t ? 0 : G[0] * 0.42), fz = o.z + (o.t ? 0 : G[1] * 0.42); for (let j = j0 - 6; j <= j0 + 6; j++) for (let i = i0 - 6; i <= i0 + 6; i++) { const c = j * N + i, x = (i + 0.5) * CEL, z = (j + 0.5) * CEL; if (i > 0 && j > 0 && i < N && j < N && libre[c] && dist[c] >= 0 && Math.hypot(x - o.x, z - o.z) < 1.25 && ve(s, x, z, fx, fz)) return true; } return false; };
    for (let i = cajones.length - 1; i >= 0; i--) if (!alcanza(cajones[i])) { if (T3) return null; const [o] = cajones.splice(i, 1), v = o.que && cajones.find(c => !c.que && alcanza(c)); if (v) v.que = o.que; }

    // 13. El teléfono: sobre un escritorio, o en el piso si no hay ninguno a mano.
    let fono = null;
    if (!T3 && !T5) for (const m of r.baraja(muebles.filter(m => m.t === "escritorio"))) { const f = frente(m, 0.8), c = cerca(libre, Math.floor(f.x / CEL), Math.floor(f.z / CEL), 3); if (c >= 0 && dist[c] * CEL > 9) { fono = { x: m.x + GIROS[m.g][0] * 0.12, z: m.z + GIROS[m.g][1] * 0.12, y: 0.74, g: m.g, fx: (c % N + 0.5) * CEL, fz: ((c / N | 0) + 0.5) * CEL }; break; } }
    if (!fono && !T3 && !T5) for (const q of r.baraja(orden.slice())) if (dist[q.c] * CEL > 9 && !sueltos.some(o => Math.abs(o.x - (q.c % N) * CEL) + Math.abs(o.z - (q.c / N | 0) * CEL) < 1)) { const x = (q.c % N + 0.5) * CEL, z = ((q.c / N | 0) + 0.5) * CEL; fono = { x, z, y: 0, g: r.ent(0, 3), fx: x, fz: z }; break; }

    // El vapor que se escapa en los túneles: nubes que tapan la vista, cada una de la llave que le queda más cerca. Salen a ratos (nube() en motor.js).
    const vapor = []; if (T2) caminoDelFuego();
    if (T2) for (const q of r.baraja(salas.filter(q => q.pasillo && q.i !== salida.sala)).sort((a, b) => (fuego.pasa.has(b.i) ? 1 : 0) - (fuego.pasa.has(a.i) ? 1 : 0))) { // primero los túneles por donde hay que traer la llama
      if (vapor.length >= 24) break;
      const x = q.cx, z = q.cz, c = q.c; if (c < 0 || q.d * CEL < 7 || vapor.some(o => (o.x - x) * (o.x - x) + (o.z - z) * (o.z - z) < 40)) continue;
      const g = q.w > q.h ? 0 : 1, l = r() < 0.5 ? 1 : -1; vapor.push({ x, z, sec: q.sec, fase: r() * 12, bx: x + (g ? l * 0.72 : 0), bz: z + (g ? 0 : l * 0.72), dx: g ? -l : 0, dz: g ? 0 : -l });
    }

    /* Cuánto falta desde cada celda hasta la caldera, por qué túneles se pasa, y los mecheros de gas:
       en los muros de ese camino cada ocho o nueve metros, y unos pocos entre donde se despierta y la caldera. */
    function caminoDelFuego() {
      const C = fuego.caldera, F = fuego.fogon, en1 = (x, z) => cerca(libre, Math.floor(x / CEL), Math.floor(z / CEL), 4), d = distancias(libre, en1(C.fx, C.fz)), a = en1(F.fx, F.fz), mecheros = [];
      Object.assign(fuego, { dist: d, largo: d[a] * CEL, mecheros, pasa: new Set() });
      const recorre = (dist, de, cada, desde, hasta, pasa) => {
        let c = de, ult = dist[de] - desde / CEL + cada / CEL; while (dist[c] > hasta / CEL) {
          let m = c; for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) { const o = c + j * N + i; if (dist[o] >= 0 && dist[o] < dist[m]) m = o; } if (m === c) break; c = m;
          const i = c % N, j = (c / N) | 0; if (pasa) pasa.add(deSala[Math.min(NT - 1, Math.floor(j / TEJ)) * NT + Math.min(NT - 1, Math.floor(i / TEJ))]);
          if (ult - dist[c] >= cada / CEL && mechero(i, j)) ult = dist[c];
        }
      };
      function mechero(i, j) { // un muro a mano, liso y sin muebles
        const l = []; for (let g = 0; g < 4; g++) { const [dx, dz] = GIROS[g]; let k = 1; while (k < 7 && !en(i - dx * k, j - dz * k)) k++; if (k < 7) l.push([k, g]); } l.sort((a, b) => a[0] - b[0]);
        for (const [k, g] of l) {
          const [dx, dz] = GIROS[g], a = i - dx * k, b = j - dz * k; let liso = true; for (let e = -3; e <= 3; e++) if (en(a + dz * e, b + dx * e) !== 1 || en(a + dx + dz * e, b + dz + dx * e)) liso = false; if (!liso) continue;
          const x = (a + 0.5 + dx * 0.5) * CEL, z = (b + 0.5 + dz * 0.5) * CEL, fx = x + dx * 0.55, fz = z + dz * 0.55; if (muebles.some(m => Math.abs(m.x - x) < m.hx + 0.35 && Math.abs(m.z - z) < m.hz + 0.35) || mecheros.some(m => Math.hypot(m.x - x, m.z - z) < 5) || hojas.some(p => Math.hypot(p.x - x, p.z - z) < 1.2)) continue;
          const f = cerca(libre, Math.floor(fx / CEL), Math.floor(fz / CEL), 3); if (f < 0 || !(dist[f] >= 0)) continue; mecheros.push({ x, z, g, fx, fz }); return true;
        }
        return false;
      }
      recorre(d, a, 8.5, 7, 5, fuego.pasa); const ini = cerca(libre, Math.floor(des0.x / CEL), Math.floor(des0.z / CEL), 4); if (ini >= 0) recorre(d, ini, 15, 9, 6, null);
    }

    // Dónde despiertas y dónde está el papel: a metro y medio, bajo un tubo que alumbra, y desde ahí se ve un ducto sin dintel de por medio.
    function despierta() {
      const luces = tubos.filter(t => t.vive && t.sec < 3 && deSala[Math.floor(t.z / 0.6) * NT + Math.floor(t.x / 0.6)] === inicioSala.i), cercanas = guias.filter(g => Math.abs(g[0] - inicioSala.cx) < 10 && Math.abs(g[1] - inicioSala.cz) < 10), sitios = [];
      if (!luces.length) return null;
      for (let j = inicioSala.z * TEJ + 2; j < (inicioSala.z + inicioSala.h) * TEJ; j++) for (let i = inicioSala.x * TEJ + 2; i < (inicioSala.x + inicioSala.w) * TEJ; i++) if (libre[j * N + i] && dist[j * N + i] >= 0) sitios.push([(i + 0.5) * CEL, (j + 0.5) * CEL]);
      r.baraja(sitios); let pruebas = 0;
      for (const [px, pz] of sitios) {
        if (!luces.some(t => (t.x - px) * (t.x - px) + (t.z - pz) * (t.z - pz) < 1.7 && limpio(px, pz, t.x, t.z))) continue;
        for (const [x, z] of sitios) {
          const d = Math.hypot(px - x, pz - z); if (d < 1.4 || d > 1.9 || !limpio(x, z, px, pz)) continue; if (++pruebas > 240) return null;
          if (nv > 2 || cercanas.some(g => Math.hypot(g[0] - x, g[1] - z) < 7 && limpio(x, z, g[0], g[1]))) return { x, z, px, pz, giro: Math.atan2(x - px, z - pz) };
        }
      }
      return null;
    }

    if (T4 || T5) for (const t of tableros) { // un reloj o una torta a oscuras no se encuentra: su sala siempre tiene al menos una lámpara
      const v = deSala[Math.floor(t.fz / 0.6) * NT + Math.floor(t.fx / 0.6)], l = tubos.filter(u => deSala[Math.floor(u.z / 0.6) * NT + Math.floor(u.x / 0.6)] === v);
      if (l.length && !l.some(u => u.vive)) l.sort((a, b) => (a.x - t.x) ** 2 + (a.z - t.z) ** 2 - (b.x - t.x) ** 2 - (b.z - t.z) ** 2)[0].vive = true;
    }

    if (nv > 1) for (const o of sueltos) if (o.t === "nota") o.n += (nv - 1) * 10; // cada nivel tiene sus hojas: textos.js
    const mapa = {
      nivel: nv, hondo, pozas, vapor, ...(T3 ? { poza, rejas, metas, cuota: aguas.cuota } : {}),
      N, CEL, ALTO: ALTOS[nv], DINTEL, LADO, s, libre, salas, deSala, NT,
      inicio: { x: des0.x, z: des0.z, giro: des0.giro, sala: inicioSala.i }, fono,
      salida, tableros, fuego, casilleros, puertas: hojas, vanos: T4 ? puertas.map(p => ({ x: p.x, z: p.z, eje: p.eje })) : undefined, muebles, tubos, ductos, sueltos, cajones, faltan,
    };
    return T4 && !Hotel.prepara(mapa, { CEL, N, GIROS, azar, camina, cerca, distancias, ve }, sem) ? null : mapa; // el hotel no tiene tableros: hotel.js pone la recepción, los retratos y las pistas
  }

  /* La antesala: donde se elige el nivel caminando. Una sala de espera con cinco
     nichos al frente, cada uno hecho de lo que hay detrás de su puerta. No hay
     tableros, escondites ni nadie más. Es siempre la misma: solo la luz cambia
     (el nicho de una puerta cerrada está apagado). Los circuitos son cuatro: el
     primer nicho va con la sala, porque siempre está abierto, y los dos últimos
     comparten el suyo; main.js apaga aparte el quinto. */
  function sala(semilla) {
    const s = new Uint8Array(N * N).fill(1), X = 24, Z = 35, W = 41, H = 14, F = 3, NX = [25, 30, 35, 40, 45, 50, 55, 60];
    const cava = (i0, i1, j0, j1) => { for (let j = j0; j < j1; j++) for (let i = i0; i < i1; i++) s[j * N + i] = 0; };
    cava(X * TEJ + 1, (X + W) * TEJ, Z * TEJ + 1, (Z + H) * TEJ); for (const x of NX) cava(x * TEJ + 1, (x + 4) * TEJ, (Z - F) * TEJ + 1, Z * TEJ + 1);
    const z0 = ((Z - F) * TEJ + 1) * CEL, niveles = NX.map((x, i) => ({ x: (x + 2) * 0.6 + 0.1, z: z0, g: 0, n: i + 1 }));
    const izq = X * 0.6 + CEL, der = (X + W) * 0.6, fondo = (Z + H) * 0.6, muebles = [];
    const pon = (t, x, z, g, extra) => { const [a, b, h] = MUEBLES[t]; muebles.push({ t, x, z, g, hx: g % 2 ? b : a, hz: g % 2 ? a : b, h, v: 0.4, ...extra }); };
    [24.0, 24.62, 25.24, 26.5].forEach((z, i) => pon("silla", izq + 0.32, z, 1, { v: [0.2, 0.8, 0.8, 0.2][i], gira: [0, 0.06, -0.05, 0.5][i] }));
    pon("bidon", izq + 0.24, 27.4, 1); pon("archivador", izq + 0.36, 22.3, 1, { v: 0.2 }); pon("archivador", izq + 0.36, 22.82, 1, { v: 0.9 });
    pon("banca", der - 0.25, 23.1, 3); pon("banca", der - 0.25, 24.9, 3); pon("cajas", der - 0.42, 28.6, 3); pon("estante", 20.2, fondo - 0.24, 2); pon("silla", 24.9, 26.7, 2, { v: 0.7, gira: 0.7 });
    const deSala = new Int16Array(NT * NT).fill(-1); for (let z = Z - F; z < Z + H; z++) for (let x = X; x < X + W; x++) if (z >= Z || NX.some(n => x >= n && x < n + 4)) deSala[z * NT + x] = 0;
    const q = { i: 0, x: X, z: Z, w: W, h: H, ady: [], sec: 3, d: 0 }; q.cx = (q.x + q.w / 2) * 0.6 + 0.1; q.cz = (q.z + q.h / 2) * 0.6 + 0.1;
    const libre = camina(s, muebles, 2); q.c = cerca(libre, Math.floor(q.cx / CEL), Math.floor(q.cz / CEL), 12);
    const muertos = [[41, 45], [31, 37], [26, 41], [51, 41], [56, 37]], tubos = [];
    for (const z of [37, 41, 45]) for (const x of [26, 31, 36, 41, 46, 51, 56, 61]) tubos.push({ x: (x + 1) * 0.6, z: (z + 0.5) * 0.6, sec: 3, vive: !muertos.some(m => m[0] === x && m[1] === z) });
    NX.forEach((x, i) => i !== 6 && tubos.push({ x: (x + 2) * 0.6, z: (Z - F + 1.5) * 0.6, sec: [3, 0, 0, 1, 1, 2, 2, 2][i], vive: true })); // de a dos por circuito: main.js (electricidad) tapa el que sobra. El de la cumbre no tiene tubo: lo alumbra la nieve (nieve/umbral.js)
    const sueltos = [[20.3, 27.6], [25.6, 23.4], [19.2, 24.9]].map(([x, z], i) => ({ t: "lata", x, z, y: 0.012, g: i * 2.1 }));
    return {
      sala: true, niveles, nivel: 1, hondo: null, pozas: [], vapor: [], semilla: semilla >>> 0, vuelta: 0,
      // De qué nivel es el suelo que hay en un punto: 1 a 8 en los nichos, 0 en la sala.
      zona: (x, z) => (z > Z * 0.6 + 0.15 ? 0 : 1 + NX.slice(1).filter(n => x >= n * 0.6 + 0.1).length),
      nichos: NX.map((x, i) => ({ x0: x * 0.6, x1: (x + 4) * 0.6 + CEL, z0: z0 - CEL, z1: Z * 0.6 + CEL, n: i + 1 })),
      N, CEL, ALTO, DINTEL, LADO, s, libre, salas: [q], deSala, NT, inicio: { x: 22.3, z: 28, giro: 0, sala: 0 }, fono: null,
      salida: niveles[0], tableros: [], casilleros: [], puertas: [], muebles, tubos, ductos: [], sueltos, cajones: [], faltan: [0, 0, 0],
    };
  }

  /* Los túneles: una reja torcida de galerías de 1,6 m con algunos tramos
     derrumbados y salas entre medio. */
  function tuneles(r, salas) {
    const A = 3, linea = () => { const l = [r.ent(5, 7)]; while (l[l.length - 1] + 12 < NT - 9) { const p = l[l.length - 1] + A + r.ent(8, 11); if (p > NT - 8) break; l.push(p); } return l; };
    const X = linea(), Z = linea(), n = X.length, m = Z.length, nodo = (i, j) => j * n + i, tramos = [];
    for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) { if (i + 1 < n) tramos.push([nodo(i, j), nodo(i + 1, j), { x: X[i] + A, z: Z[j], w: X[i + 1] - X[i] - A, h: A }]); if (j + 1 < m) tramos.push([nodo(i, j), nodo(i, j + 1), { x: X[i], z: Z[j] + A, w: A, h: Z[j + 1] - Z[j] - A }]); }
    r.baraja(tramos); let caen = Math.floor(tramos.length * 0.24);
    for (let k = 0; k < tramos.length && caen > 0; k++) { // se derrumba solo si no deja a nadie aislado
      const quedan = tramos.filter((t, i) => i !== k && !t.cae), ve = new Uint8Array(n * m), pila = [0]; ve[0] = 1; let c = 1;
      while (pila.length) { const a = pila.pop(); for (const t of quedan) { const b = t[0] === a ? t[1] : t[1] === a ? t[0] : -1; if (b >= 0 && !ve[b]) { ve[b] = 1; c++; pila.push(b); } } }
      if (c === n * m) { tramos[k].cae = 1; caen--; }
    }
    for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) salas.push({ x: X[i], z: Z[j], w: A, h: A, pasillo: true });
    for (const t of tramos) if (!t.cae) salas.push({ ...t[2], pasillo: true });
    for (let j = 0; j + 1 < m; j++) for (let i = 0; i + 1 < n; i++) if (r() < 0.78) salas.push({ x: X[i] + A, z: Z[j] + A, w: X[i + 1] - X[i] - A, h: Z[j + 1] - Z[j] - A });
    // Ramales que llegan al muro de afuera: en uno está la salida.
    for (let j = 0; j < m; j++) { if (r() < 0.45) salas.push({ x: 0, z: Z[j], w: X[0], h: A, pasillo: true }); if (r() < 0.45) salas.push({ x: X[n - 1] + A, z: Z[j], w: NT - X[n - 1] - A, h: A, pasillo: true }); }
    for (let i = 0; i < n; i++) { if (r() < 0.45) salas.push({ x: X[i], z: 0, w: A, h: Z[0], pasillo: true }); if (r() < 0.45) salas.push({ x: X[i], z: Z[m - 1] + A, w: A, h: NT - Z[m - 1] - A, pasillo: true }); }
  }

  /* El hotel: una reja derecha de pasillos larguísimos, con piezas a los dos
     lados que dan solo al pasillo, y dos salones donde cabría un edificio. Los
     pasillos caen sobre la grilla de los tubos: por eso los múltiplos de 4 y 5. */
  function hotel(r, salas) {
    const Z = [], X = [5 * r.ent(2, 3), 5 * r.ent(7, 8), 5 * r.ent(12, 13)], A = 4, B = 3;
    const arma = l => { const u = l[l.length - 1]; if (u === 68 || u === 72) Z.push(l); if (u < 68) for (const d of [16, 20, 24]) if (u + d <= 72) arma([...l, u + d]); };
    arma([8]); arma([12]); const F = r.uno(Z), n = X.length, m = F.length;
    for (let j = 0; j < m; j++) for (let i = 0; i <= n; i++) {
      const x = i ? X[i - 1] + A : 0, w = (i < n ? X[i] : NT) - x;
      if (i < n) salas.push({ x: X[i], z: F[j], w: A, h: B, pasillo: true });
      salas.push({ x, z: F[j], w, h: B, pasillo: true });
    }
    for (let i = 0; i < n; i++) for (let j = 0; j <= m; j++) { const z = j ? F[j - 1] + B : 0; salas.push({ x: X[i], z, w: A, h: (j < m ? F[j] : NT) - z, pasillo: true }); }
    const manzanas = [];
    for (let j = 0; j <= m; j++) for (let i = 0; i <= n; i++) { const z = j ? F[j - 1] + B : 0, x = i ? X[i - 1] + A : 0; manzanas.push({ x, z, w: (i < n ? X[i] : NT) - x, h: (j < m ? F[j] : NT) - z, dentro: i > 0 && i < n && j > 0 && j < m }); }
    const amplias = r.baraja(manzanas.filter(q => q.dentro)).slice(0, 2);
    for (const q of manzanas) {
      if (amplias.includes(q)) { salas.push({ x: q.x, z: q.z, w: q.w, h: q.h, salon: true }); continue; }
      const filas = q.h > 12 ? [[q.z, q.h >> 1], [q.z + (q.h >> 1), q.h - (q.h >> 1)]] : [[q.z, q.h]];
      for (const [z, h] of filas) { let x = q.x, L = q.w; while (L >= 12) { const a = r.ent(6, Math.min(9, L - 6)); salas.push({ x, z, w: a, h }); x += a; L -= a; } salas.push({ x, z, w: L, h }); }
    }
  }

  function esDeMuro(salas, x, z) {
    if (x % TEJ && z % TEJ) return false;
    for (const q of salas) {
      const x0 = q.x * TEJ, x1 = (q.x + q.w) * TEJ, z0 = q.z * TEJ, z1 = (q.z + q.h) * TEJ;
      if (x < x0 || x > x1 || z < z0 || z > z1) continue;
      if (x === x0 || x === x1 || z === z0 || z === z1) return true;
    }
    return false;
  }

  // Celdas por donde cabe un cuerpo: libres, y con `m` celdas libres alrededor.
  function camina(s, muebles, m) {
    const o = new Uint8Array(N * N), t = new Uint8Array(N * N);
    for (let i = 0; i < N * N; i++) t[i] = s[i] === 1 ? 1 : 0;
    if (muebles) for (const q of muebles) {
      for (let j = Math.floor((q.z - q.hz) / CEL + 0.2); j <= Math.floor((q.z + q.hz) / CEL - 0.2); j++)
        for (let i = Math.floor((q.x - q.hx) / CEL + 0.2); i <= Math.floor((q.x + q.hx) / CEL - 0.2); i++) if (i >= 0 && j >= 0 && i < N && j < N) t[j * N + i] = 1;
    }
    for (let z = 0; z < N; z++) for (let x = 0; x < N; x++) {
      if (t[z * N + x]) continue;
      let bien = 1;
      for (let j = -m + 1; j < m && bien; j++) for (let i = -m + 1; i < m; i++) {
        const a = x + i, b = z + j;
        if (a < 0 || b < 0 || a >= N || b >= N || t[b * N + a]) { bien = 0; break; }
      }
      o[z * N + x] = bien;
    }
    return o;
  }

  function cerca(libre, x, z, radio) {
    let mejor = -1, md = 1e9;
    for (let j = -radio; j <= radio; j++) for (let i = -radio; i <= radio; i++) {
      const a = x + i, b = z + j;
      if (a < 0 || b < 0 || a >= N || b >= N || !libre[b * N + a]) continue;
      const d = i * i + j * j;
      if (d < md) { md = d; mejor = b * N + a; }
    }
    return mejor;
  }

  // Distancia a pie (en celdas) desde `c`, por cubetas: 5 de lado, 7 en diagonal.
  const CUB = 8, VEC = [1, -1, N, -N, N + 1, N - 1, 1 - N, -1 - N], VX = [0, 0, 0, 0, 1, -1, 1, -1], VZ = [0, 0, 0, 0, N, N, -N, -N];
  let colas = null; const marcas = new Int32Array(N * N);
  function distancias(libre, c, tope, sal) {
    const d = sal || new Float32Array(N * N);
    d.fill(-1);
    if (c < 0) return d;
    if (!colas) { colas = []; for (let i = 0; i < CUB; i++) colas.push(new Int32Array(N * N)); }
    const n = new Int32Array(CUB), t = marcas.fill(1 << 29);
    const lim = tope ? tope / CEL * 5 : 1 << 28;
    t[c] = 0; colas[0][n[0]++] = c;
    let vacias = 0;
    for (let v = 0; vacias < CUB && v < lim; v++) {
      const k = v % CUB, q = colas[k];
      if (!n[k]) { vacias++; continue; }
      vacias = 0;
      const cuantos = n[k]; n[k] = 0;
      for (let i = 0; i < cuantos; i++) {
        const a = q[i];
        if (t[a] !== v || d[a] >= 0) continue;
        d[a] = v / 5;
        // El borde de la planta es siempre muro: los vecinos existen.
        for (let e = 0; e < 8; e++) {
          const b = a + VEC[e];
          if (!libre[b] || d[b] >= 0) continue;
          if (e >= 4 && (!libre[a + VX[e]] || !libre[a + VZ[e]])) continue;
          const w = v + (e < 4 ? 5 : 7);
          if (w < t[b]) { t[b] = w; const h = w & 7; colas[h][n[h]++] = b; }
        }
      }
    }
    return d;
  }

  // Cuántos metros hay libres desde un punto en una dirección (a la altura de los ojos).
  function rayo(s, x, z, dx, dz, max) {
    let i = Math.floor(x / CEL), j = Math.floor(z / CEL);
    const pi = dx > 0 ? 1 : -1, pj = dz > 0 ? 1 : -1;
    const ax = dx ? Math.abs(CEL / dx) : 1e9, az = dz ? Math.abs(CEL / dz) : 1e9;
    let tx = dx ? ((dx > 0 ? (i + 1) * CEL - x : x - i * CEL) / Math.abs(dx)) : 1e9, tz = dz ? ((dz > 0 ? (j + 1) * CEL - z : z - j * CEL) / Math.abs(dz)) : 1e9, t = 0;
    while (t < max) {
      if (i < 0 || j < 0 || i >= N || j >= N || s[j * N + i] === 1) return t;
      if (tx < tz) { t = tx; tx += ax; i += pi; } else { t = tz; tz += az; j += pj; }
    }
    return max;
  }
  function ve(s, x0, z0, x1, z1) {
    const dx = x1 - x0, dz = z1 - z0, l = Math.sqrt(dx * dx + dz * dz);
    return l < 0.01 || rayo(s, x0, z0, dx / l, dz / l, l) >= l;
  }
  function despejado(s, x, z, m) {
    for (let j = Math.floor((z - m) / CEL); j <= Math.floor((z + m) / CEL); j++) for (let i = Math.floor((x - m) / CEL); i <= Math.floor((x + m) / CEL); i++) if (i > 0 && j > 0 && i < N - 1 && j < N - 1 && s[j * N + i] === 1) return false;
    return true;
  }

  // Un ducto por el cielo, de la salida al tablero: camino con pocas vueltas, sobre palmetas.
  function ducto(s, salida, t, k) {
    const G = NT, cx = v => Math.max(0, Math.min(G - 1, Math.floor((v - 0.2) / 0.6)));
    const a0 = [cx(salida.x + GIROS[salida.g][0] * 0.5), cx(salida.z + GIROS[salida.g][1] * 0.5)], b0 = [cx(t.fx), cx(t.fz)];
    const des = (k - 1) * 0.13;
    const pasa = (x, z, dx, dz) => { // del centro de una palmeta al de la vecina no hay muro entero
      for (let i = 0; i <= 3; i++) if (s[(z * TEJ + 2 + dz * i) * N + x * TEJ + 2 + dx * i] === 1) return false;
      return true;
    };
    const D = [[1, 0], [-1, 0], [0, 1], [0, -1]], costo = new Float32Array(G * G * 4).fill(1e9), de = new Int32Array(G * G * 4).fill(-1);
    const cub = []; const mete = (c, e) => { (cub[c] || (cub[c] = [])).push(e); };
    for (let d = 0; d < 4; d++) { const e = (a0[1] * G + a0[0]) * 4 + d; costo[e] = 0; mete(0, e); }
    let fin = -1;
    for (let c = 0; c < cub.length && fin < 0; c++) for (const e of cub[c] || []) {
      if (costo[e] !== c) continue;
      const d = e & 3, p = e >> 2, x = p % G, z = (p / G) | 0;
      if (x === b0[0] && z === b0[1]) { fin = e; break; }
      for (let q = 0; q < 4; q++) {
        const nx = x + D[q][0], nz = z + D[q][1];
        if (nx < 0 || nz < 0 || nx >= G || nz >= G || !pasa(x, z, D[q][0], D[q][1])) continue;
        const f = (nz * G + nx) * 4 + q, w = c + 1 + (q === d ? 0 : 5);
        if (w < costo[f]) { costo[f] = w; de[f] = e; mete(w, f); }
      }
    }
    if (fin < 0) return null;
    const pts = [];
    for (let e = fin; e >= 0; e = de[e]) { const p = e >> 2; pts.push([(p % G + 0.5) * 0.6 + 0.2 + des, ((p / G | 0) + 0.5) * 0.6 + 0.2 + des]); }
    pts.reverse();
    // Solo las esquinas, y las dos puntas pegadas a su muro.
    const o = [];
    pts.forEach((p, i) => { const a = pts[i - 1], b = pts[i + 1]; if (!a || !b || Math.abs((p[0] - a[0]) * (b[1] - p[1]) - (p[1] - a[1]) * (b[0] - p[0])) > 1e-6) if (!a || Math.abs(p[0] - a[0]) + Math.abs(p[1] - a[1]) > 1e-6) o.push(p); });
    const pega = (p, q, g) => g % 2 ? [q.x, p[1]] : [p[0], q.z];
    const pIni = o[0], pFin = o[o.length - 1];
    const m0 = pega(pIni, salida, salida.g), w = { x: t.x - GIROS[t.g][0] * 0.03, z: t.z - GIROS[t.g][1] * 0.03 };
    // Al llegar al tablero, el ducto se alinea con él y baja.
    const al = t.g % 2 ? [pFin[0], t.z] : [t.x, pFin[1]];
    return [m0, ...o, al, [w.x, w.z]];
  }

  return { EXTRA, genera, sala, azar, distancias, camina, cerca, rayo, ve, CEL, N, NT, LADO, ALTO, ALTOS, NIVELES, HONDO, HONDURA: Piscinas.HONDURA, DINTEL, MUEBLES, GIROS, TEJ };
});
