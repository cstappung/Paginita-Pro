'use strict';
/* FILO, las teclas que elige cada quien: cambiarlas, lo guardado roto y cómo
   se nombran en las ayudas. */
const { test } = require('node:test'), assert = require('node:assert/strict'), esbuild = require('esbuild'), path = require('node:path');
const carga = f => { const mod = { exports: {} }; new Function('module', 'exports', 'require', esbuild.buildSync({ entryPoints: [path.join(__dirname, '..', f)], bundle: true, format: 'cjs', platform: 'node', write: false }).outputFiles[0].text)(mod, mod.exports, require); return mod.exports; };
const T = carga('src/filo/teclas.js'), M = carga('src/filo/marcador.js'), L = carga('src/filo/leccion.js');
const NIVELES = require('../../juegos/club/filo/niveles/indice.js').filter(n => !n.oculto && !n.infinito);
const unicas = m => { const t = Object.values(m).flat(); assert.equal(new Set(t).size, t.length, t.join()); };

test('de fábrica no hay teclas repetidas ni prohibidas', () => {
  const m = T.deFabrica(); unicas(m); assert.ok(T.esDeFabrica(m)); assert.deepEqual(T.lee(undefined), m);
  for (const l of Object.values(m)) { assert.ok(l.length >= 1 && l.length <= T.LUGARES); for (const c of l) assert.equal(T.rechazo(c), '', c); }
});
test('poner la tecla de otra acción las intercambia; una libre reemplaza', () => {
  const m = T.deFabrica(); let r = T.pon(m, 'salta', 0, 'KeyC');
  assert.deepEqual([r.mapa.salta, r.mapa.desliza, r.de], [['KeyC'], ['Space'], 'desliza']); unicas(r.mapa); assert.ok(T.esDeFabrica(m), 'no toca el de antes'); assert.ok(!T.esDeFabrica(r.mapa));
  r = T.pon(m, 'salta', 0, 'KeyF'); assert.deepEqual([r.mapa.salta, r.de], [['KeyF'], '']);
  r = T.pon(m, 'salta', 1, 'KeyC'); assert.deepEqual([r.mapa.salta, r.mapa.desliza, r.de], [['Space', 'KeyC'], [], 'desliza'], 'sin nada que dar a cambio, la otra queda vacía');
  r = T.pon(m, 'impulso', 0, 'KeyE'); assert.deepEqual([r.mapa.impulso, r.de], [['KeyE', 'M2'], '']);
  r = T.pon(m, 'impulso', 0, ''); assert.deepEqual(r.mapa.impulso, ['KeyE'], 'quitar la primera sube la segunda');
});
test('mil cambios al azar nunca repiten una tecla', () => {
  let m = T.deFabrica(), s = 7; const az = n => (s = s * 16807 % 2147483647) % n, C = ['KeyC', 'KeyF', 'Space', 'M0', 'M1', 'M2', 'ShiftLeft', 'KeyW', 'ArrowUp', 'KeyQ', 'Tab', ''];
  for (let i = 0; i < 1000; i++) { m = T.pon(m, T.ACCIONES[az(T.ACCIONES.length)][0], az(T.LUGARES), C[az(C.length)]).mapa; unicas(m); assert.deepEqual(T.lee({ mapa: m }), m, 'y se guarda igual'); }
});
test('Ctrl, Alt, Windows, Esc y las F no se pueden usar', () => {
  for (const c of ['ControlLeft', 'AltRight', 'MetaLeft', 'Escape', 'F5', 'F11', 'CapsLock', 'ContextMenu', '', 'M7']) assert.ok(T.rechazo(c), c);
  for (const c of ['ShiftLeft', 'Tab', 'Numpad0', 'Semicolon', 'M3']) assert.equal(T.rechazo(c), '', c);
});
test('lo guardado roto o de otra versión no deja el juego sin teclas', () => {
  for (const x of [null, 5, 'a', {}, { mapa: 3 }, { mapa: [] }, { mapa: { salta: 'KeyF' } }]) assert.deepEqual(T.lee(x), T.deFabrica());
  const m = T.lee({ mapa: { salta: ['KeyF', 'KeyF', 7, 'F5'], poder: ['KeyC'], desliza: ['KeyC'], nada: ['KeyZ'] } }); unicas(m);
  assert.deepEqual([m.salta, m.poder, m.desliza, m.nada], [['KeyF'], [], ['KeyC'], undefined]);
  assert.deepEqual(T.lee({ mapa: { salta: ['KeyR'] } }).recarga, [], 'una acción nueva no pisa la tecla que ya tenía otra');
});
test('las teclas se nombran como en el teclado de la persona', () => {
  assert.equal(T.letra({ code: 'Semicolon', key: 'ñ' }), 'Ñ'); assert.equal(T.rotulo('Semicolon', { Semicolon: 'Ñ' }), 'Ñ'); assert.equal(T.letra({ code: 'BracketLeft', key: 'Dead' }), '´');
  assert.equal(T.letra({ code: 'Digit1', key: '!' }), ''); assert.equal(T.letra({ code: 'Space', key: ' ' }), ''); assert.equal(T.letra({ code: 'Numpad1', key: 'End' }), '');
  assert.deepEqual(['KeyF', 'Digit3', 'Numpad4', 'M3', 'ShiftLeft'].map(c => T.rotulo(c)), ['F', '3', 'Num 4', 'Botón lateral 1', 'Mayús izquierda']); assert.equal(T.rotulo('KeyA', { KeyA: 'no<b>' }), 'A');
});
test('las ayudas y las lecciones dicen las teclas elegidas, y ya no las de antes', () => {
  const otra = { mapa: { adelante: ['KeyI'], atras: ['KeyK'], izquierda: ['KeyJ'], derecha: ['KeyL'], salta: ['IntlBackslash'], desliza: ['ShiftLeft'], tajo: ['KeyF'], impulso: ['KeyG', 'M1'], poder: ['Digit1'], recarga: ['Comma'] } };
  M.ponTeclas(otra); const vieja = /\b[WCQRED](?![\wÀ-ÿ])|Espacio|Clic derecho|\b[Cc]lic\b(?! del)/;
  for (const a of ['katana', 'martillo', 'pistola']) for (const h of ['corre', 'salta', 'desliza', 'corta', 'muro', 'rompe', 'impulso', 'poder', 'brazo', 'pared', 'recarga', 'seco', 'dispara', 'rafaga', 'mastin']) assert.doesNotMatch(M.ayuda(h, 'tecla', a), vieja, a + ' ' + h);
  assert.equal(M.ayuda('brazo', 'tecla'), 'Brazo rosado: L para correrte a la derecha'); assert.equal(M.ayuda('mastin', 'tecla', 'martillo'), 'Salta y F: caes sobre él con todo'); assert.match(M.ayuda('impulso', 'tecla'), /^G o Clic del medio:/);
  M.ponTeclas(undefined); assert.equal(M.ayuda('mastin', 'tecla', 'martillo'), 'Salta y clic: caes sobre él con todo'); assert.equal(M.ayuda('poder', 'mando'), 'Y: atraviesa a quienes tengas al frente');
  const K = NIVELES[0]; assert.equal(L.dibuja(K, 'salta', 'tecla', otra), '<kbd>&lt;</kbd> para saltar'); assert.equal(L.dibuja(K, 'impulso', 'tecla').match(/<kbd>/g).length, 2);
  assert.match(L.dibuja(NIVELES[1], 'martillazo', 'tecla'), /en el aire, <kbd>clic<\/kbd>/); assert.match(L.dibuja(NIVELES[2], 'recargaR', 'tecla', otra), /^<kbd>,<\/kbd> para recargar cuando quieras\. Sin balas, se/);
  for (const N of NIVELES) for (const g of (N.guia || []).filter(g => g.leccion)) for (const con of ['tecla', 'mando', 'dedo']) assert.doesNotMatch(L.dibuja(N, g.haz, con, otra), /[\x01\x02]|undefined/);
});
