'use strict';
/* FILO, los controles: gestos de un dedo de verdad, el mouse sin capturar y
   las teclas al volver de la pausa. Sin navegador: un suelo de mentira. */
const test = require('node:test'), assert = require('node:assert'), path = require('path');
// control.js es un módulo y esta carpeta no: se importa desde su texto.
const RUTA = 'data:text/javascript,' + encodeURIComponent(require('fs').readFileSync(path.join(__dirname, '../src/filo/control.js'), 'utf8'));

async function monta({ captura = false } = {}) {
  const oye = {}, pon = (q, f) => (oye[q] ||= []).push(f), manda = (q, e = {}) => { for (const f of oye[q] || []) f({ preventDefault() {}, ...e }); };
  const lienzo = { addEventListener: pon, focus() {}, requestPointerLock: () => { if (!captura) return Promise.reject(new Error('no')); document.pointerLockElement = lienzo; manda('pointerlockchange'); return Promise.resolve(); } };
  globalThis.addEventListener = pon; globalThis.document = { addEventListener: pon, pointerLockElement: null, exitPointerLock() { this.pointerLockElement = null; } };
  const { crea } = await import(RUTA); let estado = 'juega';
  const c = crea({ lienzo, accion() {}, ajustes: { sens: 1 }, estado: () => estado, tactil: false });
  c.reinicia({ giro: 0 });
  const espera = () => new Promise(r => setImmediate(r));
  /* Lee unos pasos y dice qué botones se apretaron. */
  const sale = () => { const o = new Set(); for (let i = 0; i < 6; i++) { const e = c.lee(); for (const b of ['salta', 'desliza', 'impulso', 'tajo']) if (e[b]) o.add(b); } return [...o].join(); };
  return { c, manda, espera, sale, pausa() { estado = 'pausa'; c.deja(); }, sigue() { estado = 'juega'; c.toma(); } };
}
/* Un dedo: puntos [dx, dy, ms] desde (600, 200) y cuándo suelta. */
async function dedo(puntos, fin, x = 600) {
  const { c, sale } = await monta(), d = c._dedo; d.toca(1, x, 200, 1000, 900); let k = 0; const antes = c.mira().alza;
  for (let ms = 8; ms < fin; ms += 8) { while (k < puntos.length && puntos[k][2] <= ms) { const [a, b, t] = puntos[k++]; d.arrastra(1, x + a, 200 + b, 1000 + t); } d.repasa(1000 + ms); }
  d.levanta(1, 1000 + fin); return { que: sale(), alza: c.mira().alza - antes };
}
const recta = (dx, dy, ms) => Array.from({ length: 8 }, (_, i) => [dx * (i + 1) / 8, dy * (i + 1) / 8, ms * (i + 1) / 8]);

test('tocar corta aunque el dedo resbale', async () => {
  assert.strictEqual((await dedo([], 60)).que, 'tajo');
  assert.strictEqual((await dedo([[8, 2, 20], [14, 3, 45]], 60)).que, 'tajo');
  assert.strictEqual((await dedo([[21, 3, 45]], 90)).que, 'tajo');
  assert.strictEqual((await dedo([], 220)).que, 'tajo');
});
test('un golpe salta o desliza: largo, corto y chueco', async () => {
  for (const [g, f] of [[recta(0, -90, 90), 100], [recta(0, -30, 70), 80], [recta(45, -80, 90), 100], [recta(60, -72, 90), 100], [recta(0, -70, 140), 150]]) assert.strictEqual((await dedo(g, f)).que, 'salta');
  assert.strictEqual((await dedo(recta(0, 90, 90), 100)).que, 'desliza');
  assert.strictEqual((await dedo(recta(0, -90, 90), 100, 150)).que, 'salta', 'también en el tercio izquierdo');
});
test('mirar no hace nada más, ni rápido hacia arriba', async () => {
  for (const [g, f] of [[recta(120, 0, 300), 320], [recta(60, -50, 120), 140], [recta(6, -60, 150), 170], [recta(0, -90, 260), 270]]) assert.strictEqual((await dedo(g, f)).que, '');
  assert.ok((await dedo(recta(6, -60, 150), 170)).alza > 60, 'y la vista sube');
});
test('mantener da el impulso en toda la pantalla, aunque tiemble', async () => {
  assert.strictEqual((await dedo([], 600)).que, 'impulso'); assert.strictEqual((await dedo([[5, 4, 50], [9, 6, 120]], 600)).que, 'impulso');
  assert.strictEqual((await dedo([], 600, 150)).que, 'impulso');
});
test('si el navegador no deja capturar el mouse, el clic corta igual', async () => {
  const m = await monta(); m.sigue(); await m.espera(); await m.espera();
  for (let i = 0; i < 3; i++) { m.manda('mousedown', { button: 0 }); m.manda('mouseup', { button: 0 }); assert.strictEqual(m.sale(), 'tajo', 'clic ' + i); await m.espera(); }
  m.manda('mousemove', { movementX: 5, movementY: 0 }); const g = m.c.mira().giro; m.manda('mousemove', { movementX: 20, movementY: 0 }); assert.ok(m.c.mira().giro < g, 'y se mira');
});
test('con el mouse capturado corta; el clic que lo captura, no', async () => {
  const m = await monta({ captura: true }); m.manda('mousedown', { button: 0 }); m.manda('mouseup', { button: 0 }); assert.strictEqual(m.sale(), '');
  m.manda('mousedown', { button: 0 }); m.manda('mouseup', { button: 0 }); assert.strictEqual(m.sale(), 'tajo');
});
test('al volver de la pausa, W apretada sigue contando y soltada no', async () => {
  const m = await monta({ captura: true }); m.manda('keydown', { code: 'KeyW' }); assert.strictEqual(m.c.lee().az, -1);
  m.pausa(); assert.strictEqual(m.c.lee().az, 0); m.sigue(); assert.strictEqual(m.c.lee().az, -1);
  m.pausa(); m.manda('keyup', { code: 'KeyW' }); m.sigue(); assert.strictEqual(m.c.lee().az, 0);
  m.manda('keydown', { code: 'KeyW' }); m.manda('blur'); m.sigue(); assert.strictEqual(m.c.lee().az, 0, 'perder la ventana suelta todo');
});
