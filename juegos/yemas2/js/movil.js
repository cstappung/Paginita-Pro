// Cómo se mueve el jugador: andar, correr, saltar, deslizarse y encaramarse.
// Puro (sin Three ni DOM): las pruebas lo hacen caminar desde Node.
//
// `y` es quien se mueve ({p, v, yaw} y lo que esta función le va anotando), `c`
// lo que pide ({x, y} del palo, más `corre`, `agacha` mantenido y los apretones
// `salta`, `agachaYa`, `correYa`). Devuelve lo que pasó, para el sonido y el arma.

export const ANDA = 4.7, CORRE = 7.2, BRINCO = 6.5, RADIO = 0.36, ALTO = 1.7, GACHO = 1.05;
const DESLIZA = 9.2, FRENO = 6.6, DURA_DESLIZ = 0.86, EMPUJE = 26, COYOTE = 0.1, ANTES = 0.13;
const lim = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v), suave = t => t * t * (3 - 2 * t);

// Un valor que persigue a otro sin tirones: resorte con amortiguación crítica,
// resuelto exacto (igual a 30 que a 144 Hz). Al revés de una curva exponencial,
// parte desde la velocidad que traía, y por eso no se ve el corte al empezar.
export class Muelle {
  constructor(x = 0) { this.x = x; this.v = 0; }
  pon(x) { this.x = x; this.v = 0; return x; }
  paso(meta, w, dt) { const d = this.x - meta, e = Math.exp(-w * dt), t = (this.v + w * d) * dt; this.v = (this.v - w * t) * e; return (this.x = meta + (d + t) * e); }
}

export const cuerpo = () => ({ suelo: true, piso: 0, corriendo: false, agachado: false, desliz: 0, envion: 0, frio: 0, tope: ANDA, aire: 0, salto: 0, alDeslizar: 0, sube: null, zancada: 0, altoFis: ALTO, lat: 0, ade: 0 });

export function mueve(y, dt, c, { solidos, puedeCorrer = true, caido = false, quieto = false, patas = false, lento = 1, soloAnda = false } = {}) {
  const p = y.p, v = y.v, ev = {}, fx = -Math.sin(y.yaw), fz = -Math.cos(y.yaw), rx = -fz, rz = fx;
  const mx = quieto ? 0 : c.x, my = quieto ? 0 : c.y, hay = Math.min(1, Math.hypot(mx, my)); y.frio -= dt;
  if (y.sube) { trepando(y, dt, ev); return ev; }

  // --- qué postura ---
  const l = Math.hypot(v.x, v.z), corre = c.corre && puedeCorrer && !caido && !quieto && my > 0.45;
  if (c.correYa && y.agachado && y.desliz <= 0 && my > 0.45 && cabeParado(y, solidos)) y.agachado = false;
  if (y.suelo) { y.corriendo = corre && !y.agachado; if (y.corriendo && l > 5) y.corria = 0.18; else y.corria = (y.corria || 0) - dt; }
  const puedeDeslizar = y.corria > 0 && l > 4.6 && y.frio <= 0;
  if (c.agachaYa && !caido && !quieto) {
    if (y.desliz > 0) y.desliz = 0; // otra vez: corta la deslizada y sigue agachado
    else if (!y.suelo) y.alDeslizar = y.corria > 0 || l > 5.5 ? 0.5 : 0;
    else if (puedeDeslizar) desliza(y, l, patas, ev);
    else if (!y.agachado) y.agachado = true; else if (cabeParado(y, solidos)) y.agachado = false;
  }
  if (y.alDeslizar > 0) { y.alDeslizar -= dt; if (y.suelo && l > 4.6 && y.frio <= 0) desliza(y, l, patas, ev); }

  y.salto = c.salta ? ANTES : y.salto - dt; // un apretón algo antes de caer no se pierde
  // --- velocidad ---
  const base = caido ? 1.1 : y.agachado ? 2.5 : y.corriendo ? CORRE : ANDA, meta = base * lento * (patas && !caido ? 1.12 : 1);
  // El envión hasta correr se siente; soltarlo es más rápido.
  y.tope = meta > y.tope ? Math.min(meta, y.tope + 15 * dt) : Math.max(meta, y.tope - 26 * dt);
  // De lado y hacia atrás se avanza algo menos.
  const kx = 0.94, ky = my < 0 ? 0.84 : 1, tx = (rx * mx * kx + fx * my * ky) * y.tope, tz = (rz * mx * kx + fz * my * ky) * y.tope;
  if (y.desliz > 0) {
    // El envión entra en unas centésimas (`envion` es lo que falta ganar) y después se frena.
    const gana = Math.min(y.envion, EMPUJE * dt); y.envion -= gana;
    y.desliz -= dt; const s = Math.max(0, Math.hypot(v.x, v.z) + (gana > 0 ? gana : -FRENO * dt));
    let a = Math.atan2(v.z, v.x); // se puede ir doblando un poco
    if (hay > 0.2) { let d = Math.atan2(tz, tx) - a; d = Math.atan2(Math.sin(d), Math.cos(d)); if (Math.abs(d) < 2) a += lim(d, -1.2 * dt, 1.2 * dt); }
    v.x = Math.cos(a) * s; v.z = Math.sin(a) * s;
    if (y.desliz <= 0 || s < 3.4) { y.desliz = 0; y.frio = 0.35; y.agachado = !!c.agacha || !cabeParado(y, solidos); y.tope = Math.min(CORRE, Math.max(s, ANDA)); }
  } else if (y.suelo && !(y.salto > 0 && !y.agachado && !caido && !quieto)) { // quien va a saltar ya no frena
    // Una parte proporcional (parte y dobla suave) y otra fija (llega y frena en seco).
    const dx = tx - v.x, dz = tz - v.z, d = Math.hypot(dx, dz), m = (8 + d * (hay > 0.05 ? 13 : 11)) * dt;
    if (d <= m) { v.x = tx; v.z = tz; } else { v.x += dx / d * m; v.z += dz / d * m; }
  } else if (!y.suelo && hay > 0.05) {
    // En el aire se conserva el envión: se corrige, no se pisa.
    const h = Math.hypot(tx, tz) || 1, ux = tx / h, uz = tz / h, falta = Math.max(h, 2.4) * 0.8 - (v.x * ux + v.z * uz), a = lim(falta, 0, 17 * dt), antes = Math.max(l, 2.4);
    v.x += ux * a; v.z += uz * a; const s = Math.hypot(v.x, v.z); if (s > antes && s > h) { const k = Math.max(antes, h) / s; v.x *= k; v.z *= k; }
  }

  // --- saltar y encaramarse ---
  y.aire = y.suelo ? 0 : y.aire + dt;
  if (!caido && !quieto && !soloAnda) {
    const h = Math.hypot(tx, tz), pide = y.salto > 0 && (y.suelo || y.aire < COYOTE && !y.brinco);
    if (my > 0.3 && h > 0.1 && (pide || !y.suelo && v.y < 3.2)) {
      const q = solidos.trepa(p, tx / h, tz / h, { r: RADIO, piso: y.piso });
      if (q) { empiezaTrepa(y, q, solidos, ev); return ev; }
    }
    if (pide) {
      y.salto = 0;
      if (y.agachado && y.desliz <= 0) { if (cabeParado(y, solidos)) y.agachado = false; }
      else { v.y = BRINCO; y.suelo = false; y.brinco = true; y.aire = 1; ev.salta = y.desliz > 0 ? 2 : 1; if (l > CORRE) { v.x *= 0.95; v.z *= 0.95; } // encadenar deslizadas no acelera sin fin
        y.desliz = 0; y.agachado = false; }
    }
  }

  // --- mover ---
  const quiere = caido ? 0.7 : y.agachado ? GACHO : ALTO;
  if (quiere > 1.2 && y.altoFis < 1.2 && !solidos.cabe(p.x, p.y + 0.02, p.z, 0.3, ALTO, true)) { y.altoFis = GACHO; if (!caido) y.agachado = true; } else y.altoFis = quiere;
  const cae = v.y, x0 = p.x, z0 = p.z, m = solidos.mueve(p, v, dt, { r: RADIO, alto: y.altoFis, escalon: 0.5, gravedad: v.y > 0 ? 20 : 25, jugador: true, enSuelo: y.suelo });
  if (m.suelo && !y.suelo) { y.brinco = false; ev.cae = lim(-cae / 12); ev.golpe = Math.max(0, -cae - 14.5) * 14; }
  if (y.suelo && !m.suelo) y.brinco = v.y > 0;
  y.suelo = m.suelo; if (m.suelo) y.piso = p.y;
  camina(y, dt, Math.hypot(p.x - x0, p.z - z0) / Math.max(dt, 1e-4), ev);
  const s = 1 - Math.exp(-14 * dt); y.lat += ((v.x * rx + v.z * rz) / ANDA - y.lat) * s; y.ade += ((v.x * fx + v.z * fz) / ANDA - y.ade) * s;
  return ev;
}
function desliza(y, l, patas, ev) {
  y.envion = Math.max(0, DESLIZA + (patas ? 1 : 0) - l);
  y.desliz = DURA_DESLIZ + (patas ? 0.15 : 0); y.alDeslizar = 0; y.corria = 0; y.agachado = true; ev.desliza = 1;
}
const cabeParado = (y, s) => s.cabe(y.p.x, y.p.y + 0.02, y.p.z, 0.3, ALTO, true);
// La zancada avanza con lo recorrido: cada media vuelta es un pie en el suelo,
// y con ella van el sonido, el vaivén de la cámara y el del arma.
function camina(y, dt, real, ev) {
  y.real = real; if (!y.suelo || y.desliz > 0 || real < 0.4) return;
  const largo = y.agachado ? 1.15 : 1.5 + 0.7 * lim((real - ANDA) / (CORRE - ANDA)), a = Math.floor(y.zancada / Math.PI);
  y.zancada += real * dt * Math.PI / largo; if (Math.floor(y.zancada / Math.PI) !== a) ev.paso = 1;
}
function empiezaTrepa(y, q, s, ev) {
  const p = y.p, alto = q.y - p.y; y.sube = { t: 0, dura: 0.2 + 0.17 * alto, x0: p.x, y0: p.y, z0: p.z, x: q.x, y: q.y, z: q.z, vel: Math.min(4.6, Math.max(2.6, Math.hypot(y.v.x, y.v.z))) };
  y.salto = 0; y.desliz = 0; y.alDeslizar = 0; y.suelo = false; y.agachado = !s.cabe(q.x, q.y + 0.02, q.z, 0.3, ALTO, true); y.v.x = y.v.y = y.v.z = 0; ev.trepa = alto;
}
function trepando(y, dt, ev) {
  const s = y.sube, p = y.p; s.t = Math.min(1, s.t + dt / s.dura); const a = lim(s.t / 0.68), b = suave(lim((s.t - 0.3) / 0.7));
  p.y = s.y0 + (s.y + 0.01 - s.y0) * (1 - (1 - a) ** 2.2); p.x = s.x0 + (s.x - s.x0) * b; p.z = s.z0 + (s.z - s.z0) * b; y.real = 0;
  if (s.t < 1) return;
  const dx = s.x - s.x0, dz = s.z - s.z0, h = Math.hypot(dx, dz) || 1; y.v.x = dx / h * s.vel; y.v.z = dz / h * s.vel; y.v.y = 0; y.suelo = true; y.piso = s.y; y.brinco = false; y.altoFis = y.agachado ? GACHO : ALTO; y.sube = null; ev.arriba = 1;
}
