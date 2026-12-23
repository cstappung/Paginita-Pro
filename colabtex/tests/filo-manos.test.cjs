'use strict';
/* FILO, las manos en primera persona (manos.js, tacto.js, piernas.js): la muñeca
   nunca se quiebra, las dos manos caben en la espada y lo que se toca es la pared. */
const { test } = require('node:test'), assert = require('node:assert/strict'), path = require('node:path'), fs = require('node:fs');
const S = path.join(__dirname, '../src/filo'), J = path.join(__dirname, '../../juegos/club/filo');
const mod = { exports: {} }; new Function('module', 'exports', require('esbuild').buildSync({ stdin: { contents: "export * as M from './manos.js'; export * as E from './espada.js'; export * as T from './tacto.js'; export * as P from './piernas.js'; export * as X from 'three'; export * as K from './pistola.js';", resolveDir: S }, bundle: true, write: false, format: 'cjs' }).outputFiles[0].text)(mod, mod.exports);
const { M, E, T, P, X, K } = mod.exports, D = JSON.parse(fs.readFileSync(path.join(J, 'combate/brazos.json'))), G = 180 / Math.PI;
const V = (...a) => new X.Vector3(...a);
function arma() { const H = D.huesos.map(() => new X.Matrix4()); return { H, m: M.crea({ huesos: D.huesos }, H) }; }

test('la muñeca nunca pasa de lo que dobla una de verdad', () => {
  for (let i = 0; i < 2000; i++) {
    const a = i * 2.399963, y = 1 - 2 * (i + .5) / 2000, r = Math.sqrt(1 - y * y), f = V(r * Math.cos(a), y, r * Math.sin(a)), s = V(); M.muneca(f, s); if (!s.lengthSq()) continue;
    const t = Math.acos(Math.min(1, -s.y)) * G, q = Math.hypot(s.x, s.z) || 1, x = s.x / q, z = s.z / q, L = 1 / Math.hypot(x / (x > 0 ? M.TOPE.menique : M.TOPE.pulgar), z / (z > 0 ? M.TOPE.extiende : M.TOPE.flexiona));
    assert.ok(t <= L + .01, `${t.toFixed(1)}° de ${L.toFixed(1)}°`); assert.ok(Math.abs(s.length() - 1) < 1e-6);
  }
});
test('a dos manos, ninguna postura fuerza la muñeca y los codos quedan fuera de la vista', () => {
  const { H, m } = arma(), W = new X.Matrix4(), p = V(), q = new X.Quaternion();
  for (const k of ['REPOSO', 'CARRERA', 'GUARDIA', 'VUELO', 'MURO_D']) {
    const o = E.POSES[k]; W.makeRotationFromQuaternion(o.q).setPosition(o.p);
    for (const l of [M.DER, M.IZQ]) {
      m.enMango(l, W, l ? E.TOMA_I : E.TOMA_D, l ? E.ROL_I : E.ROL_D, p, q); m.pon(l, p, q, m.dedos(l, 'agarre')); assert.ok(m.forzada[l] < 1.65, `${k} ${l ? 'izquierda' : 'derecha'}: ${m.forzada[l].toFixed(2)}`);
      const c = V(0, -.275, 0).applyMatrix4(new X.Matrix4().copy(H[l ? 2 : 0]).multiply(new X.Matrix4().makeTranslation(...D.huesos[l ? 2 : 0].p))); assert.ok(c.y / -c.z < -.75 || c.z > -.02, `${k}: codo a la vista ${c.toArray().map(x => x.toFixed(2))}`);
    }
  }
});
test('las dos manos toman el mango sin pisarse ni salirse', () => {
  const { m } = arma(), W = new X.Matrix4(), p = V(), q = new X.Quaternion(), ejes = [];
  for (const l of [M.DER, M.IZQ]) {
    m.enMango(l, W, l ? E.TOMA_I : E.TOMA_D, 0, p, q); const nud = D.huesos[1].manos.p; const z = [0, 9].map(i => V(nud[i][0] * (l ? -1 : 1), nud[i][1], nud[i][2]).applyQuaternion(q).add(p).z).sort((a, b) => a - b); ejes.push(z);
  }
  assert.ok(ejes[0][0] > -.050, 'el índice no se mete en la guarda'); assert.ok(ejes[1][0] - ejes[0][1] > .02, 'hay aire entre una mano y la otra'); assert.ok(ejes[1][1] < .200, 'el meñique izquierdo cabe en el mango');
});
test('los gestos que usa el juego viajan en el modelo', () => {
  for (const g of ['agarre', 'palma', 'relajada', 'puno', 'borde', 'roza', 'tensa']) assert.equal(D.huesos[1].manos.gestos[g].length, 15, g);
  for (const n of ['espada', 'brazoD', 'brazoI', 'botaD', 'botaI', 'canaD', 'canaI', 'musloD', 'musloI']) assert.ok(D.huesos.some(h => h.n === n), n); assert.ok(D.huesos.length <= 48, 'caben en los uniformes de un celular');
});
test('la palma va a la primera pared, con su cara', () => {
  const o = {}, c = [[-3, 0, -5, -1, 4, 5], [-1.5, 0, -5, -.7, .5, 5], [2, 0, -5, 3, 4, 5]];
  assert.ok(T.pared(c, 0, 1.4, 0, -1, 0, 2, o)); assert.equal(o.d, 1); assert.deepEqual([o.nx, o.nz], [1, 0], 'la baja no cuenta a esa altura');
  assert.ok(!T.pared(c, 0, 1.4, 0, -1, 0, .9, o), 'lejos no se toca'); assert.ok(!T.pared(c, 0, 1.4, 0, 0, -1, 2, o)); assert.ok(!T.pared(c, -2, 1.4, 0, -1, 0, 2, o), 'desde adentro no hay cara');
});
test('las piernas quedan al final y no se dibujan si no se ven', () => {
  const g = new X.BufferGeometry(); g.setAttribute('hueso', new X.BufferAttribute(new Uint8Array([40, 0, 0, 0, 1, 0, 0, 0, 2, 0, 0, 0]), 4)); g.setIndex(new X.BufferAttribute(new Uint16Array([0, 0, 0, 1, 1, 1, 2, 2, 2]), 1));
  P.aparta(g, 37); assert.deepEqual([...g.index.array], [1, 1, 1, 2, 2, 2, 0, 0, 0]); assert.equal(g.userData.cuerpo, 6); P.aparta(g, 37); assert.equal(g.userData.cuerpo, 6);
});
test('con la pistola, ninguna postura fuerza las muñecas y las dos manos quedan juntas', () => {
  const D = JSON.parse(fs.readFileSync(path.join(J, 'combate/pistola.json'))), H = D.huesos.map(() => new X.Matrix4()), m = M.crea({ huesos: D.huesos }, H), t = K.tomas({ huesos: D.huesos }), p = V(), q = new X.Quaternion();
  assert.ok(D.huesos.length <= 48); for (const n of ['arma', 'corredera', 'cargador', 'gatillo', 'botaD', 'musloI']) assert.ok(D.huesos.some(h => h.n === n), n);
  for (const g of ['gatillo', 'aprieta', 'fuera', 'sosten', 'carga', 'empuja', 'palma', 'borde', 'roza', 'tensa', 'puno', 'relajada']) assert.equal(D.huesos[1].manos.gestos[g].length, 15, g);
  for (const [k, o] of Object.entries(K.POSES)) for (const [l, n] of [[M.DER, 'gatillo'], [M.IZQ, 'sosten']]) {
    if (l && (k === 'DESLIZA' || k === 'RECARGA')) continue;      // ahí la izquierda está en el piso o con el cargador
    p.copy(t[n].p).applyQuaternion(o.q).add(o.p); q.copy(o.q).multiply(t[n].q); m.pon(l, p, q, m.dedos(l, n)); assert.ok(m.forzada[l] < 1.95, `${k} ${n}: ${m.forzada[l].toFixed(2)}`);
    const c = V(0, -.275, 0).applyMatrix4(new X.Matrix4().copy(H[l ? 2 : 0]).multiply(new X.Matrix4().makeTranslation(...D.huesos[l ? 2 : 0].p))); assert.ok(c.y / -c.z < -.75 || c.z > -.02, `${k} ${n}: codo a la vista`);
  }
  const nud = D.huesos[1].manos.p[3], a = V(...nud).applyQuaternion(t.gatillo.q).add(t.gatillo.p), b = V(-nud[0], nud[1], nud[2]).applyQuaternion(t.sosten.q).add(t.sosten.p);
  assert.ok(a.x > 0 && b.x < 0, 'una por cada lado'); assert.ok(a.distanceTo(b) < .10, 'la izquierda envuelve a la derecha');
});
test('cada cosa que toca la palma avisa su fuerza, para que suene', () => {
  const { m } = arma(), cam = new X.PerspectiveCamera(90, 1.6), nada = { suelo: 1, muro: 0, desl: 0, t: 0, y: 0, vx: 0, vy: 0, vz: -8, nx: 0, nz: 0 }, muro = [-1, 0, -9, -.5, 4, 9];
  cam.position.set(0, 1.6, 0); cam.updateMatrixWorld();
  const casos = { frente: { cerca: [[-3, 0, -2, 3, 4, -.6]] }, pared: { cerca: [muro] }, muro: { muro: -1, nx: 1, suelo: 0, cerca: [muro] }, piso: { desl: 1 }, borde: { cerca: [] } };
  for (const [tipo, x] of Object.entries(casos)) {
    const ctx = {}, t = T.crea(ctx, m, new X.Group()), e = { ...nada, ...x }; if (tipo === 'borde') t.evento(['trepa'], { tvx: 0, tvz: -5, trepY: .9 });
    let max = 0; for (let i = 0; i < 40; i++) { t.cuadro(e, 1 / 60, cam, V(1, 1, 1), 1.6, 8, { ocupada: false }); if (ctx.contacto.tipo) { assert.equal(ctx.contacto.tipo, tipo); max = Math.max(max, ctx.contacto.fuerza); } }
    assert.ok(max > .4, `${tipo}: ${max.toFixed(2)}`);
  }
});
