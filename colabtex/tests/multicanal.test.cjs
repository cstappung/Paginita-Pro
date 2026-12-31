// Multicanal: lo que une la página, el servidor y las reglas. El servidor tiene sus pruebas en functions-multicanal/pruebas.
const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');
const raiz = path.join(__dirname, '..', '..');
const lee = f => fs.readFileSync(path.join(raiz, f), 'utf8');

test('multicanal: la base y los archivos están cerrados a la web', () => {
  const r = JSON.parse(lee('firebase/database.rules.json')).rules.multicanal;
  assert.equal(r['.read'], false);
  assert.equal(r['.write'], false);
  const abre = JSON.stringify(r).match(/"\.(read|write)":(?!false)/g);
  assert.equal(abre, null, 'ningún hijo vuelve a abrir el nodo');
  assert.deepEqual(r.agenda['.indexOn'], ['at']);
  assert.deepEqual(r.datos.$grupo.posts['.indexOn'], ['sort', 'file_id']);
  assert.ok(!/multicanal/.test(lee('firebase/storage.rules')), 'Storage niega por defecto: no necesita regla');
});

test('multicanal: la vuelta de las plataformas es la dirección registrada', () => {
  assert.match(lee('functions-multicanal/index.js'), /\/multicanal\/conectar\.html/);
  assert.match(lee('multicanal/conectar.html'), /location\.replace\("\.\.\/multicanal\.html#\/conectar" \+ \(location\.search/);
  assert.match(lee('colabtex/src/multicanal/app.js'), /#\/conectar\?/);
});

test('multicanal: su servidor se publica aparte del de Pro Kingdoms', () => {
  const propia = JSON.parse(lee('firebase-multicanal.json')).functions, otra = JSON.parse(lee('firebase.json')).functions;
  assert.deepEqual(propia.map(f => f.codebase), ['multicanal']);
  assert.ok(!otra.some(f => f.codebase === 'multicanal' || f.source === 'functions-multicanal'));
  assert.ok(propia[0].ignore.includes('*.local'), 'la clave de prueba no se sube');
  assert.match(lee('.gitignore'), /functions-multicanal\/\.secret\.local/);
  assert.match(lee('.github/workflows/multicanal-firebase.yml'), /deploy --config firebase-multicanal\.json --only functions/);
});

test('multicanal: la página tiene lo que sus pantallas buscan', () => {
  const html = lee('multicanal.html');
  for (const id of ['main', 'nav', 'grupo', 'toasts', 'viewLogin', 'viewApp', 'loginInvit', 'btnLogin', 'btnLogout', 'loginError', 'userName', 'userAvatar']) assert.match(html, new RegExp(`id="${id}"`), id);
  assert.match(html, /id="grupo" translate="no"/, 'el nombre del grupo no se traduce');
  assert.match(lee('Inicio.dc.html'), /href="multicanal\.html"/);
  assert.match(lee('colabtex/src/reports.js'), /multicanal: "Multicanal"/);
});

test('multicanal: cada ruta que usa la página existe en el servidor', () => {
  const rutas = [...lee('functions-multicanal/src/app.js').matchAll(/\['(GET|POST|PUT|DELETE)', '([^']+)'/g)].map(m => `${m[1]} ${m[2]}`);
  const pantallas = fs.readdirSync(path.join(raiz, 'colabtex/src/multicanal')).map(f => lee(`colabtex/src/multicanal/${f}`)).join('\n');
  const usadas = [...pantallas.matchAll(/api\('(GET|POST|PUT|DELETE)', '([^'$?]+)['?]/g)].map(m => `${m[1]} ${m[2]}`);
  for (const u of ['GET /api/videos', 'GET /api/etiquetas', 'PUT /api/ajustes']) assert.ok(usadas.includes(u), u);
  for (const u of new Set(usadas)) assert.ok(rutas.includes(u), u);
});

test('multicanal: el tema se pone antes de pintar y es el mismo que se elige en Juegos', () => {
  const html = lee('multicanal.html');
  assert.ok(html.indexOf('dataset.tema') < html.indexOf('multicanal/estilo.css'), 'antes de la hoja de estilo');
  for (const f of ['multicanal.html', 'juegos.html', 'multicanal/index.html', 'multicanal/condiciones.html', 'multicanal/privacidad.html']) assert.match(lee(f), /localStorage\.getItem\("jg\.tema"\)/, f);
  const css = lee('multicanal/estilo.css');
  const nombres = sel => [...css.slice(css.indexOf(sel)).split('}')[0].matchAll(/(--[\w-]+):/g)].map(m => m[1]).sort();
  assert.deepEqual(nombres(':root[data-tema=oscuro] {'), nombres(':root {'), 'cada color tiene su par oscuro');
  assert.ok(!/prefers-color-scheme/.test(css), 'el tema lo decide la página, no la hoja');
});
