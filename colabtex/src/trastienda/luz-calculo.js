/* Luz con rebotes, calculada al empezar la partida (el lugar es nuevo cada vez,
   así que no puede venir hecha). Radiosidad por rayos sobre la planta: cada
   punto del piso, el cielo y los muros recibe la luz directa de los tubos, con
   sombra de muros y muebles, y después tres rebotes.

   Se guarda aparte lo que aporta cada circuito (tres tableros + los tubos que
   parpadean): apagar uno es bajar un número, y los rebotes calzan solos.

   Corre en varios workers (luz-obrero.js) o en Node para las pruebas. */
export const FILAS = 12; // puntos de luz en los 2,7 m de un muro
const PI = Math.PI;
const RHOS = [null, { muro: 0.6, cielo: 0.7, piso: 0.24, mueble: 0.35 }, { muro: 0.34, cielo: 0.28, piso: 0.2, mueble: 0.3 }, { muro: 0.68, cielo: 0.6, piso: 0.52, mueble: 0.45 }, { muro: 0.3, cielo: 0.62, piso: 0.16, mueble: 0.28 }, { muro: 0.62, cielo: 0.7, piso: 0.42, mueble: 0.5 }, { muro: 0.5, cielo: 0.68, piso: 0.36, mueble: 0.45 }, null, { muro: 0.6, cielo: 0.5, piso: 0.5, mueble: 0.4 }]; // cuánta luz devuelve cada cosa, por nivel

/* Las caras de muro, en tiras: cada tira es un rectángulo de la hoja de luz. */
export function tiras(m) {
  const { N, s } = m, o = [];
  const v = (x, z) => (x < 0 || z < 0 || x >= N || z >= N ? 1 : s[z * N + x]);
  // g: hacia dónde mira la cara (0 +z, 1 +x, 2 −z, 3 −x)
  const DX = [0, 1, 0, -1], DZ = [1, 0, -1, 0];
  for (let g = 0; g < 4; g++) for (let a = 0; a < N; a++) {
    let ini = -1, tipo = 0;
    for (let b = 0; b <= N; b++) {
      const x = g % 2 ? a : b, z = g % 2 ? b : a;
      let t = 0;
      if (b < N) { const c = v(x, z), d = v(x + DX[g], z + DZ[g]); if (c === 1 && d === 0) t = 1; else if (c === 1 && d === 2) t = 2; else if (c === 2 && d === 0) t = 3; }
      if (t !== tipo) { if (tipo) o.push({ g, a, b0: ini, n: b - ini, tipo }); ini = b; tipo = t; }
    }
  }
  // Acomodarlas en una hoja de 1024 de ancho, con un borde de un punto.
  const W = 1024; let x = 0, y = 0;
  o.sort((p, q) => q.n - p.n);
  for (const t of o) { if (x + t.n + 2 > W) { x = 0; y += FILAS + 2; } t.u = x + 1; t.v = y + 1; x += t.n + 2; }
  return { lista: o, W, H: y + FILAS + 2 };
}

export function prepara(m, hoja) {
  const { N, CEL, s } = m, NN = N * N;
  const cara = new Int32Array(NN * 4).fill(-1);
  hoja.lista.forEach(t => { for (let i = 0; i < t.n; i++) { const b = t.b0 + i, x = t.g % 2 ? t.a : b, z = t.g % 2 ? b : t.a; cara[(z * N + x) * 4 + t.g] = t.v * hoja.W + t.u + i; } });
  // Muebles por celda
  const cab = new Int32Array(NN).fill(-1), sig = [], cual = [];
  m.muebles.forEach((q, i) => {
    for (let z = Math.max(0, Math.floor((q.z - q.hz) / CEL)); z <= Math.min(N - 1, Math.floor((q.z + q.hz) / CEL)); z++)
      for (let x = Math.max(0, Math.floor((q.x - q.hx) / CEL)); x <= Math.min(N - 1, Math.floor((q.x + q.hx) / CEL)); x++) { sig.push(cab[z * N + x]); cual.push(i); cab[z * N + x] = sig.length - 1; }
  });
  // Un escritorio, una silla o una mesa dejan pasar luz por debajo: solo cuenta la cubierta.
  const cajas = m.muebles.map(q => {
    if (q.mio || q.t === "percha" || q.t === "carrito" || q.t === "mando") return [-9, -9, -9, -9.01, -9, -9]; // lo que se bota, o es puro alambre, no deja sombra fija
    const hueco = { escritorio: 0.62, mesa: 0.66, silla: 0.4, silla_alta: 1.3, caballito: 0.3 }[q.t] || 0;
    return [q.x - q.hx, hueco, q.z - q.hz, q.x + q.hx, q.t === "silla" ? 0.5 : q.t === "cama" ? 0.55 : q.h, q.z + q.hz];
  });
  // Puntos: piso (0..NN), cielo (NN..2NN), hoja de muros
  const T = NN * 2 + hoja.W * hoja.H;
  const px = new Float32Array(T), py = new Float32Array(T), pz = new Float32Array(T), nor = new Int8Array(T).fill(-1);
  for (let z = 0; z < N; z++) for (let x = 0; x < N; x++) {
    const i = z * N + x; if (s[i] === 1) continue;
    px[i] = px[NN + i] = (x + 0.5) * CEL; pz[i] = pz[NN + i] = (z + 0.5) * CEL; py[i] = 0.004; py[NN + i] = (s[i] === 2 ? m.DINTEL : m.ALTO) - 0.004; nor[i] = 4; nor[NN + i] = 5;
  }
  const DX = [0, 1, 0, -1], DZ = [1, 0, -1, 0];
  hoja.lista.forEach(t => {
    for (let f = 0; f < FILAS; f++) for (let i = 0; i < t.n; i++) {
      const k = NN * 2 + (t.v + f) * hoja.W + t.u + i, b = (t.b0 + i + 0.5) * CEL, y = (f + 0.5) / FILAS * m.ALTO;
      if (t.tipo === 2 && y > m.DINTEL || t.tipo === 3 && y < m.DINTEL) continue;
      const a = (t.a + (t.g < 2 ? 1 : 0)) * CEL + (t.g < 2 ? 1 : -1) * 0.004;
      px[k] = t.g % 2 ? a : b; pz[k] = t.g % 2 ? b : a; py[k] = y; nor[k] = t.g;
    }
  });
  void DX; void DZ;
  return { m, rho: RHOS[m.nivel || 1], hoja, cara, cab, sig: Int32Array.from(sig), cual: Int32Array.from(cual), cajas, T, NN, px, py, pz, nor };
}

/* Un rayo: deja en `gol` el punto de luz que toca y qué es. */
const gol = { i: -1, rho: 0, t: 0 };
function traza(P, ox, oy, oz, dx, dy, dz, max) {
  const { N, CEL, s, ALTO, DINTEL } = P.m, RHO = P.rho;
  let i = Math.floor(ox / CEL), j = Math.floor(oz / CEL);
  const si = dx > 0 ? 1 : -1, sj = dz > 0 ? 1 : -1, ix = dx ? 1 / dx : 1e9, iz = dz ? 1 / dz : 1e9;
  const ax = Math.abs(CEL * ix), az = Math.abs(CEL * iz);
  let tx = dx ? ((dx > 0 ? i + 1 : i) * CEL - ox) * ix : 1e9, tz = dz ? ((dz > 0 ? j + 1 : j) * CEL - oz) * iz : 1e9;
  const ty = dy > 1e-6 ? (ALTO - oy) / dy : dy < -1e-6 ? -oy / dy : 1e9;
  let t = 0, lado = -1;
  for (;;) {
    const c = j * N + i, v = s[c];
    if (v === 1) { gol.i = P.cara[c * 4 + lado]; if (gol.i >= 0) { let f = ((oy + dy * t) / ALTO * FILAS) | 0; f = f < 0 ? 0 : f >= FILAS ? FILAS - 1 : f; gol.i += P.NN * 2 + f * P.hoja.W; } gol.rho = RHO.muro; gol.t = t; return true; }
    const sale = tx < tz ? tx : tz;
    if (v === 2) {
      const y0 = oy + dy * t, y1 = oy + dy * (sale < ty ? sale : ty);
      if (y0 > DINTEL && lado >= 0) { gol.i = P.cara[c * 4 + lado]; if (gol.i >= 0) { let f = (y0 / ALTO * FILAS) | 0; gol.i += P.NN * 2 + (f >= FILAS ? FILAS - 1 : f) * P.hoja.W; } gol.rho = RHO.muro; gol.t = t; return true; }
      if (y1 > DINTEL) { gol.i = P.NN + c; gol.rho = RHO.muro; gol.t = (DINTEL - oy) / dy; return true; }
    }
    for (let e = P.cab[c]; e >= 0; e = P.sig[e]) {
      const b = P.cajas[P.cual[e]];
      const x0 = (b[0] - ox) * ix, x1 = (b[3] - ox) * ix, z0 = (b[2] - oz) * iz, z1 = (b[5] - oz) * iz, iy = dy ? 1 / dy : 1e9, y0 = (b[1] - oy) * iy, y1 = (b[4] - oy) * iy;
      const en = Math.max(Math.min(x0, x1), Math.min(z0, z1), Math.min(y0, y1)), sa = Math.min(Math.max(x0, x1), Math.max(z0, z1), Math.max(y0, y1));
      if (en < sa && sa > 1e-3 && en < max) { if (en < 1e-3) continue; gol.i = c; gol.rho = RHO.mueble; gol.t = en; return en < max; }
    }
    if (ty <= sale) { gol.i = (dy > 0 ? P.NN : 0) + c; gol.rho = dy > 0 ? RHO.cielo : RHO.piso; gol.t = ty; return ty < max; }
    if (sale >= max) return false;
    t = sale;
    if (tx < tz) { tx += ax; i += si; lado = si > 0 ? 3 : 1; } else { tz += az; j += sj; lado = sj > 0 ? 2 : 0; }
  }
}

const NX = [0, 1, 0, -1, 0, 0], NY = [0, 0, 0, 0, 1, -1], NZ = [1, 0, -1, 0, 0, 0];

/* Luz directa en una lista de puntos → 4 números por punto (uno por circuito). */
export function directa(P, de, pasoI, sal) {
  const { tubos } = P.m, viv = tubos.filter(t => t.vive), R = 10.5, y = P.m.ALTO - 0.03, A = 1.2 * 0.6;
  const LADO = 5, G = Math.ceil(P.m.LADO / LADO), casa = Array.from({ length: G * G }, () => []);
  viv.forEach(t => { for (let b = 0; b < G; b++) for (let a = 0; a < G; a++) { const dx = Math.max(a * LADO - t.x, t.x - (a + 1) * LADO, 0), dz = Math.max(b * LADO - t.z, t.z - (b + 1) * LADO, 0); if (dx * dx + dz * dz < R * R) casa[b * G + a].push(t); } });
  for (let i = de, o = 0; i < P.T; i += pasoI, o += 4) {
    const n = P.nor[i]; if (n < 0 || n === 5) continue;
    const x = P.px[i], h = P.py[i], z = P.pz[i], giro = (i * 0.618034) % 1;
    for (const l of casa[Math.min(G - 1, (z / LADO) | 0) * G + Math.min(G - 1, (x / LADO) | 0)]) {
      const cx = l.x - x, cz = l.z - z, cy = y - h, d2 = cx * cx + cz * cz + cy * cy;
      if (d2 > R * R) continue;
      const cs = NX[n] * cx + NY[n] * cy + NZ[n] * cz; if (cs < -0.6) continue;
      if (A * cy * Math.max(cs, 0.1) / (d2 * d2) < 0.0006) continue;
      let e = 0, tapa = 0;
      for (let k = 0; k < 6; k++) {
        const u = ((k % 3 + (giro + k * 0.37) % 1) / 3 - 0.5) * 1.16, w = (((k / 3 | 0) + (giro * 7 + k * 0.71) % 1) / 2 - 0.5) * 0.56;
        const ax = cx + u, az = cz + w, q2 = ax * ax + az * az + cy * cy, q = Math.sqrt(q2), c = NX[n] * ax + NY[n] * cy + NZ[n] * az;
        if (c <= 0) continue;
        if (k === 3 && tapa === 3) break; // tres de tres tapadas: no se ve
        if (traza(P, x, h, z, ax / q, cy / q, az / q, q - 0.02)) { tapa++; continue; }
        e += cy * c / (q2 * q2);
      }
      sal[o + l.sec] += e * A / 6 * 9.5;
    }
  }
}

/* Un rebote: lo que llega de lo que ya está iluminado. */
export function rebote(P, luz, de, pasoI, sal, R) {
  const MAX = 60;
  const dirs = [];
  for (let k = 0; k < R; k++) { const u = (k + 0.5) / R, r = Math.sqrt(u); dirs.push([r, Math.sqrt(1 - u), k * 2.399963]); }
  for (let i = de, o = 0; i < P.T; i += pasoI, o += 4) {
    const n = P.nor[i]; if (n < 0) continue;
    // Giro por punto en trama de 4×4: el filtro de después la borra.
    const w = i < P.NN * 2 ? P.m.N : P.hoja.W, base = i < P.NN * 2 ? i % P.NN : i - P.NN * 2, bx = base % w, by = (base / w) | 0;
    const giro = (((bx & 3) * 4 + (by & 3) * 7 + ((bx ^ by) & 1) * 3) % 16) / 16 * 2.399963 * 2.7;
    const x = P.px[i], y = P.py[i], z = P.pz[i];
    let a = 0, b = 0, c = 0, d = 0;
    for (let k = 0; k < R; k++) {
      const [r, h, f0] = dirs[k], f = f0 + giro, p = r * Math.cos(f), q = r * Math.sin(f);
      let dx, dy, dz;
      if (n >= 4) { dx = p; dz = q; dy = n === 4 ? h : -h; } else if (n % 2) { dx = n === 1 ? h : -h; dy = p; dz = q; } else { dz = n === 0 ? h : -h; dy = p; dx = q; }
      if (!traza(P, x, y, z, dx, dy, dz, MAX) || gol.i < 0) continue;
      const g = gol.i * 4, m = gol.rho; a += luz[g] * m; b += luz[g + 1] * m; c += luz[g + 2] * m; d += luz[g + 3] * m;
    }
    sal[o] = a / R; sal[o + 1] = b / R; sal[o + 2] = c / R; sal[o + 3] = d / R;
  }
}

/* Suaviza sin cruzar muros: promedio de 4×4 (la trama del rebote). */
export function suaviza(P, e) {
  const { N } = P.m, o = new Float32Array(e.length);
  const pasa = (base, w, h, cond) => {
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const i = base + y * w + x; if (P.nor[i] < 0) continue;
      let k = 0, a = 0, b = 0, c = 0, d = 0;
      for (let v = -2; v < 3; v++) for (let u = -2; u < 3; u++) {
        const p = x + u, q = y + v; if (p < 0 || q < 0 || p >= w || q >= h) continue;
        const j = base + q * w + p; if (P.nor[j] !== P.nor[i] || !cond(i, j, x, y, p, q)) continue;
        const m = (u === -2 || u === 2 ? 0.5 : 1) * (v === -2 || v === 2 ? 0.5 : 1);
        k += m; a += e[j * 4] * m; b += e[j * 4 + 1] * m; c += e[j * 4 + 2] * m; d += e[j * 4 + 3] * m;
      }
      o[i * 4] = a / k; o[i * 4 + 1] = b / k; o[i * 4 + 2] = c / k; o[i * 4 + 3] = d / k;
    }
  };
  const s = P.m.s;
  const llega = (i, j, x, y, p, q) => { // sin muro entremedio, en ninguna de las dos escuadras
    for (let a = Math.min(x, p); a <= Math.max(x, p); a++) if (s[y * N + a] === 1 || s[q * N + a] === 1) return false;
    for (let b = Math.min(y, q); b <= Math.max(y, q); b++) if (s[b * N + x] === 1 || s[b * N + p] === 1) return false;
    return true;
  };
  pasa(0, N, N, llega); pasa(P.NN, N, N, llega);
  pasa(P.NN * 2, P.hoja.W, P.hoja.H, (i, j) => Math.abs(P.px[i] - P.px[j]) + Math.abs(P.pz[i] - P.pz[j]) < 0.5);
  return o;
}

/* Sondas: la luz que recibiría un objeto suelto, por sus seis lados. */
export const SONDA = 0.6;
export function sondas(P, luz, de, pasoI, sal) {
  const G = Math.ceil(P.m.LADO / SONDA), { N, CEL, s } = P.m, R = 26;
  for (let i = de, o = 0; i < G * G * 2; i += pasoI, o += 24) {
    const c = i % (G * G), x = (c % G + 0.5) * SONDA, z = ((c / G | 0) + 0.5) * SONDA, y = i < G * G ? 0.55 : 1.65;
    if (s[((z / CEL) | 0) * N + ((x / CEL) | 0)] === 1) continue;
    for (let n = 0; n < 6; n++) for (let k = 0; k < R; k++) {
      const u = (k + 0.5) / R, r = Math.sqrt(u), h = Math.sqrt(1 - u), f = k * 2.399963 + i, p = r * Math.cos(f), q = r * Math.sin(f);
      let dx, dy, dz;
      if (n >= 4) { dx = p; dz = q; dy = n === 4 ? h : -h; } else if (n % 2) { dx = n === 1 ? h : -h; dy = p; dz = q; } else { dz = n === 0 ? h : -h; dy = p; dx = q; }
      if (!traza(P, x, y, z, dx, dy, dz, 60) || gol.i < 0) continue;
      for (let e = 0; e < 4; e++) sal[o + n * 4 + e] += luz[gol.i * 4 + e] * gol.rho / R;
      // El tubo mismo, si el rayo lo toca
      if (gol.i >= P.NN && gol.i < P.NN * 2 && P.tubo) { const t = P.tubo[gol.i - P.NN]; if (t) sal[o + n * 4 + t - 1] += 9.5 / R * 3.14; }
    }
  }
}
export function marcaTubos(P) {
  const { N, CEL, tubos } = P.m; P.tubo = new Uint8Array(P.NN);
  for (const t of tubos) if (t.vive) for (let z = Math.floor((t.z - 0.3) / CEL + 0.5); z < Math.floor((t.z + 0.3) / CEL + 0.5); z++) for (let x = Math.floor((t.x - 0.6) / CEL + 0.5); x < Math.floor((t.x + 0.6) / CEL + 0.5); x++) P.tubo[z * N + x] = t.sec + 1;
}
