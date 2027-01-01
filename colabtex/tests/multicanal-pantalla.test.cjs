// Multicanal: lo que la página calcula por su cuenta (etiquetas de cada red, sugerencias, comentarios por contestar).
const test = require('node:test');
const assert = require('node:assert');
const path = require('node:path');
const esbuild = require('esbuild');
const carga = (f) => {
  const { outputFiles } = esbuild.buildSync({ entryPoints: [path.join(__dirname, '..', 'src', 'multicanal', f)], bundle: true, format: 'cjs', platform: 'node', write: false, treeShaking: true });
  const mod = { exports: {} };
  new Function('module', 'exports', 'require', outputFiles[0].text)(mod, mod.exports, require);
  return mod.exports;
};
const { readTags, addTags, tagsFor, fit, wordsOf, suggest, tiktokMode, MAX_TAGS } = carga('sugerencias.js');

test('etiquetas: se leen como se escriban y no se repiten', () => {
  assert.deepEqual(readTags('#uno #dos tres, cuatro'), ['uno', 'dos tres', 'cuatro']);
  assert.deepEqual(readTags('pan casero, receta,'), ['pan casero', 'receta']);
  assert.deepEqual(addTags(['Música'], ['musica', 'pan', '#']), ['Música', 'pan']);
});

test('etiquetas: cada red recibe las suyas, y al recortar quedan las del video', () => {
  const fixed = { general: ['chile'], tiktok: ['cocinatok', 'parati'] };
  assert.deepEqual(tagsFor('tiktok', { tags: ['chile', 'receta fácil', 'pan', 'horno'], fixed }), { tags: ['recetafácil', 'pan', 'horno', 'cocinatok', 'parati'], left: 1 });
  assert.deepEqual(tagsFor('youtube', { tags: ['chile', 'receta fácil'], fixed }).tags, ['receta fácil', 'chile'], 'en YouTube puede llevar espacios');
  assert.deepEqual(tagsFor('instagram', { tags: ['pan', 'horno'], text: 'Hoy #Pan #a #b #c' }), { tags: ['horno'], left: 0 }, 'las del texto cuentan y no se repiten');
  assert.ok(fit('youtube', Array.from({ length: 60 }, (_, i) => `etiqueta larga ${i}`)).tags.join(',').length <= 500);
});

test('etiquetas: el tope es el mismo que revisa el servidor', async () => {
  const servidor = await import('../../functions-multicanal/src/etiquetas.js');
  assert.deepEqual(MAX_TAGS, servidor.MAX_TAGS);
});

test('sugerencias: primero lo que calza con el título, después lo que mejor funcionó', () => {
  assert.deepEqual(wordsOf('Pro Kingdoms: Novedades de la Mina Profunda'), ['pro kingdoms', 'mina profunda', 'novedades']);
  assert.deepEqual(wordsOf('Probando el horno nuevo | Parte 2'), ['probando', 'horno']);
  const used = { youtube: [{ tag: 'cocina', uses: 9, views: 1200 }, { tag: 'pan casero', uses: 3, views: 900 }] };
  const list = suggest({ platforms: ['youtube'], title: 'Reto de pan casero', used, have: ['reto'] }).map((s) => s.tag);
  assert.equal(list[0], 'pan casero');
  assert.ok(list.includes('cocina') && !list.includes('reto'));
  assert.deepEqual(suggest({ platforms: ['tiktok'] }).map((s) => s.tag), ['parati', 'fyp'], 'sin historial ni título quedan las habituales');
});

test('TikTok: por Buffer solo si la cuenta está ahí; si no, a borradores', () => {
  const si = { canDirect: false, buffer: true, inBuffer: true };
  assert.equal(tiktokMode(undefined, si), 'buffer');
  assert.equal(tiktokMode('draft', si), 'draft', 'manda lo que el grupo eligió');
  assert.equal(tiktokMode('direct', si), 'buffer', 'privado sin Buffer está apagado');
  assert.equal(tiktokMode('notify', { ...si, inBuffer: false }), 'draft');
  assert.equal(tiktokMode('', { ...si, inBuffer: false }), 'draft');
  assert.equal(tiktokMode('', { canDirect: true, buffer: false, inBuffer: false }), 'draft');
});

test('retención: cuántos siguen en un momento y dónde se van más', () => {
  const { stillAt, worstDrop } = carga('retencion.js');
  const curve = Array.from({ length: 100 }, (_, i) => { const x = (i + 1) / 100; return [x, x < 0.05 ? 1.4 - x * 8 : x < 0.6 ? 0.9 : 0.6, 0.5]; });
  assert.equal(stillAt(curve, 0.3), 0.9);
  assert.equal(stillAt(curve, 0), curve[0][1], 'antes del primer punto vale el primero');
  assert.equal(stillAt([[0.5, 0.8], [1, 0.4]], 0.75).toFixed(2), '0.60', 'entre dos puntos va en proporción');
  const drop = worstDrop(curve);
  assert.ok(drop.from >= 0.5 && drop.to <= 0.66, 'la caída del comienzo no cuenta');
  assert.equal(worstDrop(curve.map(([x]) => [x, 0.8])), null, 'si nadie se va, no inventa un lugar');
});

test('editar un video: se manda solo lo que cambió', () => {
  const { changed } = carga('cambios.js');
  const before = { title: 'Uno', description: 'Hola\n', tags: ['a', 'b'], privacy: 'public' };
  assert.deepEqual(changed(before, { ...before, title: ' Uno ', tags: ['a', 'b'] }), {});
  assert.deepEqual(changed(before, { title: 'Dos', description: '', tags: ['b', 'a'], privacy: 'private' }), { title: 'Dos', description: '', tags: ['b', 'a'], privacy: 'private' });
});

test('cada cuánto se actualiza, dicho como se habla', () => {
  const { everyText } = carga('cada.js');
  assert.deepEqual([10, 60, 90, 135, 180, 1440].map(everyText), ['cada 10 minutos', 'cada hora', 'cada hora y media', 'cada 2 horas y 15 minutos', 'cada 3 horas', 'cada 24 horas']);
});

test('Multicanal: minutos y porcentajes se escriben como se leen', () => {
  const { clock, percent } = carga('retencion.js');
  assert.deepEqual([clock(12), clock(65.4), clock(600)], ['0:12', '1:05', '10:00']);
  assert.match(percent(57.3), /^57/);
});
