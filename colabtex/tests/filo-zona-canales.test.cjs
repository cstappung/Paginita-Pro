'use strict';
/* FILO, zona 5.000–10.000 m «Los Canales»: el gancho, las barcas, el buzo, la
   libélula y la raya (juegos/club/filo/CANALES.md). */
const { test } = require('node:test'), assert = require('node:assert/strict'), path = require('node:path');
const J = path.join(__dirname, '../../juegos/club/filo');
const M = require(path.join(J, 'motor.js')), R = require(path.join(J, 'robot.js')), SF = require(path.join(J, 'niveles/sinfin.trazado.js')), Z = require(path.join(J, 'zonas/canales.zona.js')), { G, AGUA } = Z.reglas;
const ARMAS = ['katana', 'martillo', 'pistola'];
const con = (mas = {}, reglas = {}) => ({ ...SF, zonas: [SF.zonas[0], { ...Z, desde: 2500, ...mas, reglas: { ...Z.reglas, ...reglas } }] });
const nueva = (T, o) => M.crea(T, { semilla: 7, desde: 2500, arma: 'katana', ...o });
const corre = (e, seg, para, lee) => { const r = R.crea(e.trazado), ev = []; for (let i = 0; i < seg * 120 && !e.fin && !(para && para(e, ev)); i++) { M.paso(e, lee ? lee(e, i, r) : r.lee(e)); for (const q of e.ev) ev.push(q.slice()); if (e.ev.some(q => ['tramo', 'revive', 'zona'].includes(q[0]))) r.ubica(e); } return ev; };
const hay = (ev, k) => ev.filter(q => q[0] === k), sola = { quiere: () => 0 };

test('los diez tramos se cruzan con las tres armas sin caer ni una vez', () => {
  Z.tramos.forEach((t, k) => { const T = con({ entrada: k, tramos: Z.tramos.map((q, i) => i === k ? { ...q, desde: 0 } : q) }, sola);
    for (const arma of ARMAS) { const e = nueva(T, { arma }), n = e.inf.n, ev = corre(e, 26, q => q.inf.n > n); assert.ok(e.inf.n > n, `${t.id} con ${arma}: no se llega (z ${e.z.toFixed(1)})`); assert.equal(e.muertes, 0, `${t.id} con ${arma}: ${JSON.stringify(hay(ev, 'muere'))}`); } });
});
test('sin gancho no se cruza: cada vacío grande pide la argolla o las barcas', () => {
  Z.tramos.forEach((t, k) => { if (!t.datos.argolla || k === Z.entrada) return; const T = con({ entrada: k }, { ...sola, robot: null }), e = nueva(T), n = e.inf.n; corre(e, 14, q => q.inf.n > n || q.muertes); assert.ok(e.muertes && e.inf.n === n, t.id + ' se pasó sin enganchar'); });
});
test('en el embarcadero fallar no mata: hay un pontón y se vuelve a subir', () => {
  const T = con({}, { ...sola, robot: null }), e = nueva(T); let bajo = 0; const ev = corre(e, 20, q => { bajo = Math.min(bajo, q.y); return q.inf.n > e.inf.n; }, (q, i, r) => { const en = r.lee(q); if (q.z < -27 && q.z > -42) { en.ax = 0; en.az = -1; en.giro = 0; } return en; });
  assert.ok(bajo < -2 && bajo > AGUA, 'cayó al pontón: ' + bajo); assert.equal(e.muertes, 0); assert.equal(hay(ev, 'engancha').length, 0); assert.ok(e.z < -45);
});
test('el gancho solo agarra lo que se mira y te suelta volando hacia arriba', () => {
  const T = con({}, { ...sola, robot: null }), salta = giro => { const e = nueva(T); let v = null; const ev = corre(e, 5, q => hay(q.ev, 'suelta').length && (v = [q.vx, q.vy, q.vz]) || q.suelo && q.z < -27, (q, i) => ({ az: -1, giro: q.suelo && q.z > -25 ? 0 : giro, salta: q.z < -24.8 && q.suelo || !q.suelo && q.vy < 3 && !q.antSalta })); return [ev, v]; };
  const [a, v] = salta(0); assert.equal(hay(a, 'engancha').length, 1); assert.ok(v && v[1] >= G.saleY && Math.hypot(v[0], v[2]) >= G.saleV - .1, JSON.stringify(v)); assert.equal(hay(salta(2048)[0], 'engancha').length, 0, 'dando la espalda no');
});
test('nadie queda colgando: aunque se enganche quieto o yendo hacia atrás, sale hacia donde mira', () => {
  for (const vz of [0, 9]) { const T = con({ entrada: Z.tramos.findIndex(t => t.id === 'cables') }, { ...sola, robot: null }), e = nueva(T); corre(e, .1, null, () => ({ desliza: true })); const a = e.can.argollas[2]; e.x = a.x; e.y = a.y - 4; e.z = a.z + 3; e.vx = e.vy = 0; e.vz = vz; e.suelo = false;
    let v = null; const ev = corre(e, 4, q => hay(q.ev, 'suelta').length && (v = -q.vz), (q, i) => ({ az: -1, salta: i % 6 < 3 && !q.can.en })); assert.ok(hay(ev, 'engancha').length, 'se engancha'); assert.ok(v >= G.saleV - .5, `sale hacia adelante (${v})`); }
});
test('cada muerte propia tiene su texto y su consejo, y los sonidos que pide la pantalla existen', () => {
  const b = { salta: 'Espacio', corta: 'clic' }; for (const k of ['agua', 'arpon', 'rayo', 'onda', 'apagon']) { assert.equal(typeof Z.causas[k], 'string'); const c = Z.consejos[k], x = typeof c === 'function' ? c(b) : c; assert.ok(x && !/undefined|</.test(x), k + ': ' + x); }
  const src = require('node:fs').readFileSync(path.join(__dirname, '../src/filo/zonas/canales.js'), 'utf8'), T = Z.audio.efectos; for (const [, n] of src.matchAll(/(?:suena|S\.lazo)\('(\w+)'/g)) assert.ok(T[n] || T[n + 1], 'falta el sonido ' + n);
});
test('una barca aguanta medio segundo, se hunde con quien se queda y vuelve a flotar', () => {
  const T = con({ entrada: 1 }, { ...sola, robot: null }), e = nueva(T), b = e.can.barcas[0]; e.x = b.x; e.z = b.z; e.y = .01; const ev = corre(e, 6, q => q.muertes, (q, i) => ({ desliza: i < 2 })); assert.ok(hay(ev, 'barca').length === 1 && hay(ev, 'muere')[0][1] === 'agua'); corre(e, .5, null, () => ({})); assert.equal(b.y, 0);
});

/* Un rival solo, puesto a mano. */
const rival = (tipo, k, z, o = {}, r = {}) => { const e = nueva(con({ entrada: k }, { ...sola, robot: null, ...r }), o), i = e.malos.findIndex(m => m.tipo === tipo), m = e.malos[i], s = Z.tramos[k].sitios.find(q => q.t.includes({ buzo: 'b', libelula: 'l', raya: 'y' }[tipo])), p = e.inf.puestos[0];
  m.x0 = p.x + s.x; m.y0 = p.y + s.y; m.z0 = p.z + s.z; m.g0 = 2048; m.sitio = s; m.sellado = false; m.alcance = 38; m.calma = 1; Z.reglas.rivales[tipo].nace(m, i); m.vivo = true; m.x = m.x0; if (tipo !== 'buzo') m.y = m.y0; m.z = m.z0; m.fx = 0; m.fz = 1; e.x = p.x; e.y = .01; e.z = p.z + z; return [e, m, i]; };
const quieto = (q, i) => ({ desliza: i < 1 });
test('el buzo: quien no hace nada se va al agua, y un golpe con cualquier arma lo saca volando', () => {
  { const [e] = rival('buzo', 0, -50), ev = corre(e, 8, q => q.muertes, quieto); assert.ok(hay(ev, 'arpon').length, 'el arpón llega'); assert.ok(['arpon', 'agua'].includes(hay(ev, 'muere')[0]?.[1])); }
  for (const arma of ARMAS) { const [e, m, i] = rival('buzo', 0, -50, { arma }), ev = corre(e, 7, q => m.estado === 'vendido', (q, k) => ({ desliza: k < 1, tajo: !!q.can.tira && q.can.tira.t > .3 && k % 20 < 4 })); assert.ok(hay(ev, 'arranca').length && m.estado === 'vendido' && m.y === 0, arma + ': queda vendido en la cubierta'); assert.equal(e.muertes, 0);
    const X = m.x - e.x, Zz = m.z - e.z, giro = Math.round(Math.atan2(-X, -Zz) * 4096 / 2 / Math.PI) & 4095; corre(e, 2, () => !m.vivo, (q, k) => ({ giro, az: Math.hypot(m.x - q.x, m.z - q.z) > 2 ? -1 : 0, tajo: k % 40 > 20, alza: -40 })); assert.ok(!m.vivo, arma + ': se remata'); }
});
test('el buzo en el agua no se toca con la espada, pero la pistola le da cuando asoma', () => {
  const [e, m] = rival('buzo', 0, -52, { arma: 'pistola' }), ev = corre(e, 4, () => !m.vivo, (q, k) => { const X = m.x - q.x, Y = m.y + 1.1 - q.y - 1.62, W = m.z - q.z; return { desliza: k < 1, giro: Math.round(Math.atan2(-X, -W) * 4096 / 2 / Math.PI) & 4095, alza: Math.round(Math.atan2(Y, Math.hypot(X, W)) * 4096 / 2 / Math.PI), tajo: m.estado === 'apunta' && k % 30 < 4 }; }); assert.ok(!m.vivo, JSON.stringify(ev.slice(-4)));
});
test('la libélula: el rayo cae donde estabas, y engancharla la bota y te lanza hacia arriba', () => {
  { const [e] = rival('libelula', 0, -58), ev = corre(e, 5, q => q.muertes, quieto); assert.equal(hay(ev, 'muere')[0]?.[1], 'rayo'); }
  { const [e] = rival('libelula', 0, -58), ev = corre(e, 4, q => hay(q.ev, 'rayo').length, (q, i) => ({ desliza: i < 1, ax: q.can.rayos.some(r => r.fijo) ? 1 : 0 })); assert.ok(hay(ev, 'rayo').length && !e.muertes, 'al correrse no toca'); }
  for (const arma of ARMAS) { const [e, m] = rival('libelula', 0, -60, { arma }); let sube = 0; const ev = corre(e, 3, q => { if (!m.vivo) sube = Math.max(sube, q.vy); return !m.vivo && q.suelo; }, (q, i) => ({ az: -1, salta: i > 1 && q.suelo && i < 20 || !q.suelo && q.vy < 4 && !q.antSalta })); assert.ok(!m.vivo && sube > 6, arma); assert.equal(hay(ev, 'engancha')[0][4], 'libelula'); }
});
test('la raya: su onda mata en el piso y no en el aire; después queda volcada', () => {
  { const [e] = rival('raya', 0, -62), ev = corre(e, 6, q => q.muertes, quieto); assert.equal(hay(ev, 'muere')[0]?.[1], 'onda'); }
  { const [e, m] = rival('raya', 0, -62), ev = corre(e, 5, q => q.can.ondas.length === 0 && hay(q.ev, 'nada').length || m.abierto > 0 && q.can.ondas[0]?.r > 9.8, (q, i) => ({ desliza: i < 1, salta: q.can.ondas.some(o => { const d = Math.hypot(q.x - o.x, q.z - o.z) - o.r; return d > .3 && d < 2.6; }) })); assert.ok(hay(ev, 'onda').length && !e.muertes && m.abierto > 0); }
  { const [e, m] = rival('raya', 0, -62), ev = corre(e, 1, null, (q, i) => ({ az: -1, tajo: i % 40 > 30 })); assert.ok(hay(ev, 'tapa').length && m.vivo, 'de frente y a pie el lomo aguanta'); }
  { const [e, m] = rival('raya', 0, -62); e.y = 2.4; e.z = m.z + 2; corre(e, 1, () => !m.vivo, (q, i) => ({ desliza: i < 1, tajo: q.y < 1.4 })); assert.ok(!m.vivo, 'desde arriba cae'); }
  { const [e, m] = rival('raya', 0, -66, { arma: 'martillo' }), ev = corre(e, 3, () => !m.vivo, (q, i) => ({ az: q.z - m.z > 2.6 ? -1 : 0, tajo: i % 60 > 40 })); assert.ok(hay(ev, 'descoloca').length && !m.vivo, 'el mazo la vuelca y el segundo golpe la saca'); }
});
test('la misma semilla da la misma carrera, y el robot sobrevive un buen rato', () => {
  const T = con(), a = nueva(T, { arma: undefined }), b = nueva(T, { arma: undefined }); corre(a, 25); corre(b, 25); assert.equal(a.x, b.x); assert.equal(a.inf.metros, b.inf.metros);
  let m = 0; for (const s of [1, 2, 3]) { const e = nueva(T, { semilla: s, arma: undefined }); corre(e, 40); m += e.inf.metros - 2500; } assert.ok(m > 700, 'metros: ' + m);
});
