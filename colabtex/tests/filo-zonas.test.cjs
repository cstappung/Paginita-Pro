'use strict';
/* FILO, «Sin fin»: el cambio de zona cada 2.500 m, la dureza hasta los 15.000 y
   la partida de prueba (contrato: juegos/club/filo/ZONAS.md). Usa una zona de
   mentira; la de cada una va en filo-zona-<id>.test.cjs. */
const { test } = require('node:test'), assert = require('node:assert/strict'), fs = require('node:fs'), path = require('node:path');
const J = path.join(__dirname, '../../juegos/club/filo');
const M = require(path.join(J, 'motor.js')), R = require(path.join(J, 'robot.js')), REP = require(path.join(J, 'repeticion.js')), SF = require(path.join(J, 'niveles/sinfin.trazado.js')), ZONAS = require(path.join(J, 'zonas/indice.js'));
const { I } = M.infinito;
const llano = () => { const E = require(path.join(J, 'zonas/escribe.js'))(); for (let i = 0; i < 7; i++) E.tramo('llano' + i, 'Llano ' + i, 60 + i * 6, [0, 0], 0, p => { p.techo(-6, 0, 6, -(60 + i * 6), 0); p.sitio(0, 0, -30, 'vz'); p.sitio(2, 0, -45, 'z', { solo: true }); p.dato('cosa', { x: 1, y: 2, z: -9 }); p.va(0, 0, -3); p.va(0, 0, -20); p.va(0, 0, -48); p.va(0, 0, -(56 + i * 6)); }); return E; };
const falsa = (mas = {}) => { const pasos = [], reglas = { inicia: () => pasos.push('inicia'), sale: () => pasos.push('sale'), pone: (e, p, t) => { assert.ok(t.datos.cosa.length); pasos.push('pone'); }, quita: () => pasos.push('quita'), entra: () => pasos.push('entra'), antes: () => { reglas.n++; }, n: 0, rivales: { zancudo: { cuerpo: [1.8, .5], hace(e, m, i, dt) { m.visto = (m.visto || 0) + 1; }, tapa: (e, m, i, como) => como === 'tajo' } } };
  const E = llano(); return { pasos, reglas, z: { ...E.zona({ id: 'falsa', nombre: 'Falsa', cuerpos: [['zancudo', 4]], letras: { z: 'zancudo' }, salen: { z: 0 }, reglas, ...mas }), desde: 5000 } }; };
const con = (...z) => ({ ...SF, zonas: [SF.zonas[0], ...z] });
const corre = (e, seg, para) => { const r = R.crea(e.trazado), ev = []; for (let i = 0; i < seg * 120 && !e.fin && !(para && para(e)); i++) { M.paso(e, r.lee(e)); for (const q of e.ev) ev.push(q.slice()); if (e.ev.some(q => ['tramo', 'revive', 'zona'].includes(q[0]))) r.ubica(e); } return ev; };

test('las zonas publicadas están bien escritas y en su lugar', () => {
  assert.equal(ZONAS.length, 5); assert.equal(ZONAS[0].id, 'sinfin');
  ZONAS.forEach((z, i) => { if (!z) return; assert.equal(z.desde, i * 2500); assert.ok(z.tramos.length >= 7 && z.nombre, z.id);
    for (const t of z.tramos) for (const s of t.sitios) for (const c of s.t) { const tipo = { v: 'vigia', e: 'escudo', m: 'mastin', r: 'ronin', ...z.letras }[c]; assert.ok(tipo, `${z.id}/${t.id}: letra ${c}`); }
    if (i) for (const [tipo] of z.cuerpos || []) assert.ok(z.reglas.rivales[tipo]?.hace, `${z.id}: ${tipo} no sabe qué hacer`); });
  for (const f of fs.readdirSync(path.join(J, 'zonas'))) if (/\.motor\.js$/.test(f)) assert.doesNotMatch(fs.readFileSync(path.join(J, 'zonas', f), 'utf8').replace(/\/\*[\s\S]*?\*\/|\/\/.*/g, ''), /Math\.(?!min|max|floor|ceil|abs|sqrt|round|sign|trunc)\w+|Date\b|performance\b|\*\*/, f + ': cuentas que no dan lo mismo en todos los equipos');
});
test('al llegar a 5.000 m se cruza la compuerta: zona nueva desde cero, una vida y el poder listo', () => {
  const F = falsa(), e = M.crea(con(F.z), { semilla: 3, inmune: true, desde: 4600 }); assert.equal(e.inf.zona, 0); assert.equal(e.inf.metros, 4600);
  let antes = 0; const ev = corre(e, 200, q => { if (q.inf.zona) return true; antes = q.inf.metros; assert.ok(q.inf.puestos.filter(p => p.ultimo).length < 2); return false; });
  assert.equal(e.inf.zona, 1); assert.ok(antes > 4997 && antes < 5080, 'la compuerta queda apenas pasados los 5.000: ' + antes); assert.ok(e.inf.metros >= antes && e.inf.metros < antes + .3, 'los metros no saltan');
  assert.ok(e.z > -3 && e.z <= 0 && e.poder === 1); assert.equal(e.inf.vidas, 4); assert.ok(ev.some(q => q[0] === 'zona' && q[2] === 'falsa'));
  assert.ok(e.trazado.tramos === F.z.tramos && F.pasos.includes('inicia') && F.pasos.includes('entra') && F.pasos.filter(q => q === 'pone').length >= 3);
  corre(e, 25); assert.ok(e.inf.metros > 5100 && F.reglas.n > 1000 && F.pasos.includes('quita')); assert.ok(e.malos.some(m => m.tipo === 'zancudo' && m.visto));
});
test('un rival de zona puede parar un golpe y sale a su manera', () => {
  const F = falsa(), e = M.crea(con(F.z), { semilla: 3, inmune: true, desde: 5000, arma: 'katana' }), i = e.malos.findIndex(m => m.tipo === 'zancudo' && m.vivo), m = e.malos[i]; assert.ok(i >= 0);
  e.x = m.x; e.y = m.y; e.z = m.z + 1.8; e.giro = 0; const ev = []; for (let k = 0; k < 40; k++) { M.paso(e, { tajo: k === 2, desliza: k < 2, giro: 0 }); ev.push(...e.ev.map(q => q.slice())); }
  assert.ok(ev.some(q => q[0] === 'tapa' && q[1] === i && q[2] === 'tajo')); assert.ok(m.vivo);
});
test('las cuatro zonas de verdad se cruzan una tras otra, y la prueba de la carrera da lo mismo', async () => {
  for (let i = 1; i < ZONAS.length; i++) {      // al juntarlas, salir de una zona botaba el juego: `sale` borraba lo que `quita` todavía usa
    const o = { semilla: 21, inmune: true, desde: i * 2500 - 200 }, e = M.crea(SF, o), r = R.crea(e.trazado), g = REP.graba(REP.MAX_SINFIN);
    for (let k = 0; k < 120 * 200 && e.inf.metros < i * 2500 + 200; k++) { M.paso(e, g.paso(r.lee(e))); if (e.ev.some(q => ['tramo', 'revive', 'zona'].includes(q[0]))) r.ubica(e); }
    assert.equal(e.inf.zona, i, ZONAS[i].id); assert.ok(e.inf.metros >= i * 2500 + 200, `${ZONAS[i].id}: ${e.inf.metros}`);
    const f = await REP.rehaceSuave(M, SF, o, g.texto(), g.n); assert.ok(!f.error); assert.equal(f.est.inf.metros, e.inf.metros); assert.equal(f.est.x, e.x);
  }
});
test('una zona que falta no corta la carrera, y la última no termina', () => {
  const e = M.crea(con(falsa().z), { semilla: 5, inmune: true, desde: 9900 }); assert.equal(e.inf.zona, 1); corre(e, 40); assert.ok(e.inf.metros > 10100); assert.equal(e.inf.zona, 1);
});
test('la dureza sube hasta los 15.000 m y ahí queda', () => {
  const T = con(falsa().z), d = m => M.crea(T, { semilla: 2, desde: m }).inf.dura; assert.ok(d(3000) < d(7500) && d(7500) < d(14500)); assert.equal(d(15000), 1); assert.equal(d(45000), 1); assert.equal(I.topeDura, 15000);
});
test('cruzar una compuerta no frena a nadie: sigue con su velocidad, su mirada y su altura', () => {
  for (let i = 1; i < ZONAS.length; i++) for (const semilla of [21, 7]) {
    const e = M.crea(SF, { semilla, inmune: true, desde: i * 2500 - 200 }), r = R.crea(e.trazado); let a = null, paso = -1;
    for (let k = 0; k < 120 * 200 && paso < 0; k++) { const s = M.infinito.salida(e); a = { vx: e.vx, vz: e.vz, x: e.x - s.x, y: e.y - s.y, dash: e.dash, desl: e.desl }; const en = r.lee(e); M.paso(e, en); if (e.ev.some(q => q[0] === 'zona')) { paso = k; assert.equal(e.giro, M.limpia(en).giro); } if (e.ev.some(q => ['tramo', 'revive', 'zona'].includes(q[0]))) r.ubica(e); }
    assert.ok(paso > 0, ZONAS[i].id); assert.ok(-a.vz > 6, 'venía corriendo'); assert.ok(Math.abs(e.vz - a.vz) < 2 && Math.abs(e.vx - a.vx) < 2, `${ZONAS[i].id}: ${a.vz} → ${e.vz}`);
    assert.ok(Math.abs(e.x - Math.max(-3.6, Math.min(3.6, a.x))) < .4 && e.y >= 0 && Math.abs(e.y - Math.max(0, a.y)) < .3); assert.equal(e.desl, a.desl);
    for (let k = 0; k < 60; k++) { M.paso(e, r.lee(e)); assert.ok(!e.ev.some(q => q[0] === 'muere')); } assert.ok(-e.vz > 6 && e.inf.metros > i * 2500 + 5 && e.inf.metros < i * 2500 + 160, 'sigue corriendo: ' + e.vz);
  }
});
test('al otro lado de cada compuerta hay piso a todo lo ancho por donde se puede llegar', () => {
  for (const z of ZONAS.slice(1)) { const t = z.tramos[z.entrada]; assert.ok(t.cajas.some(c => c[0] <= -4.2 && c[3] >= 4.2 && Math.abs(c[4]) < .01 && c[5] >= 0 && c[2] < -12), z.id); assert.ok(!t.cajas.some(c => c[3] > -4.2 && c[0] < 4.2 && c[4] > .05 && c[1] < 2.5 && c[5] > -4), z.id + ': algo tapa la entrada'); }
});
test('el largo de la prueba alcanza para 30.000 m, y una práctica no vale', async () => {
  assert.ok(REP.MAX_SINFIN / 120 * 6 > 30000, 'a 6 m/s');
  const mod = f => { const m = { exports: {} }; new Function('module', 'exports', require('esbuild').buildSync({ entryPoints: [path.join(__dirname, '..', f)], bundle: true, write: false, format: 'cjs' }).outputFiles[0].text)(m, m.exports); return m.exports; };
  const V = mod('src/juegos/solo/verifica/filo.js'), reglas = fs.readFileSync(path.join(__dirname, '../../firebase/database.rules.json'), 'utf8'); assert.ok(reglas.includes(String(REP.TEXTO_SINFIN)), 'las reglas dejan pasar una prueba de «Sin fin» entera');
  const o = { semilla: 4, desde: 5000 }, e = M.crea(con(), o), r = R.crea(e.trazado), g = REP.graba(REP.MAX_SINFIN); for (let i = 0; i < 1200; i++) M.paso(e, g.paso(r.lee(e)));
  const n = g.n, j = g.texto(), t = REP.msDe(n); assert.ok(await V.verifica({ categoria: 'club-filo-sinfin', puntos: Math.floor(e.inf.metros), tiempo: t }, { v: M.VERSION, l: 'sinfin', o, u: 'ana', n, j, k: REP.sello('ana', 'sinfin', n, j), r: t + 9, a: t + 9, w: t + 9 }, { uid: 'ana' }));
});
test('correr por tandas da lo mismo que correr de una vez', async () => {
  const T = M.infinito.trazado(con(falsa().z)), o = { semilla: 9, desde: 4900 }, e = M.crea(T, o), r = R.crea(e.trazado), g = REP.graba(REP.MAX_SINFIN); for (let i = 0; i < 120 * 30 && !e.fin; i++) { M.paso(e, g.paso(r.lee(e))); if (e.ev.some(q => ['tramo', 'revive', 'zona'].includes(q[0]))) r.ubica(e); }
  const f = await REP.rehaceSuave(M, con(falsa().z), o, g.texto(), g.n), q = f.est; assert.ok(!f.error); assert.equal(q.inf.metros, e.inf.metros); assert.equal(q.x, e.x); assert.equal(q.inf.vidas, e.inf.vidas);
});
test('una práctica puede empezar con cualquiera de las tres armas', () => {
  const T = con(falsa().z), vistas = new Set(); for (let s = 100; s < 125; s++) { const e = M.crea(T, { semilla: s, desde: 5000, inmune: true }); vistas.add(e.arma); corre(e, 1.5); } assert.equal(vistas.size, 3);
});
