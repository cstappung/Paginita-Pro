// Movimientos escritos como pistas de claves y resortes. Sin Three ni DOM:
// los tests lo cargan desde Node.

// Pista: [[p, c1, c2, …], …]. Entre claves va una curva suave que no se pasa;
// dos claves con el mismo p son un corte.
export function evalua(K, p, s) {
  const n = s.length, u = K.length - 1; if (p <= K[0][0]) { for (let c = 0; c < n; c++) s[c] = K[0][c + 1] || 0; return s; }
  if (p >= K[u][0]) { for (let c = 0; c < n; c++) s[c] = K[u][c + 1] || 0; return s; }
  let i = 0; while (K[i + 1][0] <= p) i++; const A = K[i], B = K[i + 1], h = B[0] - A[0], t = (p - A[0]) / h, Z = K[i - 1], C = K[i + 2], t2 = t * t, t3 = t2 * t;
  for (let c = 1; c <= n; c++) {
    const a = A[c] || 0, b = B[c] || 0, d = (b - a) / h, m = (P, Q, x, y) => { if (!P || !Q || Q[0] === P[0]) return 0; const e = ((Q[c] || 0) - (P[c] || 0)) / (Q[0] - P[0]); return e * d <= 0 ? 0 : 2 * e * d / (e + d); };
    s[c - 1] = a * (2 * t3 - 3 * t2 + 1) + b * (3 * t2 - 2 * t3) + h * ((t3 - 2 * t2 + t) * m(Z, A) + (t3 - t2) * m(B, C));
  }
  return s;
}
// Entre qué dos claves va p y cuánto: para las tomas de las manos.
export function tramo(K, p) { const u = K.length - 1; if (p <= K[0][0]) return [K[0], K[0], 0]; if (p >= K[u][0]) return [K[u], K[u], 0]; let i = 0; while (K[i + 1][0] <= p) i++; return [K[i], K[i + 1], (p - K[i][0]) / (K[i + 1][0] - K[i][0])]; }
export const suave = (t) => { t = t < 0 ? 0 : t > 1 ? 1 : t; return t * t * (3 - 2 * t); };
export const tope = (x, a, b) => Math.min(b, Math.max(a, x));
export const hacia = (dt, r) => 1 - Math.exp(-dt * r);

// Un resorte por canal, a pasos fijos para que se sienta igual a 30 y a 144 Hz.
export class Resorte {
  constructor(n, k, c) { this.x = new Float64Array(n); this.v = new Float64Array(n); this.m = new Float64Array(n); this.k = k; this.c = c; this.r = 0; }
  paso(dt) { this.r = Math.min(this.r + dt, .1); const h = 1 / 300; while (this.r >= h) { this.r -= h; for (let i = 0; i < this.x.length; i++) { this.v[i] += (-(this.x[i] - this.m[i]) * this.k - this.v[i] * this.c) * h; this.x[i] += this.v[i] * h; } } }
  empuja(L, f = 1) { for (let i = 0; i < L.length; i++) this.v[i] += L[i] * f; }
  quieto() { this.x.fill(0); this.v.fill(0); this.m.fill(0); }
}
// Lo que falta para llegar: cuando una pista empieza, se corta o cambia, el salto
// se guarda aquí y se va soltando. La figura parte de donde estaba, con la
// velocidad que traía, y nunca se teletransporta.
export class Resto {
  constructor(n, w = 15) { this.x = new Float64Array(n); this.v = new Float64Array(n); this.a = new Float64Array(n); this.va = new Float64Array(n); this.w = w; }
  // `s` es lo que pide la pista y sale corregido; `corte`: este cuadro cambió de pista
  paso(s, corte, dt) {
    const e = Math.exp(-this.w * dt);
    for (let i = 0; i < s.length; i++) {
      if (corte) { this.x[i] = this.a[i] - s[i]; this.v[i] = this.va[i]; }
      const t = (this.v[i] + this.w * this.x[i]) * dt; this.v[i] = (this.v[i] - this.w * t) * e; this.x[i] = (this.x[i] + t) * e; s[i] += this.x[i]; if (dt > 0) this.va[i] = tope((s[i] - this.a[i]) / dt, -400, 400); this.a[i] = s[i];
    } return s;
  }
  quieto() { this.x.fill(0); this.v.fill(0); this.a.fill(0); this.va.fill(0); }
}
// Las claves de una pista en orden y dentro de [0, 1]; lo usan los tests.
export const enOrden = (K) => K.every((k, i) => k[0] >= 0 && k[0] <= 1 && (!i || k[0] >= K[i - 1][0]));
