// El ajuste a la pantalla (juegos/club/ajuste.js): la pantalla completa de las
// salas y la común del Solo Club escalan el juego hasta que quepa en el alto.
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');
const A = require('../../juegos/club/ajuste.js');

const lim = { zMax: 1.6, anchoLleno: 1366, anchoMin: 546 };
// Un juego simulado: alto(z, w) en pantalla con zoom z y max-width w (CSS px de la ventana).
function corre(alto, libre, limites = lim) {
  const e = { modo: 'zoom', med: [], pasos: 0 };
  let modo = 'zoom', x = 1;
  for (let i = 0; i < 12; i++) {
    const z = modo === 'zoom' ? x : 1, w = modo === 'ancho' ? x : limites.anchoLleno;
    const h = alto(z, w);
    const r = A.siguiente(e, { x, s: libre - h, h }, limites);
    if (r.fin) return { modo, x, s: libre - h, pasos: i };
    modo = r.modo; x = r.x;
  }
  throw new Error('no terminó');
}

test('una mesa de alto fijo que se sale se achica con zoom hasta caber', () => {
  const r = corre(z => 940 * z, 700);
  assert.strictEqual(r.modo, 'zoom');
  assert.ok(r.s >= -2 && r.s <= 24, 'cabe sin hueco: ' + r.s);
  assert.ok(r.x < 0.76 && r.x > 0.7, r.x);
});

test('con barras de alto fijo (no todo escala) también converge', () => {
  const r = corre(z => 120 + 820 * z, 700);
  assert.ok(r.s >= -2 && r.s <= 24, r.s);
});

test('un tablero chico en un monitor grande crece, sin pasar del zoom máximo', () => {
  const r = corre(z => 400 * z, 1000, { ...lim, zMax: A.zoomMaximo(1920) });
  assert.strictEqual(r.x, 1.6);
  const r2 = corre(z => 700 * z, 1000, { ...lim, zMax: 1.6 });
  assert.ok(r2.s >= -2 && r2.s <= 24 && r2.x > 1.3, JSON.stringify(r2));
});

test('un juego que crece con el ancho (el zoom no lo mueve) se angosta con max-width', () => {
  const r = corre((z, w) => 60 + w * 0.8, 700);
  assert.strictEqual(r.modo, 'ancho');
  assert.ok(r.s >= -2 && r.s <= 24, r.s);
  assert.ok(r.x >= lim.anchoMin && r.x < 1366, r.x);
});

test('si ni al mínimo cabe, se queda en el mínimo (y queda el scroll)', () => {
  const r = corre(z => 3000 * z, 390);
  assert.strictEqual(r.x, A.Z_MIN);
});

test('lo que ya cabe no se toca', () => {
  const r = corre(z => 690 * z, 700);
  assert.strictEqual(r.x, 1);
  assert.strictEqual(r.pasos, 0);
});

test('en una pantalla chica (celular) nunca crece', () => {
  assert.strictEqual(A.zoomMaximo(390), 1);
  assert.strictEqual(A.zoomMaximo(844), 1);
  assert.ok(A.zoomMaximo(1366) > 1);
  assert.strictEqual(A.anchoMinimo(300), 300);
  assert.strictEqual(A.anchoMinimo(390), 320);
});

test('la sala y el Club usan el mismo motor, y los juegos con pantalla completa propia no llevan el ⛶ común', () => {
  const sala = fs.readFileSync(path.join(__dirname, '../src/juegos/ajuste-pantalla.js'), 'utf8');
  assert.match(sala, /from "\.\.\/\.\.\/\.\.\/juegos\/club\/ajuste\.js"/);
  const con = fs.readFileSync(path.join(__dirname, '../../juegos/club/conexion.js'), 'utf8');
  assert.match(con, /'ajuste\.js'/);
  const propio = /PLENO_PROPIO=\/(.*)\/;/.exec(con)[1];
  for (const g of ['tetris', 'metrorush', 'protiles', 'prodefender', 'snake', 'tulones']) {
    const dir = path.join(__dirname, '../../juegos/club', g);
    const js = fs.readdirSync(dir, { recursive: true }).filter(f => String(f).endsWith('.js')).map(f => fs.readFileSync(path.join(dir, String(f)), 'utf8')).join('\n');
    assert.match(js, /requestFullscreen/, g + ' tiene su propio ⛶');
    assert.ok(propio.includes(g), g + ' está en PLENO_PROPIO');
  }
});

test('el chat general se esconde también en la pantalla completa común del Club', () => {
  const html = fs.readFileSync(path.join(__dirname, '../../juegos.html'), 'utf8');
  assert.match(html, /html:is\([^)]*\.jg-club-pleno[^)]*\) :is\(\.jg-cg-fab/);
});
