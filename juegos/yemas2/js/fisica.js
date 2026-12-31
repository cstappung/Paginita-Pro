// Física y caminos de Yemas 2. Puro: sin Three ni DOM (los tests lo cargan
// desde Node). Todo lo sólido son cajas alineadas a los ejes:
//   { x0, y0, z0, x1, y1, z1, puerta?, vidrio?, soloJugador?, material? }
// `puerta`: id de la puerta que la quita al abrirse. `soloJugador`: tapa el
// paso a los huevos pero no a las balas ni a los zombis (las ventanas); con
// `muro` tampoco pasan los zombis (baranda y rejas).

const CELDA = 4;
const clave = (i, k) => i * 4096 + k;

export class Solidos {
  constructor(cajas) {
    this.cajas = cajas;
    this.abiertas = new Set();
    this.rejilla = new Map();
    this.sello = 0;
    this.marca = new Int32Array(cajas.length);
    cajas.forEach((c, n) => {
      for (let i = Math.floor(c.x0 / CELDA); i <= Math.floor(c.x1 / CELDA); i++)
        for (let k = Math.floor(c.z0 / CELDA); k <= Math.floor(c.z1 / CELDA); k++) {
          const q = clave(i + 1024, k + 1024);
          let l = this.rejilla.get(q);
          if (!l) this.rejilla.set(q, l = []);
          l.push(n);
        }
    });
  }
  abre(id) { this.abiertas.add(id); }
  activa(c) { return !c.puerta || !this.abiertas.has(c.puerta); }

  // Las cajas que tocan un rectángulo del plano, sin repetir.
  cerca(x0, z0, x1, z1, sal) {
    sal.length = 0;
    const s = ++this.sello;
    for (let i = Math.floor(x0 / CELDA); i <= Math.floor(x1 / CELDA); i++)
      for (let k = Math.floor(z0 / CELDA); k <= Math.floor(z1 / CELDA); k++) {
        const l = this.rejilla.get(clave(i + 1024, k + 1024));
        if (!l) continue;
        for (const n of l) {
          if (this.marca[n] === s) continue;
          this.marca[n] = s;
          const c = this.cajas[n];
          if (this.activa(c)) sal.push(c);
        }
      }
    return sal;
  }

  // Suelo bajo un disco: la cima más alta que no pase de `techo`.
  suelo(x, z, r, techo) {
    let y = -100;
    for (const c of this.cerca(x - r, z - r, x + r, z + r, _l2)) {
      if (c.y1 > techo || c.y1 <= y) continue;
      const dx = x - Math.max(c.x0, Math.min(x, c.x1)), dz = z - Math.max(c.z0, Math.min(z, c.z1));
      if (dx * dx + dz * dz < r * r) y = c.y1;
    }
    return y;
  }
  // ¿Cabe un cilindro parado aquí?
  cabe(x, y, z, r, alto, jugador = false) {
    for (const c of this.cerca(x - r, z - r, x + r, z + r, _l2)) {
      if (c.soloJugador && !jugador && !c.muro) continue;
      if (c.y1 <= y + 0.02 || c.y0 >= y + alto) continue;
      const dx = x - Math.max(c.x0, Math.min(x, c.x1)), dz = z - Math.max(c.z0, Math.min(z, c.z1));
      if (dx * dx + dz * dz < r * r) return false;
    }
    return true;
  }

  // Mueve un cilindro: p {x,y,z} (pies), v {x,y,z}. Sube solo los escalones.
  mueve(p, v, dt, { r = 0.38, alto = 1.6, escalon = 0.45, gravedad = 21, jugador = true, enSuelo = true } = {}) {
    const largo = Math.hypot(v.x, v.z) * dt;
    const pasos = Math.max(1, Math.ceil(largo / (r * 0.6)));
    const h = dt / pasos;
    let suelo = enSuelo, choco = false;
    for (let n = 0; n < pasos; n++) {
      const x = p.x + v.x * h, z = p.z + v.z * h;
      p.x = x; p.z = z;
      const lista = this.cerca(x - r - 0.1, z - r - 0.1, x + r + 0.1, z + r + 0.1, _l1);
      for (let vuelta = 0; vuelta < 3; vuelta++) {
        let toco = false;
        for (const c of lista) {
          if (c.soloJugador && !jugador && !c.muro) continue;
          if (c.y0 >= p.y + alto || c.y1 <= p.y + 0.02) continue;
          // Un escalón: se sube si arriba cabe.
          const px = Math.max(c.x0, Math.min(p.x, c.x1)), pz = Math.max(c.z0, Math.min(p.z, c.z1));
          let dx = p.x - px, dz = p.z - pz;
          const d2 = dx * dx + dz * dz;
          if (d2 >= r * r) continue;
          if (c.y1 - p.y <= escalon && (suelo || v.y <= 0) && this.cabe(p.x, c.y1 + 0.01, p.z, r * 0.8, alto, jugador)) {
            p.y = c.y1; suelo = true; if (v.y < 0) v.y = 0;
            continue;
          }
          toco = choco = true;
          if (d2 > 1e-8) {
            const d = Math.sqrt(d2);
            dx /= d; dz /= d;
            p.x += dx * (r - d); p.z += dz * (r - d);
          } else {
            // Quedó adentro: por el lado más corto.
            const s = [p.x - c.x0 + r, c.x1 - p.x + r, p.z - c.z0 + r, c.z1 - p.z + r];
            const m = s.indexOf(Math.min(...s));
            dx = dz = 0;
            if (m === 0) { p.x -= s[0]; dx = -1; } else if (m === 1) { p.x += s[1]; dx = 1; }
            else if (m === 2) { p.z -= s[2]; dz = -1; } else { p.z += s[3]; dz = 1; }
          }
          const vn = v.x * dx + v.z * dz;
          if (vn < 0) { v.x -= dx * vn; v.z -= dz * vn; }
        }
        if (!toco) break;
      }
    }
    // Vertical.
    v.y -= gravedad * dt;
    let y = p.y + v.y * dt;
    const piso = this.suelo(p.x, p.z, r * 0.8, p.y + 0.06);
    if (v.y <= 0) {
      // Bajando una escalera no se despega del piso.
      if (y <= piso + 0.001 || (suelo && p.y - piso <= escalon + 0.02)) { y = piso; v.y = 0; suelo = true; } else suelo = false;
    } else {
      suelo = false;
      for (const c of this.cerca(p.x - r, p.z - r, p.x + r, p.z + r, _l2)) {
        if (c.y0 < p.y + alto - 0.05 || c.y0 > y + alto) continue;
        if (p.x + r * 0.8 > c.x0 && p.x - r * 0.8 < c.x1 && p.z + r * 0.8 > c.z0 && p.z - r * 0.8 < c.z1) { y = c.y0 - alto; v.y = 0; }
      }
    }
    p.y = y;
    return { suelo, choco };
  }

  // ¿Hay algo a lo que encaramarse justo delante? Devuelve dónde quedarían los
  // pies, o null. `piso` es el último suelo pisado: desde ahí se cuenta lo
  // alto, para que saltar y trepar no se sumen. Si la cosa es angosta y del
  // otro lado hay piso, se pasa por encima.
  trepa(p, dx, dz, { r = 0.36, piso = p.y, min = 0.55, max = 1.5, alto = 1.05 } = {}) {
    for (const a of [r + 0.12, r + 0.32, r + 0.55]) {
      const x = p.x + dx * a, z = p.z + dz * a, y = this.suelo(x, z, 0.12, piso + max);
      if (y - p.y < min || y - piso > max) continue;
      if (!this.cabe(p.x, y + 0.02, p.z, r * 0.8, alto, true)) return null; // un techo encima
      for (const b of [a + 0.3, a + 0.12, a]) {
        const X = p.x + dx * b, Z = p.z + dz * b;
        if (this.cabe(X, y + 0.02, Z, r * 0.85, alto, true) && this.suelo(X, Z, r * 0.8, y + 0.06) > y - 0.05) return { x: X, y, z: Z };
      }
    }
    return null;
  }

  // Rayo contra lo sólido. Devuelve la distancia (o `max`) y deja en `golpe`
  // la caja y la normal.
  rayo(o, d, max, golpe = null) {
    let mejor = max, cual = null, eje = 0;
    const s = ++this.sello;
    const mira = (l) => {
      for (const n of l) {
        if (this.marca[n] === s) continue;
        this.marca[n] = s;
        const c = this.cajas[n];
        if (c.soloJugador || !this.activa(c)) continue;
        let t0 = 0, t1 = mejor, e = -1;
        let a, b, inv;
        inv = 1 / d.x; a = (c.x0 - o.x) * inv; b = (c.x1 - o.x) * inv; if (a > b) { const w = a; a = b; b = w; }
        if (a > t0) { t0 = a; e = 0; } if (b < t1) t1 = b; if (!(t0 <= t1)) continue;
        inv = 1 / d.y; a = (c.y0 - o.y) * inv; b = (c.y1 - o.y) * inv; if (a > b) { const w = a; a = b; b = w; }
        if (a > t0) { t0 = a; e = 1; } if (b < t1) t1 = b; if (!(t0 <= t1)) continue;
        inv = 1 / d.z; a = (c.z0 - o.z) * inv; b = (c.z1 - o.z) * inv; if (a > b) { const w = a; a = b; b = w; }
        if (a > t0) { t0 = a; e = 2; } if (b < t1) t1 = b; if (!(t0 <= t1)) continue;
        if (e < 0) continue; // parte adentro: no cuenta
        if (t0 < mejor) { mejor = t0; cual = c; eje = e; }
      }
    };
    // Celdas del plano que cruza el rayo.
    let i = Math.floor(o.x / CELDA), k = Math.floor(o.z / CELDA);
    const si = d.x > 0 ? 1 : -1, sk = d.z > 0 ? 1 : -1;
    const ax = Math.abs(d.x) > 1e-9, az = Math.abs(d.z) > 1e-9;
    let tx = ax ? ((i + (si > 0 ? 1 : 0)) * CELDA - o.x) / d.x : Infinity;
    let tz = az ? ((k + (sk > 0 ? 1 : 0)) * CELDA - o.z) / d.z : Infinity;
    const px = ax ? CELDA / Math.abs(d.x) : Infinity, pz = az ? CELDA / Math.abs(d.z) : Infinity;
    for (let n = 0; n < 200; n++) {
      const l = this.rejilla.get(clave(i + 1024, k + 1024));
      if (l) mira(l);
      const t = Math.min(tx, tz);
      if (t > mejor) break;
      if (tx < tz) { i += si; tx += px; } else { k += sk; tz += pz; }
    }
    if (golpe) {
      golpe.caja = cual; golpe.t = mejor;
      golpe.nx = golpe.ny = golpe.nz = 0;
      if (cual) { if (eje === 0) golpe.nx = -Math.sign(d.x); else if (eje === 1) golpe.ny = -Math.sign(d.y); else golpe.nz = -Math.sign(d.z); }
    }
    return mejor;
  }
  // ¿Se ven dos puntos?
  ve(ax, ay, az, bx, by, bz) {
    const x = bx - ax, y = by - ay, z = bz - az, l = Math.hypot(x, y, z);
    if (l < 0.01) return true;
    _o.x = ax; _o.y = ay; _o.z = az; _d.x = x / l; _d.y = y / l; _d.z = z / l;
    return this.rayo(_o, _d, l) >= l - 0.02;
  }
}
const _l1 = [], _l2 = [], _o = { x: 0, y: 0, z: 0 }, _d = { x: 0, y: 0, z: 0 };

// ---------------------------------------------------------------------------
// Los caminos de los zombis: una rejilla de medio metro sacada de las cajas,
// con pisos (pasarelas, escaleras). Una sola inundación desde todos los
// huevos a la vez dice, en cada celda, hacia dónde queda el más cercano: sirve
// para cualquier cantidad de zombis y no hay grafo que dibujar a mano.
const PASO = 0.5, LADOS = [[1, 0, 5], [-1, 0, 5], [0, 1, 5], [0, -1, 5], [1, 1, 7], [1, -1, 7], [-1, 1, 7], [-1, -1, 7]];

export class Caminos {
  constructor(solidos, { x0, z0, x1, z1 }, { r = 0.32, alto = 1.5, escalon = 0.5, caida = 4.2 } = {}) {
    this.s = solidos;
    this.x0 = x0; this.z0 = z0;
    this.nx = Math.ceil((x1 - x0) / PASO); this.nz = Math.ceil((z1 - z0) / PASO);
    this.en = new Array(this.nx * this.nz).fill(null); // celda → [nodos]
    const X = [], Y = [], Z = [], P = [], S = []; // S: es peldaño
    // Con todas las puertas puestas y sin ellas: la celda que solo se ocupa
    // con la puerta cerrada recuerda cuál es.
    const l = [];
    for (let k = 0; k < this.nz; k++) for (let i = 0; i < this.nx; i++) {
      const x = x0 + (i + 0.5) * PASO, z = z0 + (k + 0.5) * PASO;
      solidos.cerca(x - r, z - r, x + r, z + r, l);
      if (!l.length) continue;
      const toca = c => {
        const dx = x - Math.max(c.x0, Math.min(x, c.x1)), dz = z - Math.max(c.z0, Math.min(z, c.z1));
        return dx * dx + dz * dz < r * r;
      };
      const bajo = l.filter(toca);
      const cimas = [...new Set(bajo.filter(c => !c.puerta && !c.soloJugador && !c.nopiso && x >= c.x0 - 0.12 && x <= c.x1 + 0.12 && z >= c.z0 - 0.12 && z <= c.z1 + 0.12).map(c => c.y1))].sort((a, b) => a - b);
      const grada = y => bajo.some(c => c.escalera && Math.abs(c.y1 - y) < 0.01);
      for (const y of cimas) {
        let puerta = null, libre = true;
        for (const c of bajo) {
          if (c.soloJugador && !c.muro) continue;
          if (c.y1 <= y + escalon || c.y0 >= y + alto) continue;
          if (c.puerta) puerta = c.puerta; else { libre = false; break; }
        }
        if (!libre) continue;
        // Dos peldaños en la misma celda: vale el de arriba, o la escalera se corta.
        const ant = this.en[k * this.nx + i]?.at(-1);
        if (ant != null && y > Y[ant] && y - Y[ant] <= escalon) { Y[ant] = y; P[ant] ||= puerta; S[ant] ||= grada(y); continue; }
        const n = X.length;
        X.push(x); Y.push(y); Z.push(z); P.push(puerta); S.push(grada(y));
        (this.en[k * this.nx + i] ||= []).push(n);
      }
    }
    this.n = X.length;
    this.X = Float32Array.from(X); this.Y = Float32Array.from(Y); this.Z = Float32Array.from(Z); this.P = P;
    // Vecinos: hasta 8 por nodo. `sale[a]` = b si de a se llega a b.
    this.V = new Int32Array(this.n * 8).fill(-1);
    this.C = new Uint8Array(this.n * 8);
    for (let k = 0; k < this.nz; k++) for (let i = 0; i < this.nx; i++) {
      const aqui = this.en[k * this.nx + i];
      if (!aqui) continue;
      for (const a of aqui) LADOS.forEach(([di, dk, c], m) => {
        const b = this.elige(i + di, k + dk, Y[a], S[a] ? Math.max(escalon, 0.65) : escalon, caida);
        if (b < 0) return;
        // En diagonal, solo si las dos rectas también se pueden.
        if (c === 7 && (this.elige(i + di, k, Y[a], escalon, escalon) < 0 || this.elige(i, k + dk, Y[a], escalon, escalon) < 0)) return;
        this.V[a * 8 + m] = b;
        this.C[a * 8 + m] = c + (Y[a] - Y[b] > 0.65 ? 12 : 0);
      });
    }
    // Al revés, para inundar desde la presa hacia afuera.
    const cuenta = new Int32Array(this.n + 1);
    for (let e = 0; e < this.V.length; e++) if (this.V[e] >= 0) cuenta[this.V[e] + 1]++;
    for (let a = 0; a < this.n; a++) cuenta[a + 1] += cuenta[a];
    this.ri = cuenta;
    const pos = cuenta.slice();
    this.rv = new Int32Array(cuenta[this.n]); this.rc = new Uint8Array(cuenta[this.n]);
    for (let a = 0; a < this.n; a++) for (let m = 0; m < 8; m++) {
      const b = this.V[a * 8 + m];
      if (b >= 0) { const q = pos[b]++; this.rv[q] = a; this.rc[q] = this.C[a * 8 + m]; }
    }
    this.dist = new Int32Array(this.n).fill(1e9);
  }
  elige(i, k, y, sube, baja) {
    if (i < 0 || k < 0 || i >= this.nx || k >= this.nz) return -1;
    const l = this.en[k * this.nx + i];
    if (!l) return -1;
    let mejor = -1, d = 1e9;
    for (const n of l) {
      const dy = (this.Y ? this.Y[n] : 0) - y;
      if (dy > sube || dy < -baja) continue;
      if (Math.abs(dy) < d) { d = Math.abs(dy); mejor = n; }
    }
    return mejor;
  }
  // El nodo de una posición (o el más cercano a un par de celdas).
  nodo(x, y, z) {
    const i = Math.floor((x - this.x0) / PASO), k = Math.floor((z - this.z0) / PASO);
    let mejor = -1, dm = 1e9;
    for (let a = 0; a <= 4 && mejor < 0; a++)
      for (let dk = -a; dk <= a; dk++) for (let di = -a; di <= a; di++) {
        if (Math.max(Math.abs(di), Math.abs(dk)) !== a) continue;
        if (i + di < 0 || k + dk < 0 || i + di >= this.nx || k + dk >= this.nz) continue;
        for (const n of this.en[(k + dk) * this.nx + i + di] || []) {
          const dy = this.Y[n] - y;
          if (dy > 0.9) continue;
          const d = Math.hypot(this.X[n] - x, this.Z[n] - z) + Math.abs(dy) * 1.5;
          if (d < dm) { dm = d; mejor = n; }
        }
      }
    return mejor;
  }
  // Desde dónde se alcanza a alguien: su celda o, si está subido a algo o muy
  // pegado a un muro, las que lo tienen a la vista. La más cercana a secas
  // podía quedar al otro lado de la pared, y la horda se iba a la otra sala.
  alrededor(f) {
    const i = Math.floor((f.x - this.x0) / PASO), k = Math.floor((f.z - this.z0) / PASO), sal = [];
    for (const n of (i >= 0 && k >= 0 && i < this.nx && k < this.nz && this.en[k * this.nx + i]) || []) if (Math.abs(this.Y[n] - f.y) < 0.35) return [[n, 0]];
    for (let dk = -4; dk <= 4; dk++) for (let di = -4; di <= 4; di++) {
      if (i + di < 0 || k + dk < 0 || i + di >= this.nx || k + dk >= this.nz) continue;
      for (const n of this.en[(k + dk) * this.nx + i + di] || []) {
        const h = Math.hypot(this.X[n] - f.x, this.Z[n] - f.z), dy = f.y - this.Y[n];
        if (h > 2.1 || dy > 2.4 || dy < -0.9 || !this.s.ve(f.x, f.y + 0.9, f.z, this.X[n], this.Y[n] + 1.3, this.Z[n])) continue;
        sal.push([n, Math.round((h + Math.abs(dy) * 0.5) * 10)]);
      }
    }
    if (sal.length) return sal;
    const n = this.nodo(f.x, f.y, f.z);
    return n >= 0 ? [[n, 0]] : [];
  }
  pasa(n) { const p = this.P[n]; return !p || this.s.abiertas.has(p); }
  // Inunda desde varios puntos: this.dist queda con el costo (5 = una celda).
  inunda(fuentes, dist = this.dist) {
    dist.fill(1e9);
    const cubos = []; // cola por costo (Dial)
    const mete = (n, d) => { (cubos[d] ||= []).push(n); };
    for (const f of fuentes) for (const [n, d] of this.alrededor(f)) if (d < dist[n]) { dist[n] = d; mete(n, d); }
    for (let d = 0; d < cubos.length; d++) {
      const l = cubos[d];
      if (!l) continue;
      for (let q = 0; q < l.length; q++) {
        const b = l[q];
        if (dist[b] !== d) continue;
        for (let e = this.ri[b]; e < this.ri[b + 1]; e++) {
          const a = this.rv[e], c = d + this.rc[e];
          if (c < dist[a] && this.pasa(a)) { dist[a] = c; mete(a, c); }
        }
      }
      cubos[d] = null;
    }
    return dist;
  }
  // El siguiente nodo cuesta abajo desde n.
  sigue(n, dist = this.dist) {
    let mejor = -1, d = dist[n];
    for (let m = 0; m < 8; m++) {
      const b = this.V[n * 8 + m];
      if (b >= 0 && dist[b] + this.C[n * 8 + m] <= dist[n] && dist[b] < d) { d = dist[b]; mejor = b; }
    }
    return mejor;
  }
}
