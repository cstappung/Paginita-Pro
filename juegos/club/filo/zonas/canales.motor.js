/* FILO, zona 5.000–10.000 m, «Los Canales»: la ciudad baja, inundada.
   Lo que se aprende es el GANCHO: en el aire, saltar otra vez mirando una argolla
   te cuelga de ella; te columpias y sales volando. Contrato: ZONAS.md. Notas:
   CANALES.md. Mismas prohibiciones que motor*.js.

   - Argollas (`dato('argolla')`): la cuerda se recoge hasta que los pies pasan
     sobre las cubiertas y te suelta sola al subir por el otro lado.
   - Barcas (`dato('barca')`): se hunden al pisarlas y vuelven a flotar.
   - El agua mata: baja a AGUA y tiene corriente.
   - Buzo      sale del agua en un chorro y dispara un arpón con cuerda que te
               arrastra. Al agua no se llega: se golpea la cuerda, y sale volando
               hasta la cubierta, vendido.
   - Libélula  flota donde la hoja no llega y marca el piso con un rayo. Se le
               engancha el gancho y se cae sobre ella.
   - Raya      va pegada al piso con el lomo blindado y suelta una onda: hay que
               estar en el aire cuando pasa. Después queda volcada, o se la vuelca
               cayéndole encima. */
'use strict';
const mov = require('../motor-movimiento.js');
const { K, seno, coseno, util: { junta, desplaza, largo } } = mov;
const max = Math.max, min = Math.min, abs = Math.abs, sqrt = Math.sqrt;
const AGUA = -3.4;
const G = {
  // gancho
  cerca: 2.4, lejos: 17.5, cono: 0.5, sobre: 1, alto: 13, mano: 1.5, bufer: 0.24, pie: 0.7,
  recoge: 11, g: 25, empuja: 13, lado: 13, entra: 12.5, tope: 19.5, dura: 2.4, remonta: 30, minimo: 0.22, sale: 0.58, saleV: 13, saleTope: 18.5, saleY: 6,
  tira: 34, tiraCono: 0.72, tiraLejos: 16, tiraLlega: 1.7, rebote: 8.8, reboteV: 11.5,
  // barcas
  aguanta: 0.55, hunde: 2.6, flota: 1.9, hondo: 4.4,
  // buzo
  buzAlto: -1.15, buzHondo: -6.2, buzVe: 25, buzSube: 0.42, buzAvisa: 0.85, buzEspera: 1.5, arpon: 31, arponLejos: 27, arponToca: 0.62, tiraFuerza: 30, tiraV: 5.2, tiraMata: 1.7, corta: 2.9, vuela: 0.62, vendido: 2.3,
  // libélula
  libVe: 22, libAvisa: 1.0, libFija: 0.46, libR: 1.5, libEspera: 1.35,
  // raya
  rayVe: 20, rayV: 2.6, rayAvisa: 0.8, rayOnda: 10.5, rayLejos: 10.5, rayAlto: 0.6, rayAncho: 0.5, rayVolcada: 1.7, rayEspera: 1.1, rayTope: 1.15,
};
const calma = e => e.op && e.op.tranquilo ? 1.45 : 1;

// ---------- lo que hay puesto ----------
function inicia(e) { e.can = { argollas: [], barcas: [], arpones: [], ondas: [], rayos: [], en: null, L: 0, t: 0, buf: 0, golpe: 0, tira: null, salio: 0, deja: null }; }
function pone(e, p, t) {
  const c = e.can, D = t.datos || {};
  for (const a of D.argolla || []) c.argollas.push({ n: p.n, x: p.x + a.x, y: p.y + a.y, z: p.z + a.z, brazo: a.brazo || 0 });
  for (const b of D.barca || []) { const x = p.x + b.x, y = p.y + b.y, z = p.z + b.z; c.barcas.push({ n: p.n, y0: y, y, pisada: 0, hunde: 0, giro: b.giro || 0, x, z, w: b.w, d: b.d, caja: [x - b.w / 2, y - 0.9, z - b.d / 2, x + b.w / 2, y, z + b.d / 2, { papel: 'barca' }] }); }
}
function quita(e, p) { const c = e.can; for (const k of ['argollas', 'barcas']) c[k] = c[k].filter(q => q.n !== p.n); if (c.en && c.en.n === p.n) c.en = null; }
function agrega(e) { for (const b of e.can.barcas) e.cajas.push(b.caja); }
function limpia(e) {
  const c = e.can; c.en = null; c.buf = c.golpe = 0; c.tira = null; c.arpones = []; c.ondas = []; c.rayos = [];
  for (const b of c.barcas) { b.y = b.y0; b.pisada = b.hunde = 0; b.caja[1] = b.y - 0.9; b.caja[4] = b.y; }
}
function sale(e) { e.can = null; }

// ---------- el gancho ----------
/* A qué se engancharía ahora: la argolla (o la libélula) más cerca de la mira. */
function apunta(e, U) {
  const c = e.can, fx = -seno(e.giro), fz = -coseno(e.giro), y = e.y + G.mano; let mejor = null, nota = -9;
  const libre = (X, Y, Z) => !U.tapado(e, e.x, y, e.z, X, Y, Z);
  for (const a of c.argollas) {
    if (a === c.deja && c.salio > 0) continue;
    const X = a.x - e.x, Y = a.y - y, Z = a.z - e.z, h = largo(X, Z), d = sqrt(h * h + Y * Y), q = h > 0.5 ? (X * fx + Z * fz) / h : 1;
    if (d < G.cerca || d > G.lejos || Y < G.sobre || Y > G.alto || h < 1.5 || q < G.cono || q - d * 0.02 < nota || !libre(a.x, a.y - 0.4, a.z)) continue;
    nota = q - d * 0.02; mejor = a;
  }
  for (let i = 0; i < e.malos.length; i++) {
    const m = e.malos[i]; if (!m.vivo || m.tipo !== 'libelula' || m.sellado) continue;
    const X = m.x - e.x, Y = m.y - y, Z = m.z - e.z, h = largo(X, Z), d = sqrt(h * h + Y * Y), q = (X * fx + Z * fz) / (h || 1);
    if (d < 2 || d > G.tiraLejos || q < G.tiraCono || q + 0.12 - d * 0.02 < nota || !libre(m.x, m.y, m.z)) continue;
    nota = q + 0.12 - d * 0.02; mejor = { malo: i, x: m.x, y: m.y, z: m.z };
  }
  return mejor;
}
const enElAire = e => !e.suelo && !e.muro && e.trepa <= 0;
function mueve(e, en, dt) {
  const c = e.can, U = UTIL(), pide = !!en.salta && !e.antSalta; c.buf -= dt; c.salio -= dt;
  if (pide && enElAire(e) && !c.en && !(e.coy > 0)) c.buf = G.bufer;
  if (!c.en && c.buf > 0 && enElAire(e) && !(e.vuelo >= 0) && !(e.estoca > 0)) {
    const a = apunta(e, U);
    if (a) {
      c.en = a; c.t = 0; c.buf = 0; e.buf = 0; e.coy = 0; e.dash = 0; e.dashAire = true; e.dashC = 0; e.desl = false; e.lento = 0; e.antSalta = true; c.tira = null;
      const X = a.x - e.x, Y = a.y - e.y - G.mano, Z = a.z - e.z; c.L = sqrt(X * X + Y * Y + Z * Z);
      if (a.malo === undefined) { const h = largo(X, Z) || 1, v = largo(e.vx, e.vz), q = max(G.entra, v), fx = v > 3 ? e.vx / v : X / h, fz = v > 3 ? e.vz / v : Z / h, x = fx + X / h * 0.8, z = fz + Z / h * 0.8, l = largo(x, z) || 1; e.vx = x / l * q; e.vz = z / l * q; }
      e.ev.push(['engancha', a.x, a.y, a.z, a.malo === undefined ? 'argolla' : 'libelula']);
    }
  }
  if (!c.en) return false;
  if (e.dash > 0) { suelta(e, false); return false; }                // el impulso corta el columpio
  c.t += dt; e.giro = en.giro & 4095; e.alza = en.alza | 0; e.buf = 0; e.coy = 0; e.dashC -= dt; e.sepa -= dt; e.deslC -= dt; e.antDesliza = !!en.desliza; e.muro = 0; e.trepa = 0;
  if (e.h < K.alto) e.h = K.alto;
  junta(e);
  if (c.en.malo !== undefined) { tiron(e, dt, U); e.antSalta = !!en.salta; return true; }
  const s = seno(e.giro), co = coseno(e.giro), wx = co * en.ax + s * en.az, wz = -s * en.ax + co * en.az, a = c.en;
  let X = e.x - a.x, Y = e.y + G.mano - a.y, Z = e.z - a.z, d = sqrt(X * X + Y * Y + Z * Z) || 1; X /= d; Y /= d; Z /= d;
  e.vy -= G.g * dt; e.vx += wx * G.lado * dt; e.vz += wz * G.lado * dt;
  const v = largo(e.vx, e.vz), atras = -e.vx * s - e.vz * co < 0;
  if (atras) { e.vx -= s * G.remonta * dt; e.vz -= co * G.remonta * dt; }      // si el columpio vuelve, la empuja hacia donde mira: nadie queda colgando
  else if (v > 1) { e.vx += e.vx / v * G.empuja * dt; e.vz += e.vz / v * G.empuja * dt; }
  /* La cuerda se recoge hasta que los pies pasan sobre la cubierta. */
  const corta = max(2.6, a.y - G.mano - G.pie); if (c.L > corta) c.L = max(corta, c.L - G.recoge * dt);
  if (d > c.L) { const vr = e.vx * X + e.vy * Y + e.vz * Z, q = max(0, vr) + min(16, (d - c.L) * 14); e.vx -= X * q; e.vy -= Y * q; e.vz -= Z * q; }
  const t = sqrt(e.vx * e.vx + e.vy * e.vy + e.vz * e.vz); if (t > G.tope) { const q = G.tope / t; e.vx *= q; e.vy *= q; e.vz *= q; }
  const suelo = desplaza(e, dt, wx, wz), h = largo(e.vx, e.vz), va = e.vx * (e.x - a.x) + e.vz * (e.z - a.z);
  e.suelo = false;
  if (suelo) { c.en = null; e.suelo = true; e.ev.push(['cae', 2]); }
  else if (c.t > G.dura || en.desliza || (pide && c.t > 0.1) || (c.t > G.minimo && !atras && va > 0 && e.vy > G.sale * h)) suelta(e, !en.desliza);
  e.antSalta = !!en.salta; return true;
}
function suelta(e, vuela) {
  const c = e.can, s = seno(e.giro), co = coseno(e.giro); c.deja = c.en; c.en = null; c.salio = 0.4; e.suelo = false;
  if (vuela && -e.vx * s - e.vz * co < 0) { e.vx = -s * G.saleV; e.vz = -co * G.saleV; }
  if (vuela) { const h = largo(e.vx, e.vz) || 1, q = max(G.saleV, min(G.saleTope, h * 1.06)) / h; e.vx *= q; e.vz *= q; e.vy = max(G.saleY, min(10, e.vy)); }
  e.ev.push(['suelta', vuela ? 1 : 0]);
}
/* Contra una libélula la cuerda tira recto: se llega con todo y se rebota hacia arriba. */
function tiron(e, dt, U) {
  const c = e.can, m = e.malos[c.en.malo]; if (!m.vivo || c.t > 0.8) { c.en = null; return; }
  c.en.x = m.x; c.en.y = m.y; c.en.z = m.z;
  const X = m.x - e.x, Y = m.y - 0.7 - e.y, Z = m.z - e.z, d = sqrt(X * X + Y * Y + Z * Z) || 1;
  if (d < G.tiraLlega) {
    const h = largo(X, Z) || 1, fx = h > 0.4 ? X / h : -seno(e.giro), fz = h > 0.4 ? Z / h : -coseno(e.giro), i = c.en.malo; c.en = null;
    U.corta(e, i, -6); e.vx = fx * G.reboteV; e.vz = fz * G.reboteV; e.vy = G.rebote; return;
  }
  e.vx = X / d * G.tira; e.vy = Y / d * G.tira; e.vz = Z / d * G.tira; const x = e.x, z = e.z; desplaza(e, dt, 0, 0); e.suelo = false;
  if (abs(e.x - x) + abs(e.z - z) < 0.02 && c.t > 0.1) c.en = null;    // algo se metió en medio
}

// ---------- barcas, cuerda del arpón y agua ----------
function antes(e, en, dt) {
  const c = e.can, pulsa = en.tajo && !(e.arma === 'pistola' ? e.antTiro : e.antTajo) && (e.arma !== 'pistola' || e.cargador > 0);
  c.golpe = pulsa ? GOLPE[e.arma] : c.golpe - dt;
  for (const b of c.barcas) {
    const encima = e.suelo && abs(e.y - b.y) < 0.12 && e.x > b.caja[0] - 0.4 && e.x < b.caja[3] + 0.4 && e.z > b.caja[2] - 0.4 && e.z < b.caja[5] + 0.4;
    if (encima && !b.pisada) { b.pisada = 0.001; e.ev.push(['barca', b.x, b.y, b.z]); }
    if (b.pisada) b.pisada += dt;
    if (b.pisada > G.aguanta * calma(e)) b.hunde = encima || b.pisada < G.aguanta + 1.2 ? min(G.hondo, b.hunde + G.hunde * dt) : max(0, b.hunde - G.flota * dt);
    if (b.pisada > G.aguanta + 1.3 && b.hunde <= 0) b.pisada = 0;
    b.y = b.y0 - b.hunde; b.caja[1] = b.y - 0.9; b.caja[4] = b.y;
  }
  const T = c.tira; if (!T) return;
  const m = e.malos[T.de]; if (!m.vivo) { c.tira = null; return; }
  if (pulsa || c.en) { arranca(e, m, T.de); return; }                 // un golpe corta la cuerda y lo saca del agua
  T.t += dt; const X = m.x - e.x, Z = m.z - e.z, d = largo(X, Z) || 1, va = (e.vx * X + e.vz * Z) / d;
  if (va < G.tiraV) { const q = min(G.tiraFuerza * dt, G.tiraV - va); e.vx += X / d * q; e.vz += Z / d * q; }
  /* En el piso los pies corrigen la velocidad cada paso: además se la corre de lugar. */
  if (e.suelo) { const x = e.x + X / d * G.tiraV * dt, z = e.z + Z / d * G.tiraV * dt; junta(e); if (mov.util.libre(e, x, e.y + 0.05, z, e.h)) { e.x = x; e.z = z; } }
  if (T.t > G.tiraMata * calma(e)) { e.herida = 'arpon'; e.culpable = T.de; c.tira = null; }
}
/* El buzo sale volando hasta la cubierta. */
function arranca(e, m, i) {
  const c = e.can; c.tira = null; c.arpones = c.arpones.filter(a => a.de !== i);
  m.estado = 'arrancado'; m.t = 0; m.ap = 0; m.xs = m.x; m.ys = m.y; m.zs = m.z; m.ataca = false; e.congela = max(e.congela, 6); e.ev.push(['arranca', i]);
}
function despues(e, en, dt) {
  const c = e.can, U = UTIL(), dentro = e.dash > 0 || e.salvo > 0 && e.vuelo >= 0; let sobra = false;
  for (const a of c.arpones) {
    a.t += dt; const m = e.malos[a.de]; if (!m.vivo) { a.fuera = sobra = true; continue; }
    if (a.clavado) { if (a.t > 0.9) a.fuera = sobra = true; continue; }
    a.x += a.vx * dt; a.y += a.vy * dt; a.z += a.vz * dt;
    const X = a.x - e.x, Y = a.y - e.y - 1, Z = a.z - e.z, d = sqrt(X * X + Y * Y + Z * Z);
    /* Golpear el arpón en el aire vale lo mismo que cortar la cuerda después. */
    if (d < G.corta && c.golpe > 0) { a.fuera = sobra = true; arranca(e, m, a.de); continue; }
    if (!dentro && !c.en && largo(X, Z) < G.arponToca && a.y > e.y - 0.1 && a.y < e.y + e.h + 0.1) { a.fuera = sobra = true; if (!c.tira) { c.tira = { de: a.de, t: 0 }; m.estado = 'tira'; m.t = 0; e.ev.push(['arpon', a.de]); } continue; }
    if (a.t > G.arponLejos / G.arpon) { a.clavado = true; a.t = 0; continue; }
    for (const q of e.cajas) if (a.x > q[0] && a.x < q[3] && a.y > q[1] && a.y < q[4] && a.z > q[2] && a.z < q[5]) { a.clavado = true; a.t = 0; e.ev.push(['chispa', a.x, a.y, a.z]); break; }
  }
  if (sobra) c.arpones = c.arpones.filter(a => !a.fuera);
  for (const o of c.ondas) {
    o.r += G.rayOnda / calma(e) * dt; const d = largo(e.x - o.x, e.z - o.z);
    if (abs(d - o.r) < G.rayAncho && e.y - o.y < G.rayAlto && e.y - o.y > -0.6 && !c.en && !(e.dash > 0) && o.r > 0.9) { e.herida = 'onda'; e.culpable = o.de; }
  }
  if (c.ondas.length && c.ondas[0].r > G.rayLejos) c.ondas.shift();
  for (const r of c.rayos) {
    r.t += dt; const m = e.malos[r.de]; if (!m.vivo) { r.fuera = true; continue; }
    if (!r.fijo) { r.x = e.x + e.vx * 0.12; r.z = e.z + e.vz * 0.12; const p = U.pisoEn(e, r.x, r.z, e.y + 0.4, 12, 0); r.y = p === null ? AGUA : p; if (r.t > (G.libAvisa - G.libFija) * calma(e)) { r.fijo = true; e.ev.push(['fija', r.x, r.y, r.z]); } }
    else if (!r.cayo && r.t > G.libAvisa * calma(e)) { r.cayo = true; e.ev.push(['rayo', r.x, r.y, r.z, r.de]); if (largo(e.x - r.x, e.z - r.z) < G.libR && e.y < m.y && !c.en && !(e.dash > 0)) { e.herida = 'rayo'; e.culpable = r.de; } }
    if (r.t > G.libAvisa * calma(e) + 0.25) r.fuera = true;
  }
  if (c.rayos.length) c.rayos = c.rayos.filter(r => !r.fuera);
  if (e.y < AGUA - 0.35) { e.ev.push(['agua', e.x, AGUA, e.z]); e.herida = 'agua'; if (e.op.inmune) e.y = -99; }
}
/* Cuánto dura un golpe contra el arpón en vuelo: sirve cualquiera de las tres armas. */
const GOLPE = { katana: 0.17, martillo: 0.34, pistola: 0.14 };

// ---------- rivales ----------
const buzo = {
  cuerpo: [1.0, 0.65], talla: [0.25, 1.6, 0.42], firme: true,
  nace(m) { if (m.sitio) { m.y = G.buzHondo; m.estado = 'hondo'; m.t = 0.3; } m.abierto = 0; },
  tapa(e, m, i, como) { return !(m.estado === 'vendido' || m.estado === 'arrancado' || m.y > G.buzHondo + 3.6 && (como === 'tiro' || como === 'explota' || como === 'maza' || como === 'estocada')); },
  hace(e, m, i, dt, X, Y, Z, d, U) {
    const c = e.can, l = d || 1, q = calma(e); m.t += dt; m.ataca = false;
    if (m.estado === 'arrancado') {
      const s = m.sitio, k = min(1, m.t / G.vuela), x = m.x0 - s.x + s.sale[0], y = m.y0 - s.y + s.sale[1], z = m.z0 - s.z + s.sale[2];
      m.x = m.xs + (x - m.xs) * k; m.z = m.zs + (z - m.zs) * k; m.y = m.ys + (y - m.ys) * k + 3.4 * 4 * k * (1 - k) * (k < 1 ? 1 : 0);
      if (k >= 1) { m.y = y; m.estado = 'vendido'; m.t = 0; m.abierto = G.vendido * q; e.ev.push(['cayo', i]); } return;
    }
    if (m.estado === 'vendido') { m.abierto -= dt; m.ap = 0; m.vx = m.vz = 0; if (d < 0.62 && Y < 1.6 && Y > -1.6 && e.dash <= 0 && !e.desl) U.topa(e, X, Z, d); if (m.abierto <= 0) { m.abierto = 0; m.estado = 'vuelve'; m.t = 0; m.xs = m.x; m.zs = m.z; m.ys = m.y; } return; }
    if (m.estado === 'vuelve') { const k = min(1, m.t / 0.6); m.x = m.xs + (m.x0 - m.xs) * k; m.z = m.zs + (m.z0 - m.zs) * k; m.y = m.ys + (G.buzHondo - m.ys) * k * k + 6 * k * (1 - k); if (k >= 1) { m.estado = 'hondo'; m.t = -0.6; } return; }
    m.fx = X / l; m.fz = Z / l; m.giro = U.hacia(m.fx, m.fz);
    const viene = (e.vx * X + e.vz * Z) / l < 4;                         // ya pasó de largo: no dispara por la espalda
    if (m.estado === 'hondo') {
      m.y = G.buzHondo; m.ve = false; m.ap = 0;
      if (m.t > 0 && d < min(G.buzVe, m.alcance + 4) && viene && !c.tira && U.turno(e, m)) { m.estado = 'asoma'; m.t = 0; m.ataca = true; e.ev.push(['asoma', i]); } return;
    }
    m.ve = m.mira && d < 30;
    if (m.estado === 'asoma') { m.ataca = true; const k = min(1, m.t / G.buzSube); m.y = G.buzHondo + (G.buzAlto - G.buzHondo) * k * (2 - k); if (k >= 1) { m.estado = 'apunta'; m.t = 0; e.ev.push(['avisa', i, 'buzo']); } return; }
    if (m.estado === 'apunta') {
      m.ataca = true; const T = G.buzAvisa * q * (m.calma || 1); m.ap = min(1, m.t / T); if (!m.ve && m.t > 0.1 && (e.pasos + i * 3) % 10 === 1) { m.estado = 'baja'; m.t = 0; m.ap = 0; return; }
      if (m.t < T) return; m.ap = 0; m.estado = 'espera'; m.t = 0;
      const V = G.arpon / (q > 1 ? 1.25 : 1), t = d / V * 0.55, y = m.y + 1.25, x = e.x + e.vx * t - m.x, yy = e.y + min(1.1, e.h * 0.62) - y, z = e.z + e.vz * t - m.z, L = sqrt(x * x + yy * yy + z * z) || 1;
      c.arpones.push({ de: i, x: m.x + m.fx * 0.7, y, z: m.z + m.fz * 0.7, vx: x / L * V, vy: yy / L * V, vz: z / L * V, t: 0, clavado: false, fuera: false }); e.ev.push(['lanza', i]); return;
    }
    if (m.estado === 'tira') { m.ataca = true; if (!c.tira || c.tira.de !== i) { m.estado = 'baja'; m.t = 0; } return; }
    if (m.estado === 'espera') { if (m.t > G.buzEspera) { m.estado = 'baja'; m.t = 0; } return; }
    const k = min(1, m.t / 0.5); m.y = G.buzAlto + (G.buzHondo - G.buzAlto) * k * k; if (k >= 1) { m.estado = 'hondo'; m.t = -0.8; }     // baja
  }
};
const libelula = {
  cuerpo: [0, 0.8], talla: [-0.45, 0.9, 0.7], firme: true,
  nace(m, i) { m.estado = 'quieto'; m.t = 0.3 + (i % 5) * 0.22; m.fase = i * 611 & 4095; },
  tapa(e, m, i, como) { return !(como === 'gancho' || como === 'tajo' || como === 'vuelo' || como === 'estocada' || como === 'maza' || como === 'explota' || como === 'tiro' && m.estado === 'carga'); },
  hace(e, m, i, dt, X, Y, Z, d, U) {
    const c = e.can, l = d || 1, q = calma(e); m.fase = m.fase + 9 & 4095; m.ataca = false;
    if (c.en && c.en.malo === i) { m.ap = 0; m.estado = 'presa'; return; }
    m.y = m.y0 + seno(m.fase) * 0.28; m.x = m.x0 + seno(m.fase * 2 & 4095) * 0.5; m.fx = X / l; m.fz = Z / l; m.giro = U.hacia(m.fx, m.fz); m.ve = m.mira && d < G.libVe;
    if (m.estado === 'presa') { m.estado = 'quieto'; m.t = 0.4; }
    if (m.estado === 'quieto') { m.ap = 0; m.t -= dt; if (m.t <= 0 && m.ve && e.suelo && U.turno(e, m)) { m.estado = 'carga'; m.ataca = true; m.t = 0; c.rayos.push({ de: i, x: e.x, y: e.y, z: e.z, t: 0, fijo: false, cayo: false, fuera: false }); e.ev.push(['avisa', i, 'libelula']); } return; }
    m.ataca = true; m.t += dt; m.ap = min(1, m.t / (G.libAvisa * q)); if (m.t > G.libAvisa * q) { m.estado = 'quieto'; m.t = G.libEspera * (m.calma || 1); m.ap = 0; }
  }
};
const raya = {
  cuerpo: [0.3, 0.95], talla: [0.02, 0.55, 0.95],
  nace(m) { m.estado = 'quieto'; m.t = 0; },
  tapa(e, m, i, como) {
    if (m.abierto > 0 || como === 'estocada' || como === 'explota' || como === 'cadena') return false;
    if (como === 'cuerpo') return e.suelo;                                // deslizarse no la mueve: pisarla, sí
    if ((como === 'tajo' || como === 'vuelo') && !e.suelo && e.y > m.y + 0.7) return false;
    if (como === 'maza') { vuelca(e, m, i); return true; }
    return true;
  },
  hace(e, m, i, dt, X, Y, Z, d, U) {
    const l = d || 1, q = calma(e), alLado = Y > -0.8 && Y < 0.55; m.ataca = false;
    if (alLado && d < G.rayTope && e.dash <= 0 && m.abierto <= 0) U.topa(e, X, Z, d);
    if (m.abierto > 0) { m.abierto -= dt; m.ap = 0; m.estado = 'volcada'; U.frena(m, 5, dt); U.anda(e, m, dt); if (m.abierto <= 0) { m.estado = 'quieto'; m.t = -0.3; } return; }
    m.ve = m.mira && d < G.rayVe && abs(Y) < 6;
    if (m.estado === 'carga') {
      m.ataca = true; m.t += dt; const T = G.rayAvisa * q * (m.calma || 1); m.ap = min(1, m.t / T); U.frena(m, 8, dt); U.anda(e, m, dt); if (m.t < T) return;
      m.ap = 0; e.can.ondas.push({ de: i, x: m.x, y: m.y, z: m.z, r: 0.4 }); e.ev.push(['onda', i]); m.estado = 'volcada'; m.abierto = G.rayVolcada * q; return;
    }
    m.estado = 'quieto'; m.t += dt; if (!m.ve) { U.frena(m, 5, dt); U.anda(e, m, dt); return; }
    U.gira(m, X / l, Z / l, 3 * dt); const v = d > 3 ? G.rayV : 0; m.vx += (m.fx * v - m.vx) * min(1, 5 * dt); m.vz += (m.fz * v - m.vz) * min(1, 5 * dt); U.anda(e, m, dt);
    if (m.t > G.rayEspera && d < 9 && abs(Y) < 2.5 && U.turno(e, m)) { m.estado = 'carga'; m.t = 0; e.ev.push(['avisa', i, 'raya']); }
  }
};
function vuelca(e, m, i) { if (m.abierto <= 0) e.ev.push(['descoloca', i]); m.abierto = G.rayVolcada; m.estado = 'volcada'; m.ap = 0; m.t = 0; m.golpe = e.tajoN; }

// ---------- quien juega solo (robot.js) ----------
/* Se engancha sobre el vacío, corta la cuerda, se corre del rayo y salta la onda. */
function robot(e, en, m) {
  const c = e.can; if (!c) return;
  if (c.en) { en.salta = false; en.desliza = false; en.impulso = false; return; }
  const gira = !e.antSalta;
  if (!e.suelo && !e.muro && gira && m.salta <= 0 && e.vy < 3) { const a = apunta(e, UTIL()); if (a && (a.malo !== undefined || !abajo(e))) { en.salta = true; return; } }
  if (c.tira && c.tira.t > 0.25 && !e.antTajo) en.tajo = true;
  for (const o of c.ondas) { const d = largo(e.x - o.x, e.z - o.z); if (e.suelo && d - o.r > 0.3 && d - o.r < 2.6 && abs(e.y - o.y) < 1 && gira) en.salta = true; }
  for (const q of e.malos) if (q.vivo && q.tipo === 'raya' && q.estado === 'carga' && q.ap > 0.86 && e.suelo && gira && largo(e.x - q.x, e.z - q.z) < 3.4) en.salta = true;
  for (const r of c.rayos) if (r.fijo && !r.cayo && largo(e.x - r.x, e.z - r.z) < G.libR + 0.6 && e.suelo && largo(e.vx, e.vz) < 6 && e.dashC <= 0) en.impulso = true;
}
/* ¿Hay cubierta donde va a caer? */
const abajo = e => { const x = e.x + e.vx * 0.5, z = e.z + e.vz * 0.5; return e.cajas.some(q => x > q[0] && x < q[3] && z > q[2] && z < q[5] && q[4] < e.y + 0.5 && q[4] > AGUA); };

/* Las piezas de la pelea se piden tarde: motor-combate.js no conoce a las zonas. */
let _u = null; const UTIL = () => _u || (_u = require('../motor-combate.js').UTIL);
module.exports = { AGUA, G, apunta: e => apunta(e, UTIL()), inicia, sale, pone, quita, junta: agrega, antesRevive: limpia, antes, mueve, despues, robot, rivales: { buzo, libelula, raya } };
