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

/* ---------- «Enviar al Radar»: marcador (src/radar/marcador.js) y recepción (src/radar/envios.js) ---------- */
const EV = carga('src/radar/envios.js');
const MK = carga('src/radar/marcador.js');
const tarjeta = id => `"polycard":{"metadata":{"id":"${id}","url":"portalinmobiliario.com/${id}"},"components":[]}`;

test('envío: cuenta las tarjetas de una búsqueda y reconoce una ficha', () => {
  const html = [tarjeta('MLC1'), tarjeta('MLC2'), tarjeta('MLC1')].join(',');
  const r = EV.resumirEnvio({ url: 'https://www.portalinmobiliario.com/venta/departamento/propiedades-usadas/providencia-metropolitana/_Desde_49', html });
  assert.deepEqual(r, { tipo: 'listado', avisos: 2, op: 'venta', ptype: 'departamento', lugar: 'Providencia' });
  assert.equal(EV.textoEnvio(r), '2 avisos de departamentos en venta en Providencia');
  const f = EV.resumirEnvio({ url: 'https://www.portalinmobiliario.com/MLC-1597384948-depto-_JM', html: '"latitude":"-33.4"' });
  assert.equal(f.tipo, 'ficha');
  // de otro sitio, o una página que no es búsqueda ni ficha: nada
  assert.equal(EV.resumirEnvio({ url: 'https://www.portalinmobiliario.com.evil.cl/venta/casa/nunoa-metropolitana', html }).tipo, null);
  assert.equal(EV.resumirEnvio({ url: 'https://www.portalinmobiliario.com/ayuda', html }).tipo, null);
  assert.equal(EV.resumirEnvio({ url: 'http://www.portalinmobiliario.com/venta/casa/nunoa-metropolitana', html }).tipo, null);
  assert.ok(EV.ORIGEN_PORTAL.test('https://www.portalinmobiliario.com'));
  assert.ok(!EV.ORIGEN_PORTAL.test('https://portalinmobiliario.com.evil.cl'));
});

test('el marcador es autónomo: toma los datos de la página y se los pasa solo a la ventana del Radar', () => {
  const href = MK.enlaceMarcador('https://paginita.test/radar.html');
  assert.match(href, /^javascript:/);
  const codigo = decodeURIComponent(href.slice('javascript:'.length));
  const scripts = [{ textContent: `window.__S={${tarjeta('MLC7')}}` }, { textContent: 'otra cosa' }];
  const enviados = [], oyentes = [];
  const radar = { postMessage: (m, o) => enviados.push([m, o]) };
  let abierta = null, intervalo = null;
  const body = { innerText: '1.234 resultados\nPublicado hace 3 días', appendChild() {} };
  const fake = {
    location: { hostname: 'www.portalinmobiliario.com', href: 'https://www.portalinmobiliario.com/venta/casa/nunoa-metropolitana' },
    document: { title: 'Casas', body, querySelectorAll: () => scripts, getElementById: () => null,
      createElement: () => ({ style: {}, remove() {} }) },
    window: { open: (u, n) => { abierta = [u, n]; return radar; }, addEventListener: (t, f) => oyentes.push(f), removeEventListener() {} },
    alert: () => { throw new Error('no debía alertar'); },
    setInterval: f => { intervalo = f; return 1; }, clearInterval() {}, setTimeout: () => 1, clearTimeout() {}
  };
  new Function(...Object.keys(fake), codigo)(...Object.values(fake));
  assert.deepEqual(abierta, ['https://paginita.test/radar.html#enviar', 'radarEnvio']);
  intervalo();
  assert.deepEqual(enviados[0], [{ radarHola: 1 }, 'https://paginita.test']);
  // un mensaje de otro origen u otra ventana no dispara el envío
  oyentes[0]({ origin: 'https://otro.test', source: radar, data: { radarListo: 1 } });
  oyentes[0]({ origin: 'https://paginita.test', source: {}, data: { radarListo: 1 } });
  assert.equal(enviados.length, 1);
  oyentes[0]({ origin: 'https://paginita.test', source: radar, data: { radarListo: 1 } });
  const [envio, origen] = enviados[1];
  assert.equal(origen, 'https://paginita.test');
  assert.equal(envio.url, fake.location.href);
  assert.match(envio.html, /"polycard":\{"metadata":\{"id":"MLC7"/);
  assert.doesNotMatch(envio.html, /otra cosa/);
  assert.match(envio.html, /1\.234 resultados/);
  assert.equal(EV.resumirEnvio(envio).avisos, 1);
});

test('la pausa de 6 h se cuenta desde la última que leyó portales, no desde una de «envío»', () => {
  const ahora = Date.UTC(2026, 11, 21, 12);
  const est = { inicio: ahora - 3600e3, lectura: ahora - 7 * 3600e3 };
  assert.equal(E.proximaPosible(est, ahora), ahora);
  assert.equal(E.proximaPosible({ inicio: ahora - 3600e3 }, ahora), ahora + 5 * 3600e3);
});

test('reglas: solo la propia carpeta de envíos, archivos comprimidos y con tope', () => {
  const r = lee('firebase/storage.rules');
  assert.match(r, /match \/radar\/navegador\/\{uid\}\/\{archivo\} \{\s*allow create: if request\.auth != null && request\.auth\.uid == uid/);
  assert.match(r, /request\.resource\.size < 13 \* 1024 \* 1024/);
  assert.doesNotMatch(r.split('match /radar/navegador/')[1].split('}')[0] + r.split('match /radar/navegador/')[1].split('match ')[0], /allow read/);
});
