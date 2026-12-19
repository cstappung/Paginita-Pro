/* Radar Inmobiliario: novedades de alertas y favoritos, claves de la base y
   la pausa entre actualizaciones (src/radar/eventos.js, puro), más las piezas
   que no pueden faltar (página, paquete, reglas, flujo). */
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const esbuild = require('esbuild');
const carga = f => { const mod = { exports: {} }; new Function('module', 'exports', 'require', esbuild.buildSync({ entryPoints: [f], bundle: true, format: 'cjs', platform: 'node', write: false }).outputFiles[0].text)(mod, mod.exports, require); return mod.exports; };
const E = carga('src/radar/eventos.js');
const RAIZ = path.join(__dirname, '..', '..');
const lee = f => fs.readFileSync(path.join(RAIZ, f), 'utf8');

test('las claves sirven en Realtime Database y vuelven iguales', () => {
  for (const id of ['portalinmobiliario:MLC4020446020', 'yapo:a.b/c#d$e[f]', 'toctoc:12 34|x', 'ñuñoa:1']) {
    const k = E.clave(id);
    assert.doesNotMatch(k, /[.$#[\]/]/);
    assert.equal(E.desclave(k), id);
  }
});

test('rebajas: 1% o más bajo el menor precio anterior, en la misma moneda y después del día pedido', () => {
  const h = [['2026-11-20', 2000, 'UF'], ['2026-11-25', 1995, 'UF'], ['2026-12-01', 1900, 'UF'], ['2026-12-05', 80000000, 'CLP'], ['2026-12-09', 1950, 'UF'], ['2026-12-10', 1850, 'UF']];
  assert.deepEqual(E.rebajas(h, '2026-11-01').map(r => r.fecha), ['2026-12-01', '2026-12-10']);
  assert.deepEqual(E.rebajas(h, '2026-12-01').map(r => [r.fecha, r.prev, r.precio]), [['2026-12-10', 1900, 1850]]);
  assert.deepEqual(E.rebajas(null, ''), []);
});

test('novedades: nuevos y rebajas de cada alerta, rebajas de favoritos, leídas', () => {
  const l1 = { id: 'a:1', first_seen: '2026-12-10', cur: 'UF', price_uf: 1850 };
  const l2 = { id: 'a:2', first_seen: '2026-11-01', cur: 'UF', price_uf: 3000 };
  const historial = { 'a:1': [['2026-12-10', 1900, 'UF'], ['2026-12-12', 1850, 'UF']], 'a:2': [['2026-11-01', 3200, 'UF'], ['2026-12-11', 3000, 'UF']] };
  const alertas = [{ id: 'x', desde: '2026-12-05', news: true, drops: true, lista: [l1, l2] }];
  let ev = E.calcularEventos({ alertas, historial });
  assert.deepEqual(ev.map(e => [e.kind, e.listing_id, e.at]), [['rebaja', 'a:1', '2026-12-12'], ['rebaja', 'a:2', '2026-12-11'], ['nuevo', 'a:1', '2026-12-10']]);
  assert.equal(ev[1].prev, 3200); assert.equal(ev[1].price, 3000);
  assert.ok(ev.every(e => !e.read));
  // sin «nuevos»: solo rebajas; desde después de todo: nada
  assert.equal(E.calcularEventos({ alertas: [{ ...alertas[0], news: false }], historial }).length, 2);
  assert.equal(E.calcularEventos({ alertas: [{ ...alertas[0], desde: '2026-12-31' }], historial }).length, 0);
  // favoritos: alerta 0, solo rebajas después de guardarlo
  ev = E.calcularEventos({ favs: [{ id: 'a:2', desde: '2026-12-01', aviso: l2 }, { id: 'ido', desde: '', aviso: null }], historial });
  assert.deepEqual(ev.map(e => [e.alert_id, e.kind]), [[0, 'rebaja']]);
  // leídas por clave y por fecha
  const todas = E.calcularEventos({ alertas, historial });
  ev = E.calcularEventos({ alertas, historial, leidos: new Set([todas[0].id]), leidoHasta: '2026-12-10' });
  assert.deepEqual(ev.map(e => e.read), [true, false, true]);
});

test('pausa de 6 horas entre actualizaciones', () => {
  const t = Date.parse('2026-12-20T15:00:00Z');
  assert.equal(E.proximaPosible(null, t), t);
  assert.equal(E.proximaPosible({ inicio: t - 3600e3 }, t), t + 5 * 3600e3);
  assert.equal(E.proximaPosible({ inicio: t - 7 * 3600e3 }, t), t);
});

test('las piezas del Radar están en su lugar', () => {
  const html = lee('radar.html');
  assert.match(html, /<script src="i18n\.js\?v=/);
  assert.match(html, /<script src="radar-app\.js\?v=/);
  assert.match(html, /noindex/);
  for (const id of ['rd-puerta', 'rd-login', 'modal-datos', 'modal-alertas', 'modal-notas', 'btn-notas', 'datos-body', 'scrape-pill']) assert.match(html, new RegExp(`id="${id}"`));
  assert.match(lee('colabtex/package.json'), /src\/radar-main\.js[^&]*--outfile=\.\.\/radar-app\.js/);
  assert.match(lee('colabtex/scripts/stamp-version.js'), /radar\.html", bundle: "radar-app\.js"/);
  const reglas = JSON.parse(lee('firebase/database.rules.json')).rules;
  assert.equal(reglas.radar.estado['.write'], undefined, 'radar/estado solo lo escribe la cuenta de servicio');
  assert.match(reglas.radarUsuarios.$uid['.read'], /auth\.uid === \$uid/);
  assert.match(lee('firebase/storage.rules'), /match \/radar\/datos\/\{allPaths=\*\*\} \{\s*allow read: if request\.auth != null;\s*allow write: if false;/);
  const flujo = lee('.github/workflows/radar-datos.yml');
  assert.match(flujo, /python nube\.py --revisar/);
  assert.match(flujo, /secrets\.FIREBASE_SERVICE_ACCOUNT/);
});
