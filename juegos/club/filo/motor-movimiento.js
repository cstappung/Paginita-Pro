// FILO — movimiento de Centella: correr, saltar, muros, deslizarse, trepar,
// impulso y tiempo lento. Motor puro (navegador y Node): sin reloj, sin azar.
//
// La misma entrada tiene que dar el mismo resultado en todos los equipos, así
// que aquí solo se usan sumas, productos, divisiones y Math.sqrt, que son
// exactos por norma. Nada de Math.sin, cos, atan2, hypot, pow ni exp.
(function (raiz, fabrica) {
  if (typeof module === 'object' && module.exports) module.exports = fabrica();
  else raiz.FiloMovimiento = fabrica();
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  const DT = 1 / 120;
  const VUELTA = 4096;            // unidades de giro por vuelta

  const K = {
    // suelo
    corre: 10.5, acel: 95, exceso: 7,          // lo que pasa de «corre» se pierde de a poco
    // aire
    aire: 9.5, acelAire: 34, g: 22, caidaMax: 32,
    salto: 8.4, coyote: 0.11, bufer: 0.13,
    // deslizarse
    desliz: 15.5, deslizMin: 7, roce: 6, deslizEspera: 0.8, deslizDobla: 9, deslizRoza: 2, gatea: 5.5,
    // muros
    muroVel: 12.8, muroMax: 17, muroAcel: 34, muroT: 1.7, muroG: 2.6, muroMin: 4,
    muroSube: 1.2, muroSalto: 8.2, muroLado: 6.8, muroMira: 3.6, muroSepa: 0.25,
    atraeLado: 7.5, atraeFrente: 7, atraeVel: 10, atraeAcel: 80,
    muroCoyote: 0.16, muroCerca: 0.32, muroCanto: 1.2, muroRoza: 14,
    // impulso y tiempo lento
    dash: 30, dashT: 0.15, dashEspera: 0.7, dashSuelo: 1.1, dashSale: 13.5, dashSalto: 15,
    lento: 0.22, lentoTras: 0.1, lentoMax: 0.9, lentoCarga: 0.6, lentoAcel: 2.6,
    // cuerpo
    r: 0.36, alto: 1.75, bajo: 0.8, escalon: 0.46, trepa: 1.35, trepaV: 7.2, roza: 0.22,
    zancada: 2.8,                              // metros entre pisada y pisada
  };

  // ---- seno de tabla: serie de Taylor en el primer octavo, el resto por simetría
  const TABLA = new Float64Array(VUELTA);
  (function () {
    const Q = VUELTA / 4, O = VUELTA / 8, paso = 2 * 3.141592653589793 / VUELTA;
    const s = new Float64Array(Q + 1);
    for (let i = 0; i <= O; i++) {
      const x = i * paso, q = x * x;
      let t = x, S = x, u = 1, C = 1;
      for (let k = 1; k < 10; k++) {
        t *= -q / ((2 * k) * (2 * k + 1)); S += t;
        u *= -q / ((2 * k - 1) * (2 * k)); C += u;
      }
      s[i] = S; s[Q - i] = C;
    }
    for (let i = 0; i <= Q; i++) {
      TABLA[i] = s[i];
      TABLA[(VUELTA / 2 - i)] = s[i];
      TABLA[(VUELTA / 2 + i) % VUELTA] = -s[i];
      TABLA[(VUELTA - i) % VUELTA] = -s[i];
    }
    TABLA[0] = TABLA[VUELTA / 2] = 0;
  })();
  const seno = a => TABLA[a & (VUELTA - 1)];
  const coseno = a => TABLA[(a + VUELTA / 4) & (VUELTA - 1)];

  const max = Math.max, min = Math.min, abs = Math.abs;
  const largo = (a, b) => Math.sqrt(a * a + b * b);
  const EPS = 1e-4;

  // ---- choques
  const toca = (b, x, y, z, h) =>
    x + K.r > b[0] && x - K.r < b[3] && y + h > b[1] && y < b[4] && z + K.r > b[2] && z - K.r < b[5];
  function libre(e, x, y, z, h) {
    const L = e.cerca;
    for (let i = 0; i < L.length; i++) if (toca(L[i], x, y, z, h)) return false;
    return true;
  }
  // ---- lo que viene de frente (pórticos sobre el tren)
  // El tren no se mueve: se mueve lo demás. trazado.moviles = {v, cada, primero,
  // desde, hasta, tipos: [{en, tipo, caja: [x0, y0, x1, y1], hondo}]}. La serie
  // se repite cada `cada` metros y parte `primero` metros delante de donde se
  // nace o revive: así siempre llega igual y se puede aprender.
  // Nacen en `desde` y no hieren en sus primeros `nace` metros: ahí se están
  // dibujando, y nadie debe morir por algo que apareció encima.
  // est.moviles queda como lista de [x0,y0,z0,x1,y1,z1,tipo] para dibujarla.
  function pasaMoviles(e, dt) {
    const m = e.trazado && e.trazado.moviles, L = e.moviles; if (!m) return;
    e.movilT += dt; e.movilD = m.v * dt;       // cuánto avanzaron en este paso
    // Al salir trepando de un vagón hundido no hay cómo agacharse: un respiro.
    e.salvo = e.trepa > 0 ? 0.3 : e.salvo - dt;
    // Quien viene saltando desde el otro tren (x > m.vecino) tampoco puede
    // esquivar: no lo hieren hasta un instante después de pisar.
    if (e.x > m.vecino) e.cruza = true;
    if (e.cruza) { e.salvo = max(e.salvo, 0.12); if (e.suelo && e.x <= m.vecino) e.cruza = false; }
    const base = e.movilZ - m.primero + m.v * e.movilT; let n = 0;
    for (let i = 0; i < m.tipos.length; i++) {
      const q = m.tipos[i], b = q.caja;
      // la más lejana dentro del tramo, y de ahí hacia atrás
      let z = base - q.en; z -= Math.ceil((z - m.desde) / m.cada) * m.cada; if (z < m.desde) z += m.cada;
      for (; z < m.hasta; z += m.cada) {
        // ninguna aparece detrás ni encima al nacer: las que ya habrían pasado no existen
        if (z > base + 0.01) break;
        const c = L[n] || (L[n] = [0, 0, 0, 0, 0, 0, '']); n++;
        c[0] = b[0]; c[1] = b[1]; c[2] = z; c[3] = b[2]; c[4] = b[3]; c[5] = z + q.hondo; c[6] = q.tipo;
        if (e.salvo <= 0 && z - m.desde >= (m.nace || 0) && toca(c, e.x, e.y, e.z, e.h)) e.herida = 'portico';
      }
    }
    L.length = n;
  }

  // ---- lo que queda fuera del recorrido
  // Las paredes siguen hacia arriba sin verse: nadie se sube a ellas para correr
  // por fuera. Una caja con {bajo: true} no sigue: el camino pasa por encima.
  const PARED = { fachada: 1, pantalla: 1, marco: 1 };
  const CIELO = 4000, TOPE = { papel: 'tope' }, CANTO = { papel: 'tope', canto: true };
  const pared = m => !!m && PARED[m.papel] === 1 && !m.bajo;
  // Los edificios de la ciudad que no son parte del trazado (trazado.solidos, los
  // saca filo3d/solidos.cjs): chocan igual que se ven, y pisar uno es caerse.
  const FUERA = { papel: 'fuera' };
  const esFuera = m => !!m && m.papel === 'fuera';

  // Solo las cajas que este paso puede tocar.
  function junta(e) {
    const L = e.cerca, C = e.cajas, S = e.trazado && e.trazado.solidos, V = e.velos || (e.velos = []); let n = 0, k = 0;
    const lado = b => b[0] < e.x + 1.6 && b[3] > e.x - 1.6 && b[2] < e.z + 1.6 && b[5] > e.z - 1.6;
    const velo = (b, y0, y1, m) => {
      const v = V[k] || (V[k] = [0, 0, 0, 0, 0, 0, null]); k++;
      v[0] = b[0]; v[1] = y0; v[2] = b[2]; v[3] = b[3]; v[4] = y1; v[5] = b[5]; v[6] = m; L[n++] = v;
    };
    for (let i = 0; i < C.length; i++) {
      const b = C[i]; if (!lado(b) || b[1] >= e.y + 4) continue;
      if (b[4] > e.y - 2) L[n++] = b;
      if (pared(b[6])) velo(b, b[4], CIELO, b[6].muro ? CANTO : TOPE);
    }
    if (S) for (let i = 0; i < S.length; i++) {
      const b = S[i]; if (lado(b) && b[1] < e.y + 4 && b[4] > e.y - 2) velo(b, b[1], b[4], FUERA);
    }
    L.length = n;
  }

  // ---- estado
  // Se llama al crear la carrera y cada vez que se revive: deja a Centella
  // quieta en (x, y, z), que ya debe haber puesto quien llama.
  function inicia(e) {
    // Dos caídas seguidas desde el mismo punto: los muros empiezan a atraer.
    // Morir de un tiro no cuenta; llegar al punto siguiente lo borra.
    const cayo = e.vy < -12;
    e.caidas = cayo && e.caeP === e.punto ? e.caidas + 1 : cayo ? 1 : e.caeP === e.punto ? e.caidas | 0 : 0; e.caeP = e.punto;
    e.vx = e.vy = e.vz = 0;
    e.h = K.alto; e.suelo = true; e.desl = false; e.deslC = 0; e.piso = null;
    e.muro = 0; e.nx = e.nz = 0; e.muroT = 0; e.muroV = 0; e.muroD = 1;
    e.ultEje = 0; e.ultPos = 0; e.ultY = 0; e.ultSalto = false; e.sepa = 0;
    e.coy = 0; e.coyMuro = false; e.buf = 0;
    e.dash = 0; e.dashC = 0; e.dashAire = true; e.dashV = 0; e.dx = e.dy = e.dz = 0;
    e.lento = 0; e.lentoQ = tope(e); e.impBuf = 0; e.impT = 0;
    e.zanc = 0; e.pie = 1;                     // avance de la zancada (0–1) y pie que toca
    e.trepa = 0; e.trepY = 0; e.tvx = e.tvz = 0;
    e.antSalta = e.antImpulso = e.reloj > 0; e.antDesliza = false;    // al revivir, lo que ya venía apretado no cuenta
    e.giro = e.giro | 0; e.alza = e.alza | 0;
    e.movilT = e.movilD = e.salvo = 0; e.cruza = false; e.movilZ = e.z; if (!e.moviles) e.moviles = [];
    if (!e.cerca) e.cerca = []; e.fuera = false;
    if (!e.ev) e.ev = [];
  }
  /* Pasó a otro lugar sin dejar de correr (compuerta de «Sin fin»): se queda con
     lo suyo y suelta lo que dependía de dónde estaba, el muro o el borde al que trepaba. */
  function pasa(e) {
    e.muro = 0; e.nx = e.nz = 0; e.muroT = 0; e.ultEje = 0; e.ultPos = 0; e.ultY = 0; e.ultSalto = false; e.coyMuro = false;
    e.trepa = 0; e.trepY = 0; e.tvx = e.tvz = 0; e.piso = null; e.fuera = e.cruza = false; e.movilZ = e.z; e.caidas = 0; e.caeP = e.punto;
  }
  const tranquilo = e => !!(e.op && e.op.tranquilo);
  const tope = e => tranquilo(e) ? K.lentoMax * 2 : K.lentoMax;
  // Un corte devuelve el impulso: lo llama el combate.
  function recarga(e) { e.dashC = 0; e.dashAire = true; e.lentoQ = min(tope(e), e.lentoQ + 0.35); }

  // ---- impulso
  function lanza(e, en) {
    const g = en.giro, s = seno(g), c = coseno(g);
    let fx, fy, fz;
    if (en.ax && !en.az) {                     // solo de lado: esquive
      const q = en.ax > 0 ? 1 : -1; fx = c * q; fz = -s * q; fy = 0;
    } else {
      // tres cuartos de la inclinación: mirar un poco abajo no te entierra
      const p = Math.round(en.alza * 0.75), cp = coseno(p);
      const atras = en.az > 0.3 ? -1 : 1;
      fx = -s * cp * atras; fz = -c * cp * atras; fy = atras > 0 ? seno(p) : 0;
      if (fy < -0.5) { const k = largo(fx, fz) || 1, m = 0.8660254037844386 / k; fx *= m; fz *= m; fy = -0.5; }
    }
    if (e.suelo && fy < 0) { const k = largo(fx, fz) || 1; fx /= k; fz /= k; fy = 0; }
    if (e.muro) {                              // desde un muro no se empuja contra él
      const d = fx * e.nx + fz * e.nz; if (d < 0) { fx -= d * e.nx; fz -= d * e.nz; }
      sueltaMuro(e, false);
    }
    if (!e.suelo) e.dashAire = false;
    // En el suelo tarda más en volver: encadenarlo no puede ganarle a jugar bien.
    e.dash = K.dashT; e.dashV = 0; e.dashC = e.suelo ? K.dashSuelo : K.dashEspera; e.impBuf = 0;
    e.dx = fx; e.dy = fy; e.dz = fz; e.lento = 0; e.trepa = 0;
    e.ev.push(['impulso']);
  }

  // Primera mitad del paso: decide si el mundo va lento y devuelve cuánto dura
  // este paso para todos (movimiento, enemigos y balas).
  function escala(e, en) {
    const base = tranquilo(e) ? DT * 0.85 : DT;
    const imp = !!en.impulso, baja = imp && !e.antImpulso, sube = !imp && e.antImpulso;
    e.antImpulso = imp;
    if (e.impBuf > 0) e.impBuf -= DT;
    if (baja) e.impBuf = K.bufer;
    e.impT = imp ? e.impT + DT : 0;
    const puede = e.dashC <= 0 && (e.suelo || e.dashAire);
    if (e.impBuf > 0 && puede && !e.lento) {
      // En el aire un toque es impulso y mantener es apuntar en tiempo lento.
      if (e.suelo || !imp || e.lentoQ < 0.12) lanza(e, en);
      else if (e.impT >= K.lentoTras) { e.lento = 1; e.impBuf = 0; e.ev.push(['lento']); }
    }
    if (e.lento) {
      e.lentoQ -= DT;
      if (sube || !imp || e.lentoQ <= 0 || e.suelo) lanza(e, en);
      else return base * K.lento;
    } else e.lentoQ = min(tope(e), e.lentoQ + DT * K.lentoCarga);
    return base;
  }

  // ---- muros
  // Solo se corre por las cajas marcadas {muro:true}: son las que la ciudad
  // viste de pantalla o fachada lisa, y así lo que se ve es lo que se puede.
  function buscaMuro(e, soloN) {
    const L = e.cerca, y = e.y + 0.3, h = max(0.5, e.h - 0.5), a = K.muroCerca;
    for (let i = 0; i < L.length; i++) {
      const b = L[i];
      if (!b[6] || !b[6].muro || b[4] < e.y + 1.2) continue;
      for (let k = 0; k < 4; k++) {
        const ex = k < 2, s = k % 2 ? 1 : -1;  // lado del jugador donde está el muro
        const nx = ex ? -s : 0, nz = ex ? 0 : -s;
        if (soloN) { if (nx !== e.nx || nz !== e.nz) continue; }
        else if ((ex ? b[5] - b[2] : b[3] - b[0]) < 4) continue;   // los cantos no cuentan
        if (!toca(b, ex ? e.x + s * a : e.x, y, ex ? e.z : e.z + s * a, h)) continue;
        if (toca(b, e.x, y, e.z, h)) continue;
        // debe estar de costado, no por la esquina
        if (ex ? (e.z < b[2] - 0.1 || e.z > b[5] + 0.1) : (e.x < b[0] - 0.1 || e.x > b[3] + 0.1)) continue;
        return { nx, nz, pos: ex ? (s > 0 ? b[0] : b[3]) : (s > 0 ? b[2] : b[5]) };
      }
    }
    return null;
  }
  function sueltaMuro(e, salto) {
    e.ultEje = e.nx ? 1 : 2; e.ultY = e.y; e.ultSalto = salto; e.muro = 0;
  }
  function pegaMuro(e, en, wx, wz) {
    const m = buscaMuro(e, false); if (!m) return;
    const tx = m.nx ? 0 : 1, tz = m.nx ? 1 : 0;           // dirección del muro
    const va = e.vx * tx + e.vz * tz, vn = e.vx * m.nx + e.vz * m.nz;
    if (abs(va) < K.muroMin || vn > 1.5) return;
    if (wx * m.nx + wz * m.nz > 0.75) return;             // se está alejando a propósito
    if ((wx * tx + wz * tz) * va < -0.2) return;          // quiere volver atrás
    // El mismo muro dos veces solo si se saltó de él y ya se perdió altura:
    // si no, se podría trepar un edificio saltando contra su propia pared.
    const eje = m.nx ? 1 : 2, mismo = e.ultEje === eje && abs(e.ultPos - m.pos) < 0.05;
    if (mismo && !(e.ultSalto && e.y <= e.ultY)) return;
    e.nx = m.nx; e.nz = m.nz; e.ultPos = m.pos;
    e.muroD = va > 0 ? 1 : -1;
    e.muroV = min(K.muroMax, max(abs(va), largo(e.vx, e.vz)));
    e.muroT = K.muroT; e.desl = false; e.dashAire = true; e.dashC = 0;
    e.vy = mismo ? min(e.vy * 0.35, 0) : min(3.2, max(e.vy * 0.35, K.muroSube));
    // −1: muro a la izquierda de la mirada; 1: a la derecha
    const s = seno(e.giro), c = coseno(e.giro);
    e.muro = (m.nx * c - m.nz * s) > 0 ? -1 : 1;
    e.ev.push(['muro', e.muro]);
  }

  // La mano que ayuda a quien cayó dos veces: en el aire lleva de costado hacia
  // el muro para correr más cercano que se tenga al lado o justo delante.
  function atrae(e, dt) {
    const L = e.cajas, ex = abs(e.vz) >= abs(e.vx), v = ex ? e.vz : e.vx; if (abs(v) < 6) return;
    let mejor = K.atraeLado, va = 0;
    for (let i = 0; i < L.length; i++) {
      const b = L[i]; if (!b[6] || !b[6].muro || b[4] < e.y + 1.2 || b[1] > e.y + 1) continue;
      const o = ex ? 0 : 2, f = ex ? 2 : 0;                 // eje del costado y del avance
      if (b[f + 3] - b[f] < 4) continue;
      const y = ex ? e.z : e.x, x = ex ? e.x : e.z, falta = v < 0 ? y - b[f + 3] : b[f] - y;
      if (falta > K.atraeFrente || (v < 0 ? y < b[f] + 3 : y > b[f + 3] - 3)) continue;
      const izq = b[o] - x, der = x - b[o + 3], d = max(izq, der); if (d < 0 || d >= mejor) continue;
      if (e.ultEje === (ex ? 1 : 2) && abs(e.ultPos - (izq > der ? b[o] : b[o + 3])) < 0.05) continue;
      mejor = d; va = izq > der ? 1 : -1;
    }
    if (!va) return;
    const q = ex ? e.vx : e.vz, n = q + tope1(va * K.atraeVel - q, K.atraeAcel * dt);
    if (ex) e.vx = n; else e.vz = n;
  }
  const tope1 = (v, a) => max(-a, min(a, v));

  // ---- desplazamiento con choques
  function trepaA(e, b, vx, vz, wx, wz, ex, s) {
    const sube = b[4] - e.y;
    if (sube > K.trepa || e.trepa > 0 || esFuera(b[6])) return;
    const v = largo(vx, vz) || 1, contra = (ex ? vx : vz) * s / v;
    if (contra < 0.5 || (ex ? wx : wz) * s < 0.2) return;
    if (!libre(e, e.x + (ex ? s * 0.5 : 0), b[4] + 0.02, e.z + (ex ? 0 : s * 0.5), K.bajo)) return;
    if (!libre(e, e.x, b[4] + 0.02, e.z, K.bajo)) return;
    const q = max(v, 6) / v;
    e.trepa = 0.4; e.trepY = b[4]; e.vx = e.tvx = vx * q; e.vz = e.tvz = vz * q; e.dash = 0;
    e.ev.push(['trepa', sube]);
  }
  function eje(e, ex, d, wx, wz) {
    // un empujón en x (ex) o en z; devuelve false si chocó
    if (!d) return true;
    const L = e.cerca, s = d > 0 ? 1 : -1; let bien = true;
    if (ex) e.x += d; else e.z += d;
    for (let i = 0; i < L.length; i++) {
      const b = L[i]; if (!toca(b, e.x, e.y, e.z, e.h)) continue;
      const sube = b[4] - e.y;
      if (sube <= K.escalon && libre(e, e.x, b[4] + EPS, e.z, e.h)) { e.y = b[4] + EPS; if (e.vy < 0) e.vy = 0; continue; }
      // roce de esquina: si apenas toca, se corre a un lado en vez de frenar
      const lat = ex ? e.z : e.x, lo = ex ? b[2] : b[0], hi = ex ? b[5] : b[3];
      const a = lat + K.r - lo, c = hi - (lat - K.r);
      if (min(a, c) < K.roza && abs(ex ? e.vx : e.vz) > abs(ex ? e.vz : e.vx)) {
        const q = a < c ? lo - K.r - EPS : hi + K.r + EPS;
        if (libre(e, ex ? e.x : q, e.y, ex ? q : e.z, e.h)) { if (ex) e.z = q; else e.x = q; continue; }
      }
      // canto de un muro para correr: en el aire te corre al costado y sigues
      // con tu velocidad, así chocar de frente con él termina en engancharse
      if (b[6] && (b[6].muro || b[6].canto) && !e.suelo && min(a, c) < K.muroCanto + 2 * K.r && abs(ex ? e.vx : e.vz) > abs(ex ? e.vz : e.vx)) {
        const q = min(min(a, c) + EPS, K.muroRoza * e.dtp) * (a < c ? -1 : 1), x0 = e.x, z0 = e.z;
        if (ex) { e.x = s > 0 ? b[0] - K.r - EPS : b[3] + K.r + EPS; e.z += q; }
        else { e.z = s > 0 ? b[2] - K.r - EPS : b[5] + K.r + EPS; e.x += q; }
        if (libre(e, e.x, e.y, e.z, e.h)) { bien = false; continue; }
        e.x = x0; e.z = z0;
      }
      const vx = e.vx, vz = e.vz;
      if (ex) { e.x = s > 0 ? b[0] - K.r - EPS : b[3] + K.r + EPS; e.vx = 0; }
      else { e.z = s > 0 ? b[2] - K.r - EPS : b[5] + K.r + EPS; e.vz = 0; }
      if (!e.muro) trepaA(e, b, vx, vz, wx, wz, ex, s);
      bien = false;
    }
    return bien;
  }
  function desplaza(e, dt, wx, wz) {
    let dx = e.vx * dt, dy = e.vy * dt, dz = e.vz * dt, suelo = false;
    const m = max(abs(dx), abs(dy), abs(dz)), n = max(1, Math.ceil(m / 0.2)), L = e.cerca;
    dx /= n; dy /= n; dz /= n; e.piso = null; e.dtp = dt / n;
    for (let i = 0; i < n; i++) {
      if (!eje(e, true, dx, wx, wz)) dx = 0;
      if (!eje(e, false, dz, wx, wz)) dz = 0;
      e.y += dy; const baja = dy <= 0;          // con dos techos a la vez, el segundo no puede subirte encima
      for (let j = 0; j < L.length; j++) {
        const b = L[j]; if (!toca(b, e.x, e.y, e.z, e.h)) continue;
        if (baja) { e.y = b[4] + EPS; suelo = true; e.piso = b[6] || null; } else e.y = b[1] - e.h - EPS;
        dy = 0; e.choqueV = e.vy; e.vy = 0;
      }
    }
    if (!suelo && e.vy <= 0) {
      // bajar un escalón corriendo no cuenta como caída
      const hasta = e.suelo && !e.muro && e.dash <= 0 ? K.escalon : 0.03;
      let alto = -1e9, piso = null;
      for (let j = 0; j < L.length; j++) {
        const b = L[j];
        if (b[4] <= e.y + EPS && b[4] > e.y - hasta && b[4] > alto && toca(b, e.x, b[4] - 0.01, e.z, 0.02)) { alto = b[4]; piso = b[6] || null; }
      }
      if (piso !== null || alto > -1e8) { e.y = alto + EPS; suelo = true; e.piso = piso; }
    }
    return suelo;
  }

  // ---- un paso
  function mueve(e, en, dt) {
    e.giro = en.giro & (VUELTA - 1); e.alza = en.alza | 0;
    junta(e);
    const s = seno(e.giro), c = coseno(e.giro), ev = e.ev;
    const ax = max(-1, min(1, +en.ax || 0)), az = max(-1, min(1, +en.az || 0));
    let wx = c * ax + s * az, wz = -s * ax + c * az;
    const w = largo(wx, wz); if (w > 1) { wx /= w; wz /= w; }
    const perdon = tranquilo(e) ? 2 : 1;

    if (e.punto !== e.caeP) { e.caidas = 0; e.caeP = e.punto; }
    if (e.dash <= 0) e.dashV = 0;
    e.dashC -= dt; e.buf -= dt; e.coy -= dt; e.sepa -= dt; e.deslC -= dt;
    const salta = !!en.salta; if (salta && !e.antSalta) e.buf = K.bufer * perdon; e.antSalta = salta;
    // Agacharse suelta el muro, pero llegar a él ya agachada no impide pegarse.
    const agacha = !!en.desliza && !e.antDesliza; e.antDesliza = !!en.desliza;

    // --- velocidad
    if (e.trepa > 0) {
      e.trepa -= dt; e.vx = e.tvx; e.vz = e.tvz; e.vy = K.trepaV;
      if (e.y >= e.trepY) { e.trepa = 0; e.vy = 0.4; }
      else if (e.trepa <= 0) e.vy = 0;
    } else if (e.dash > 0) {
      // dashV: otra velocidad para este tirón (la Estocada del combate)
      const rap = e.dashV || K.dash;
      e.dash -= dt; e.vx = e.dx * rap; e.vy = e.dy * rap; e.vz = e.dz * rap;
      if (e.dash <= 0) {
        // Sale con velocidad pareja aunque la mirada vaya inclinada.
        const q = largo(e.dx, e.dz), v = q > 0.2 ? K.dashSale / q * max(q, 0.8) : K.dashSale;
        e.vx = e.dx * v; e.vz = e.dz * v; e.vy = e.dy * 8;
      }
    } else if (e.muro) {
      e.muroT -= dt;
      const m = buscaMuro(e, true), tx = e.nx ? 0 : 1, tz = e.nx ? 1 : 0;
      const quiere = largo(ax, az) > 0.1 && (wx * tx + wz * tz) * e.muroD > -0.5 && !agacha;
      if (!m || e.muroT <= 0 || !quiere) {
        sueltaMuro(e, false); e.coy = K.muroCoyote * perdon; e.coyMuro = true;
        if (agacha) { e.vy = min(e.vy, -1); e.sepa = K.muroSepa; }
      } else {
        e.muroV += e.muroV < K.muroVel ? min(K.muroAcel * dt, K.muroVel - e.muroV) : -min(4 * dt, e.muroV - K.muroVel);
        e.vx = tx * e.muroD * e.muroV - e.nx * 1.5; e.vz = tz * e.muroD * e.muroV - e.nz * 1.5;
        e.vy = max(-3, e.vy - K.muroG * dt);
      }
    } else if (e.suelo) {
      const v = largo(e.vx, e.vz);
      if (en.desliza && !e.desl && v > K.deslizMin + 0.5) {
        // El empujón no se repite apretando mil veces, y volver a deslizarse sin
        // él roza: si no, C y salto seguidos ganaban a correr por los muros.
        const q = (e.deslC <= 0 ? max(K.desliz, v) : max(min(v, K.corre), v - K.deslizRoza)) / v;
        e.vx *= q; e.vz *= q; e.desl = true; ev.push(['desliza']);
      }
      if (e.desl) {
        const cabe = libre(e, e.x, e.y + 0.01, e.z, K.alto);
        if (v < K.deslizMin && !cabe) {        // bajo un ducto y sin vuelo: gatea, no se queda pegado
          acerca(e, wx * K.gatea, wz * K.gatea, K.acel * dt);
        } else {
          // Las teclas doblan pero no empujan: el vuelo siempre se gasta.
          const v1 = largo(e.vx, e.vz) || 1, v2 = max(0, v1 - K.roce * dt);
          const ux = e.vx / v1, uz = e.vz / v1, d = min(0, wx * ux + wz * uz), k = K.deslizDobla * dt;
          const lx = wx - (wx * ux + wz * uz) * ux, lz = wz - (wx * ux + wz * uz) * uz;
          e.vx += (lx + d * ux) * k; e.vz += (lz + d * uz) * k;
          const v3 = largo(e.vx, e.vz) || 1, q = min(v2, v3) / v3; e.vx *= q; e.vz *= q;
          if ((!en.desliza || v2 < K.deslizMin) && cabe) { e.desl = false; e.deslC = K.deslizEspera; }
        }
      } else {
        // La velocidad ganada con un impulso, un muro o al deslizarse se gasta
        // de a poco mientras se siga corriendo hacia adelante.
        const va = v > 0 ? (e.vx * wx + e.vz * wz) / v : 0;
        const topeV = v > K.corre && va > 0.4 ? max(K.corre, v - K.exceso * dt) : K.corre;
        const agachada = e.h < K.alto - 0.1 ? K.gatea : topeV;
        acerca(e, wx * agachada, wz * agachada, K.acel * dt);
      }
    } else {
      const v0 = max(K.aire, largo(e.vx, e.vz)), a = K.acelAire * (e.lento ? K.lentoAcel : 1) * dt;
      e.vx += wx * a; e.vz += wz * a;
      const v = largo(e.vx, e.vz); if (v > v0) { e.vx *= v0 / v; e.vz *= v0 / v; }
      e.vy = max(-K.caidaMax, e.vy - K.g * dt);
      if (e.caidas > 1 && e.sepa <= 0) atrae(e, dt);
    }

    // --- salto
    if (e.buf > 0 && e.trepa <= 0) {
      if (e.muro || (e.coy > 0 && e.coyMuro)) {
        // Se sale más fuerte hacia donde se mira: así se elige la próxima pared.
        const mira = max(0, -s * e.nx - c * e.nz), lado = K.muroLado + K.muroMira * mira;
        const vn = e.vx * e.nx + e.vz * e.nz;
        e.vx += e.nx * (lado - vn); e.vz += e.nz * (lado - vn); e.vy = K.muroSalto;
        if (e.muro) sueltaMuro(e, true); else e.ultSalto = true;
        e.buf = e.coy = 0; e.coyMuro = false; e.sepa = K.muroSepa; e.dash = 0;
        ev.push(['saltoMuro']);
      } else if (e.suelo || (e.coy > 0 && e.dash <= 0)) {
        if (e.dash > 0) { e.vx = e.dx * K.dashSalto; e.vz = e.dz * K.dashSalto; e.dash = 0; }
        e.vy = K.salto; e.suelo = false; e.buf = e.coy = 0; if (e.desl) { e.desl = false; e.deslC = K.deslizEspera; }
        ev.push(['salto']);
      }
    }

    // --- alto del cuerpo
    const quiereBajo = e.desl || (e.suelo && en.desliza);
    e.h = quiereBajo ? K.bajo : (e.h < K.alto && !libre(e, e.x, e.y + 0.01, e.z, K.alto) ? K.bajo : K.alto);

    // --- desplazamiento y contacto
    const antes = e.suelo, vy0 = e.vy;
    e.suelo = desplaza(e, dt, wx, wz);
    if (e.suelo && esFuera(e.piso)) e.fuera = true;
    if (e.suelo && e.trepa > 0 && e.y < e.trepY) e.suelo = false;
    if (e.trepa > 0) { e.vx = e.tvx; e.vz = e.tvz; }     // trepar no corta la carrera
    if (e.suelo) {
      if (!antes) ev.push(['cae', max(0, -vy0)]);
      if (e.vy < 0) e.vy = 0;
      e.muro = 0; e.ultEje = 0; e.coyMuro = false; e.dashAire = true;
      if (e.piso && e.piso.sube) {             // ventilador: chorro de aire que lanza hacia arriba
        e.vy = e.piso.sube; e.suelo = false; e.desl = false; e.coy = 0; ev.push(['ventila']);
      }
    } else {
      if (antes && e.vy <= 0 && e.dash <= 0) { e.coy = K.coyote * perdon; e.coyMuro = false; }
      if (e.desl && !antes) { e.desl = false; e.deslC = K.deslizEspera; }
      if (!e.muro && e.dash <= 0 && e.sepa <= 0 && e.trepa <= 0 && largo(ax, az) > 0.1) pegaMuro(e, en, wx, wz);
    }
    pisa(e, dt); pasaMoviles(e, dt);
  }
  // Pisadas: mandan el sonido y el balanceo de la cámara, siempre a la par.
  function pisa(e, dt) {
    if (!(e.muro || (e.suelo && !e.desl))) { e.zanc = 0.5; return; }
    const v = largo(e.vx, e.vz); if (v < 1) return;
    e.zanc += v * dt / K.zancada;
    if (e.zanc >= 1) { e.zanc -= 1; e.pie = -e.pie; e.ev.push(['pie', e.pie]); }
  }
  function acerca(e, tx, tz, a) {
    const dx = tx - e.vx, dz = tz - e.vz, m = largo(dx, dz);
    if (m <= a) { e.vx = tx; e.vz = tz; } else { e.vx += dx / m * a; e.vz += dz / m * a; }
  }

  // `util`: piezas del movimiento para las reglas de cada zona (zonas/*.motor.js).
  return { K, DT, VUELTA, seno, coseno, inicia, pasa, escala, mueve, recarga, pared, util: { junta, desplaza, libre, toca, pisa, sueltaMuro, largo } };
});
