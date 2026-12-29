/* Motor de FILO: La Corona, la zona de «Sin fin» desde los 20.000 m. Puro y
   repetible, con las mismas prohibiciones que motor.js.

   La mecánica: DARSE VUELTA. Saltar estando en el aire cambia hacia dónde se
   cae: el techo pasa a ser el piso. Una vuelta por vuelo; la devuelven el piso,
   un muro y cada corte. Si arriba no hay dónde caer no pasa nada (`vacio`):
   nadie se pierde en el cielo por apretar de más.

   Cómo está hecho: no se invierte la gravedad, SE GIRA EL MUNDO media vuelta
   (`gira`: x → X − x, y → Y − y). Así correr, los muros, trepar y las tres armas
   siguen siendo los mismos y no saben nada de esto. `e.cor.volt` dice si está
   girado; todo lo guardado (tramos, `x0`, puntos) sigue derecho, y por eso antes
   de revivir se endereza. La pantalla gira su mundo igual y rueda la cámara.

   Un rival que quedó de cabeza (`m.inv`) guarda en `y` la parte de abajo de su
   cuerpo, no los pies: así la puntería de todos sirve sin cambios.

   Regla de la zona, igual para las tres armas: A UN RIVAL SE LE GANA EN SU
   CARA. A quien cuelga de cabeza no le entra nada (`tapa`).

   Reflejo   siempre está en la otra cara y dispara. Date vuelta: queda
             descolocado un momento antes de cambiarse él también.
   Plomo     pesa tanto que cerca suyo no se salta ni se da vuelta uno. Golpea
             el piso y la onda corre. Solo cae si le caes encima.
   Satélite  flota en medio y suelta una estrella que te sigue, pero dobla mal:
             date vuelta a último momento y se estrella.
   Gemelos   uno en cada cara. Si cae uno, el otro lo levanta: hay que alcanzar a
             los dos. Mandan una onda a ras del piso. */
(function (raiz, f) {
  if (typeof module === 'object' && module.exports) module.exports = f(require('../motor-movimiento.js'));
  else raiz.FiloCorona = f(raiz.FiloMovimiento);
})(typeof self !== 'undefined' ? self : this, function (mov) {
  'use strict';
  const { seno, recarga } = mov;
  const C = {
    alto: 8.6,                                     // de cara a cara: lo usan los tramos
    cae: 2.6, busca: 1.5, margen: 0.5, casi: 0.15, bufer: 0.14, deja: 40,   // deja: pasos sin poder volver a darse vuelta
    // reflejo
    refSorpresa: 1.0, refTarda: 1.7, refCruza: 0.42,
    // plomo
    ploR: 6, ploPesa: 34, ploSalto: 0.5, ploV: 1.7, ploVe: 9.5, ploAvisa: 0.95, ploDescansa: 1.5, ploIman: 3.6, ploToca: 1.5, ploOnda: 10,
    // satélite y su estrella
    satVe: 34, satAvisa: 0.9, satDescansa: 2.6, satV: 3.2, estV: 12.5, estDobla: 3.4, estVive: 5, estToca: 0.5,
    // gemelos
    gemLevanta: 3.6, gemVe: 17, gemAvisa: 0.8, gemDescansa: 2.1, gemOnda: 15,
    ondaV: 13, ondaAlto: 0.42, ondaAncho: 0.5,
    // cortinas de luz
    corAlto: 4.4, corHondo: 0.3, corNace: 7,
  };
  const min = Math.min, max = Math.max, abs = Math.abs;
  const largo = (x, y, z) => Math.sqrt(x * x + y * y + z * z);
  const suave = e => !!(e.op && e.op.tranquilo);
  const dureza = e => e.inf ? e.inf.dura || 0 : 0;

  // ---------- el giro ----------
  /* Alto del cuerpo de cada tipo: dos veces la altura de su centro. */
  const TALLA = { vigia: 2.2, escudo: 2.2, ronin: 2.2, mastin: 0.9, reflejo: 2.2, gemelo: 2.2, plomo: 2.4, satelite: 1.2 };
  const talla = m => TALLA[m.tipo] || 2.2;
  function giraMalo(m, X, Y) {
    m.x = X - m.x; m.y = Y - m.y - talla(m); m.vx = -(m.vx || 0); m.vy = -(m.vy || 0); m.fx = -m.fx; m.giro = 4096 - m.giro & 4095; m.inv = m.inv ? 0 : talla(m);
  }
  function giraCajas(e, X, Y) {
    const T = e.trazado, b = q => { const a = q[0], c = q[1]; q[0] = X - q[3]; q[3] = X - a; q[1] = Y - q[4]; q[4] = Y - c; };
    e.cajas.forEach(b); T.solidos.forEach(b); for (const r of T.ruta) { r[0] = X - r[0]; r[1] = Y - r[1]; }
  }
  /* La altura mortal también cambia de lado: 10 m más allá del techo más alto. */
  function pozo(e) { const q = e.trazado.puntos[0], v = e.cor; if (!q) return; if (v.fondo === null) v.fondo = q.fondo; q.fondo = v.volt ? v.Y - v.tope : v.fondo; }
  /* Media vuelta de todo. Hacerlo dos veces deja las cosas donde estaban. */
  function gira(e, x, y) {
    const v = e.cor; if (!v.volt) { v.X = 2 * x; v.Y = 2 * y; } const X = v.X, Y = v.Y; v.volt = !v.volt;
    giraCajas(e, X, Y); for (const m of e.malos) if (m.vivo) giraMalo(m, X, Y); else m.inv = 0;
    e.x = X - e.x; e.xa = X - e.xa; e.y = Y - e.y - e.h; e.ya = Y - e.ya - e.h; e.vx = -e.vx; e.vy = -e.vy; e.dx = -e.dx; e.dy = -e.dy; e.nx = -e.nx; e.giro = 4096 - e.giro & 4095; e.ultEje = 0;
    for (const b of e.balas) { b.x = X - b.x; b.y = Y - b.y; b.x0 = X - b.x0; b.y0 = Y - b.y0; b.vx = -b.vx; b.vy = -b.vy; }
    if (e.tiro) e.tiro = [X - e.tiro[0], Y - e.tiro[1], e.tiro[2]];
    pozo(e);
  }
  /* Lo mío vive derecho: dónde está quien juega en el mundo sin girar. */
  const derecho = (e, r) => { const v = e.cor; r.x = v.volt ? v.X - e.x : e.x; r.y = v.volt ? v.Y - e.y - e.h : e.y; r.z = e.z; return r; };
  const yo = {};

  // ---------- partida ----------
  const nuevo = () => ({ volt: false, X: 0, Y: 0, q: 1, pide: 0, no: 0, fondo: null, tope: 20, ondas: [], guia: null, reloj: 0, peso: 0, vueltas: 0, ant: true });
  function inicia(e) { e.cor = nuevo(); }
  function endereza(e) { if (e.cor && e.cor.volt) gira(e); }
  function antesRevive(e) { endereza(e); }
  function revive(e) { const v = e.cor; v.q = 1; v.pide = v.no = 0; v.guia = null; v.ondas.length = 0; v.reloj = 0; v.peso = 0; v.ant = true; for (const m of e.malos) if (!m.sellado) { m.inv = 0; limpia(m); } acomoda(e); }
  const limpia = m => { m.roto = false; m.levanta = 0; m.cae = 0; m.cruza = 0; m.lista = 0; };
  function sale(e) { endereza(e); e.cor = null; for (const m of e.malos) m.inv = 0; }
  /* Hasta dónde se cae para arriba: el techo más alto de lo que hay puesto. */
  function techo(e) { let y = 0; for (const c of e.trazado.cajas) if (c[6] && c[6].papel !== 'columna' && c[4] > y) y = c[4]; e.cor.tope = y + 10; }
  /* Se rehicieron las cajas (derechas): se giran si el mundo está girado. */
  function junta(e) { const v = e.cor; if (!v) return; if (!v.volt) techo(e); if (v.volt) giraCajas(e, v.X, v.Y); }
  /* Empieza un tramo: la altura mortal viene derecha (motor-infinito.js, `ancla`)
     y los rivales del que sigue acaban de aparecer. A los gemelos se les dice
     quién es su hermano. */
  function entra(e) {
    const v = e.cor, g = e.inf; v.fondo = null; v.reloj = 0; pozo(e);
    for (const p of g.puestos) {
      const t = e.trazado.tramos[p.k]; for (const i of p.malos) { const m = e.malos[i]; if (p.n > g.n || !m.lista) { limpia(m); m.par = -1; m.inv = 0; } }
      for (const [a, b] of t.parejas || []) { const x = p.malos.find(i => e.malos[i].sitio === t.sitios[a]), y = p.malos.find(i => e.malos[i].sitio === t.sitios[b]); if (x === undefined || y === undefined) continue; const A = e.malos[x], B = e.malos[y]; if (A.tipo === 'gemelo' && B.tipo === 'gemelo') { A.par = y; B.par = x; } }
    }
    acomoda(e);
  }
  /* Rivales recién puestos: los del techo parten de cabeza. */
  function acomoda(e) {
    const v = e.cor; for (const m of e.malos) if (m.vivo && !m.lista) { m.lista = 1; cuelga(e, m); m.inv = m.cara ? talla(m) : 0; if (v.volt) giraMalo(m, v.X, v.Y); }
  }
  /* ¿Cuelga del techo? Lo dice el lugar: piso no tiene, pero sí un techo encima. */
  function cuelga(e, m) {
    m.cara = 0; if (m.tipo === 'satelite') return; const v = e.cor, x = v.volt ? v.X - m.x0 : m.x0; let t = null;
    for (const b of e.cajas) {
      if (!roza(b, x, m.z0, 0)) continue; const y0 = v.volt ? v.Y - b[4] : b[1], y1 = v.volt ? v.Y - b[1] : b[4];
      if (abs(y1 - m.y0) < 0.3) return; if (y0 > m.y0 + 0.5 && y0 < m.y0 + 3.4 && (t === null || y0 < t)) t = y0;
    }
    if (t !== null) { m.cara = 1; m.y0 = m.y = t - talla(m); }
  }

  // ---------- darse vuelta ----------
  const roza = (b, x, z, r) => x > b[0] - r && x < b[3] + r && z > b[2] - r && z < b[5] + r;
  /* ¿Dónde se caería dándose vuelta ahora? Punto bajo el techo, o null. */
  const ES = [1, 0.7, 1.25, 0.35, 0];
  function destino(e, solo) {
    const y0 = e.y + e.h, u = max(C.cae, min(e.vy, 4));
    for (let k = 0; k < (solo ? 1 : ES.length); k++) {
      const vx = e.vx * ES[k], vz = e.vz * ES[k]; let y = y0, t = 0;
      while (t < C.busca) {
        t += 1 / 40; const n = y0 + u * t + 11 * t * t, x = e.x + vx * t, z = e.z + vz * t; let hay = null;
        for (const b of e.cajas) if (b[1] >= y - 0.05 && b[1] <= n && roza(b, x, z, solo ? 0.1 : C.margen) && (!hay || b[1] < hay[1])) hay = b;
        if (hay) { if (hay[6] && (hay[6].papel === 'columna' || hay[6].papel === 'altar')) break; return { x, y: hay[1], z, t, k: ES[k] }; }
        y = n;
      }
    }
    return null;
  }
  /* ¿Está por pisar? Entonces apretar es saltar otra vez, no darse vuelta. */
  function porPisar(e) {
    if (e.vy > 0) return false; const d = -e.vy * C.casi + 0.25;
    for (const b of e.cajas) if (b[4] <= e.y + 0.05 && b[4] >= e.y - d && roza(b, e.x, e.z, 0.3)) return true;
    return false;
  }
  const puede = e => !e.suelo && !e.muro && e.cor.q > 0 && e.cor.peso <= 0 && e.vuelo < 0 && !(e.estoca > 0) && !(e.maza === 2) && !(e.trepa > 0) && !e.muerto;
  function antes(e, en, dt) {
    const v = e.cor; if (!v) return;
    /* Si a la velocidad que traía se pasaba del borde, el aire lo acompaña hasta donde sí hay piso. */
    const g = v.guia; if (g) { if (e.suelo || e.muro || g.t <= 0 || e.dash > 0 || e.estoca > 0 || e.vuelo >= 0 || e.muerto) v.guia = null; else { const t = max(g.t, 0.05); e.vx = (g.x - e.x) / t; e.vz = (g.z - e.z) / t; g.t -= dt; } }
    if (v.no > 0) v.no--;
    const baja = en.salta && !v.ant; v.ant = en.salta; if (v.pide > 0) v.pide--;
    if (e.suelo || e.muro) { v.q = 1; v.pide = 0; return; }
    if (baja && e.coy <= 0 && !v.no && !porPisar(e)) v.pide = 12;
    if (v.pide > 0) e.antSalta = true;             // este toque ya no es un salto
  }
  function vuelta(e) {
    const v = e.cor; if (!v.pide || e.pasos % 2) return;      // la mirada se graba en los pasos pares: ahí se da vuelta
    if (!puede(e)) { if (e.cor.peso > 0) { e.ev.push(['pesado']); v.pide = 0; } return; }
    const D = destino(e); if (!D) { v.pide = 0; e.ev.push(['vacio']); return; }
    const p = tramoDe(e); v.pide = 0; v.q = 0; v.no = C.deja; v.vueltas++; e.buf = 0; e.dash = 0; e.lento = 0;
    gira(e, p ? p.x : 0, (p ? p.y : 0) + C.alto / 2); v.guia = D.k === 1 ? null : { x: v.X - D.x, z: D.z, t: D.t }; e.vy = min(e.vy, -C.cae); e.ev.push(['voltea', v.volt ? 1 : 0]);
  }
  const tramoDe = e => { const g = e.inf; return g && g.puestos.find(p => p.n === g.n); };

  // ---------- ondas a ras del piso ----------
  /* {x, y, z, cara, r, R, v, fx, fz}: un aro que crece; con (fx, fz) es solo un
     arco hacia ese lado. En coordenadas derechas. */
  function onda(e, m, R, v, arco) {
    const c = e.cor, a = m.cara ? 1 : 0, x = c.volt ? c.X - m.x : m.x, alto = m.y0 + (a ? talla(m) : 0);
    const fx = arco ? (c.volt ? -m.fx : m.fx) : 0, fz = arco ? m.fz : 0; c.ondas.push({ x, y: alto, z: m.z, cara: a, r: 0.8, R, v, fx, fz, de: e.malos.indexOf(m) }); e.ev.push(['onda', e.malos.indexOf(m), R]);
  }
  function ondas(e, dt) {
    const v = e.cor; if (!v.ondas.length) return; derecho(e, yo); const cara = v.volt ? 1 : 0;
    for (const o of v.ondas) {
      const a = o.r; o.r += o.v * dt; if (o.r > o.R) { o.fin = true; continue; }
      if (o.cara !== cara || e.dash > 0 || e.estoca > 0 || e.vuelo >= 0) continue;
      const pies = o.cara ? o.y - (yo.y + e.h) : yo.y - o.y; if (pies < -0.6 || pies > C.ondaAlto) continue;
      const X = yo.x - o.x, Z = yo.z - o.z, d = largo(X, 0, Z); if (d < a - C.ondaAncho || d > o.r + C.ondaAncho) continue;
      if (o.fx || o.fz) if ((X * o.fx + Z * o.fz) / (d || 1) < 0.72) continue;
      e.herida = e.herida || 'onda'; e.culpable = o.de;
    }
    if (v.ondas.some(o => o.fin)) v.ondas = v.ondas.filter(o => !o.fin);
  }

  // ---------- cortinas de luz ----------
  /* tramo.cortinas: [{cara, z0, z1, v, cada, en}]. Una pared de luz que llena
     media altura y viene hacia quien juega desde z0 (lejos) hasta z1 (cerca). */
  function cortinas(e, p, t, sigue) {
    if (!t.cortinas) return; const v = e.cor, k = 1 + 0.35 * dureza(e);
    for (const c of t.cortinas) {
      const L = c.z1 - c.z0, d = (v.reloj * c.v * k + c.en) % c.cada;
      for (let q = d; q < L; q += c.cada) { if (sigue(c, p.z + c.z0 + q, min(1, q / C.corNace, (L - q) / 3)) === false) return; }
    }
  }
  function hiereCortinas(e) {
    const p = tramoDe(e); if (!p) return; const t = e.trazado.tramos[p.k]; if (!t.cortinas) return; derecho(e, yo);
    cortinas(e, p, t, (c, z, vivo) => {
      if (vivo < 1 || abs(yo.z - z) > C.corHondo + 0.3 || e.dash > 0) return true;
      const y0 = c.cara ? p.y + C.alto - C.corAlto + 0.35 : p.y - 1, y1 = c.cara ? p.y + C.alto + 1 : p.y + C.corAlto - 0.35;
      if (yo.y + e.h > y0 && yo.y < y1) { e.herida = e.herida || 'cortina'; return false; } return true;
    });
  }

  // ---------- rivales ----------
  function mira(m, X, Z, l) { m.fx = X / l; m.fz = Z / l; }
  const frente = (m, X, Z, l, dt, U) => U.gira(m, X / l, Z / l, 6 * dt);

  function reflejo(e, m, i, dt, X, Y, Z, d, U) {
    const l = d || 1, v = e.cor;
    if (m.cruza > 0) {                             // va de una cara a la otra
      m.cruza = max(0, m.cruza - dt); const q = 1 - m.cruza / C.refCruza, s = q * q * (3 - 2 * q); m.y = m.de + (m.a - m.de) * s; m.ap = 0; m.estado = 'cruza'; m.ve = false; m.abierto = 0;
      if (m.cruza <= 0) { m.y = m.a; m.estado = 'quieto'; m.t = -0.5; m.vendido = false; } return;
    }
    if (m.inv) { m.sorpresa = 0; U.vigia(e, m, i, dt, X, Y, Z, d); return; }
    // en tu misma cara: descolocado, y al rato se cambia
    frente(m, X, Z, l, dt, U); m.guarda = false; m.t = 0; m.ap = 0; m.ve = m.mira && d < 26;
    if (!m.sorpresa) { if (!(m.ve && e.suelo && d < 20)) { m.estado = 'quieto'; return; } m.sorpresa = 0.001; e.ev.push(['sorprende', i]); }
    const T = C.refSorpresa * (suave(e) ? 1.6 : 1) * (1.15 - 0.3 * dureza(e)); m.sorpresa += dt; m.estado = 'abierto'; m.abierto = max(0.01, T - m.sorpresa);
    if (m.sorpresa < T) return;
    m.sorpresa = 0; m.abierto = 0; if (!cabe(e, m, v)) { m.estado = 'quieto'; return; }
    m.de = m.y; m.a = m.otro; m.cruza = C.refCruza; m.cara = m.cara ? 0 : 1; m.y0 = m.cara ? m.alto0 : m.bajo0; m.inv = talla(m); e.ev.push(['refleja', i]);
  }
  /* ¿Hay otra cara enfrente? Deja en m.otro la altura a la que quedaría. */
  function cabe(e, m) {
    let y = null; const h = talla(m); for (const b of e.cajas) if (b[1] > m.y + h && b[1] < m.y + 12 && roza(b, m.x, m.z, -0.3) && (y === null || b[1] < y)) y = b[1];
    if (y === null) return false; m.otro = y - h; const a = m.cara ? -1 : 1, s = m.otro - m.y; m.bajo0 = a > 0 ? m.y0 : m.y0 - s; m.alto0 = a > 0 ? m.y0 + s : m.y0; return true;
  }

  function plomo(e, m, i, dt, X, Y, Z, d, U) {
    const l = d || 1; m.guarda = false; m.ve = m.mira && d < 30; m.abierto = 0;
    const encima = !m.inv && Y > 0.5;
    // Le caes encima: su propio peso te trae.
    if (encima && !e.suelo && e.vy < 0 && Y < 11 && d < C.ploIman && e.vuelo < 0) { const k = min(1, 9 * dt), v = max(0, -e.vy); const t = max(0.12, Y / (v + 6)); e.vx += (-X / t - e.vx) * k; e.vz += (-Z / t - e.vz) * k; }
    if (encima && !e.suelo && e.vy < -4 && d < C.ploToca && Y < 3.1) {
      e.ev.push(['aplasta', i, m.x, m.y + 2.2, m.z]); m.roto = true; U.corta(e, i, -6); e.vy = 9.5; e.cor.q = 1; e.congela = max(e.congela, 12); return;
    }
    if (m.t < 0) { m.t = min(0, m.t + dt); m.estado = 'recarga'; m.ap = 0; return; }
    if (m.estado === 'golpe') {
      const T = C.ploAvisa * (suave(e) ? 1.5 : 1) * (1.1 - 0.25 * dureza(e)); m.t += dt; m.ap = min(1, m.t / T);
      if (m.t >= T) { m.t = -C.ploDescansa; m.ap = 0; m.estado = 'recarga'; e.ev.push(['golpea', i]); onda(e, m, C.ploOnda, C.ondaV, false); } return;
    }
    if (m.inv || !m.ve) { m.estado = 'quieto'; return; }
    frente(m, X, Z, l, dt * 0.4, U);
    if (d < C.ploVe && abs(Y) < 2.2 && U.turno(e, m)) { m.estado = 'golpe'; m.t = 0; e.ev.push(['avisa', i, 'plomo']); return; }
    m.estado = 'corre'; m.vx = m.fx * C.ploV; m.vz = m.fz * C.ploV; if (d > 3) U.anda(e, m, dt);
  }

  function satelite(e, m, i, dt, X, Y, Z, d, U) {
    const l = d || 1; m.guarda = false; m.abierto = 0; m.ve = m.mira && d < C.satVe; frente(m, X, Z, l, dt, U);
    // ronda su lugar de lado a lado
    m.ronda = ((m.ronda || i * 700) + C.satV * 190 * dt) % 4096; const c = e.cor, x0 = c.volt ? c.X - m.x0 : m.x0; m.x = x0 + 2.2 * seno(m.ronda | 0); m.z = m.z0 + 1.2 * seno((m.ronda * 2 | 0) & 4095);
    const v = largo(e.vx, 0, e.vz), pasado = v > 4 && (e.vx * X + e.vz * Z) / (v * l) > 0.35;
    if (m.t < 0) { m.t = min(0, m.t + dt); m.estado = 'recarga'; m.ap = 0; return; }
    if (m.estado !== 'apunta') { m.estado = 'quieto'; m.ap = 0; if (!m.ve || pasado || d < 6 || e.balas.some(b => b.de === i && b.sigue && !b.mia) || !U.turno(e, m)) return; m.estado = 'apunta'; m.t = 0; e.ev.push(['avisa', i, 'satelite']); }
    m.t += dt; const T = C.satAvisa * (suave(e) ? 1.5 : 1); m.ap = min(1, m.t / T); if (!m.ve) { m.t = 0; m.estado = 'quieto'; m.ap = 0; return; } if (m.t < T) return;
    m.t = -C.satDescansa * (1.15 - 0.4 * dureza(e)); m.ap = 0; m.estado = 'recarga';
    const y = m.y + 0.6, x = m.x + X / l * 0.9, z = m.z + Z / l * 0.9, V = C.estV * (suave(e) ? 0.75 : 1) * (1 + 0.2 * dureza(e)), a = e.x - x, b = e.y + 1 - y, q = e.z - z, L = largo(a, b, q) || 1;
    e.balas.push({ x, y, z, x0: x, y0: y, z0: z, vx: a / L * V, vy: b / L * V, vz: q / L * V, v: 0, de: i, mia: false, fuera: false, sigue: V, edad: 0 }); e.ev.push(['dispara', i]);
  }
  /* Las estrellas doblan hacia quien juega, pero no mucho. */
  function estrellas(e, dt) {
    for (const b of e.balas) {
      if (!b.sigue || b.mia) continue; b.edad += dt; if (b.edad > C.estVive) { b.fuera = true; e.ev.push(['chispa', b.x, b.y, b.z]); continue; } b.v = min(b.v, 1);
      const X = e.x - b.x, Y = e.y + e.h * 0.55 - b.y, Z = e.z - b.z, L = largo(X, Y, Z) || 1, V = b.sigue, k = C.estDobla * dt;
      if (e.dash <= 0 && e.estoca <= 0 && e.vuelo < 0 && largo(X, 0, Z) < C.estToca && b.y > e.y - 0.1 && b.y < e.y + e.h + 0.1) { b.fuera = true; e.herida = e.herida || 'estrella'; e.culpable = b.de; e.tiro = [b.x0, b.y0, b.z0]; continue; }
      if ((X * b.vx + Y * b.vy + Z * b.vz) / (L * V) < -0.2) continue;       // la que ya pasó de largo no vuelve
      let x = b.vx / V + X / L * k, y = b.vy / V + Y / L * k, z = b.vz / V + Z / L * k; const q = largo(x, y, z) || 1; b.vx = x / q * V; b.vy = y / q * V; b.vz = z / q * V;
    }
    if (e.balas.some(b => b.fuera)) e.balas = e.balas.filter(b => !b.fuera);
  }

  function gemelo(e, m, i, dt, X, Y, Z, d, U) {
    const l = d || 1; m.guarda = false; m.ve = m.mira && d < 30; if (m.abierto > 0) { m.abierto -= dt; m.ap = 0; m.estado = 'abierto'; m.t = 0; }
    const o = m.par >= 0 ? e.malos[m.par] : null;
    if (o && !o.vivo && o.par === i && !o.sellado) {               // su hermano cayó: lo levanta si le dan tiempo
      if (!m.levanta) { m.levanta = 0.001; e.ev.push(['llama', i, m.par]); }
      const T = C.gemLevanta * (suave(e) ? 1.6 : 1) * (1.1 - 0.3 * dureza(e)); m.levanta += dt; m.ap = 0; if (m.abierto <= 0) m.estado = 'llama'; m.t = 0; frente(m, X, Z, l, dt, U);
      if (m.levanta >= T) { m.levanta = 0; U.nace(o, m.par); limpia(o); e.ev.push(['llega', m.par], ['levanta', i, m.par]); acomoda(e); m.t = -0.6; }
      return;
    }
    m.levanta = 0; if (m.abierto > 0) return; frente(m, X, Z, l, dt, U);
    if (m.t < 0) { m.t = min(0, m.t + dt); m.estado = 'recarga'; m.ap = 0; return; }
    if (m.estado === 'golpe') {
      const T = C.gemAvisa * (suave(e) ? 1.5 : 1); m.t += dt; m.ap = min(1, m.t / T);
      if (m.t >= T) { m.t = -C.gemDescansa * (1.1 - 0.35 * dureza(e)); m.ap = 0; m.estado = 'recarga'; e.ev.push(['golpea', i]); onda(e, m, C.gemOnda, C.ondaV, true); } return;
    }
    m.estado = 'quieto'; if (!m.inv && m.ve && d < C.gemVe && d > 2.5 && abs(Y) < 2.4 && U.turno(e, m)) { m.estado = 'golpe'; m.t = 0; e.ev.push(['avisa', i, 'gemelo']); }
  }

  /* ¿Aguanta lo que le llega? A quien cuelga de cabeza no le entra nada; al
     Plomo solo lo termina quien le cae encima. */
  function tapa(e, m, i, como, U) {
    if (como === 'cadena') return m.tipo === 'plomo' || m.tipo === 'satelite' || !!m.inv;
    if (como === 'cuerpo') return m.tipo === 'plomo' || m.tipo === 'satelite' || m.cruza > 0;
    if (m.tipo === 'satelite') return false;
    if (m.tipo === 'plomo') {
      if (m.roto) return false;
      const X = e.x - m.x, Z = e.z - m.z, d = largo(X, 0, Z), arriba = !m.inv && e.y > m.y + 1.6;
      if (como === 'maza' && !m.inv && e.maza >= 2 && e.mazaY - m.y > 3) return false;                 // el martillazo desde la otra cara también es caerle encima
      if (como === 'tiro' && arriba && e.vy < 0) return false;
      choca(e, m, i, X, Z, d, como); return true;
    }
    if (como === 'bala') return false;                                                                   // su propia bala de vuelta sí
    if (m.inv && !(m.cruza > 0)) { choca(e, m, i, e.x - m.x, e.z - m.z, largo(e.x - m.x, 0, e.z - m.z), como); return true; }
    return false;
  }
  function choca(e, m, i, X, Z, d, como) {
    if (m.golpe === e.tajoN && como !== 'tiro') return; m.golpe = e.tajoN; e.tajoDio = true; const l = d || 1, y = m.inv ? m.y - 0.1 : m.y + 1.3;
    e.ev.push([como === 'tiro' ? 'rebota' : 'bloquea', i, m.x + X / l * 0.9, como === 'tiro' && e.impacto && e.impacto.y ? e.impacto.y : y, m.z + Z / l * 0.9]);
    if (como !== 'tiro' && !m.inv) { const v = -(e.vx * X + e.vz * Z) / l, k = max(0, v) + 5; e.vx += X / l * k; e.vz += Z / l * k; }
  }

  // ---------- un paso ----------
  function despues(e, en, dt) {
    const v = e.cor; if (!v) return; v.reloj += dt; acomoda(e);
    if (e.ev.some(q => q[0] === 'corta')) { v.q = 1; v.no = min(v.no, 6); }
    // el peso del Plomo: cerca suyo cuesta despegar y no se puede dar vuelta
    let peso = 0; for (const m of e.malos) if (m.vivo && m.tipo === 'plomo' && !m.inv && abs(e.y - m.y) < 9) { const d = largo(e.x - m.x, 0, e.z - m.z); if (d < C.ploR) peso = max(peso, 1); }
    if (peso && e.y > 0 && e.ev.some(q => q[0] === 'salto') && e.vy > 0) e.vy *= C.ploSalto;
    if (peso && !e.suelo && !e.muro && e.dash <= 0) e.vy = max(-30, e.vy - C.ploPesa * dt); v.peso = peso;
    estrellas(e, dt); ondas(e, dt); hiereCortinas(e); vuelta(e);
  }

  const rivales = {
    reflejo: { cuerpo: [1.1, 0.6], talla: [0.2, 1.6, 0.3], hace: reflejo, tapa, nace: limpia }, plomo: { cuerpo: [1.2, 0.95], talla: [0.3, 1.6, 0.8], firme: true, hace: plomo, tapa, nace: limpia },
    satelite: { cuerpo: [0.6, 0.85], talla: [0.4, 0.4, 0.55], firme: true, hace: satelite, tapa, nace: limpia }, gemelo: { cuerpo: [1.1, 0.6], talla: [0.2, 1.55, 0.36], hace: gemelo, tapa, nace: limpia },
  };
  return { C, talla, inicia, sale, entra, antesRevive, revive, junta, antes, despues, rivales, destino, puede, derecho, cortinas, tramoDe, acomoda, gira };
});
