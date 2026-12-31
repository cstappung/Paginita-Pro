/* Los videos verticales de PRO HERO (juegos/hero/js/video/): el guion, que es puro, y que crear uno no pueda guardar
   nada. Dibujar y codificar se prueba en el navegador. */
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs'), path = require('node:path');
const { pathToFileURL } = require('node:url');
const HERO = path.resolve(__dirname, '../../juegos/hero');
const guion = () => import(pathToFileURL(path.join(HERO, 'js/video/guion.js')).href);
const notas = (desde, hasta, paso, x = {}) => { const l = []; for (let t = desde; t < hasta; t += paso) l.push({ time: t, frets: 1, solo: -1, sp: -1, ...x }); return l; };

test('video: la mejor parte es la que más notas trae y parte en una sección', async () => {
  const { mejorTramo } = await guion();
  const secciones = [0, 40, 80, 120].map((time) => ({ time, name: 's' + time }));
  const l = [...notas(0, 80, 1), ...notas(80, 110, 0.2), ...notas(110, 180, 1)];
  assert.equal(mejorTramo({ notas: l, secciones, fin: 180, dur: 30 }), 80);
  // con las mismas notas, gana el solo
  assert.equal(mejorTramo({ notas: [...notas(0, 120, 0.5), ...notas(120, 160, 0.5, { solo: 0 })], secciones, fin: 180, dur: 30 }), 120);
  // nunca propone una sección donde el tramo no cabe, ni se cae sin secciones o sin notas
  assert.ok(mejorTramo({ notas: notas(100, 180, 0.2), secciones, fin: 180, dur: 90 }) <= 90);
  assert.ok(mejorTramo({ notas: l, fin: 180, dur: 30 }) >= 76);
  assert.equal(mejorTramo({ notas: [], secciones, fin: 180, dur: 30 }), 0);
  assert.equal(mejorTramo({ notas: l, secciones, fin: 180, dur: 0 }), 0);
});

test('video: el tramo dura lo pedido, no se pasa del final y la completa la muestra entera', async () => {
  const { guion: g, CIERRE, cierreEn, volumen, DURACIONES } = await guion();
  for (const dur of DURACIONES) for (const desde of [0, 50, 170]) {
    const x = g({ desde, dur, fin: 180 });
    if (dur) assert.equal(x.total, dur);
    assert.ok(x.ini + x.total <= 180 + 1.2 + CIERRE + 1e-9, `${dur} desde ${desde}`);
    assert.equal(cierreEn(x, 0), 0);
    assert.equal(cierreEn(x, x.total), 1);
    // el volumen va hacia adelante y termina en silencio
    const v = volumen(x);
    assert.ok(v.every(([t], i) => !i || t > v[i - 1][0]), JSON.stringify(v));
    assert.equal(v.at(-1)[1], 0);
  }
  const todo = g({ desde: 50, dur: 0, fin: 180 });
  assert.ok(todo.intro && todo.ini < 0 && todo.ini + todo.total - CIERRE >= 180, 'la última nota se ve antes del cierre');
  assert.ok(g({ desde: 0, dur: 90, fin: 40 }).total < 90, 'una canción corta no deja segundos vacíos');
});

test('video: el nombre del archivo es limpio', async () => {
  const { nombreArchivo } = await guion();
  assert.equal(nombreArchivo('Los Ángeles / Ñu', '¡Qué "Canción"!'), 'pro-hero-los-angeles-nu-que-cancion.mp4');
  assert.equal(nombreArchivo('', '日本'), 'pro-hero.mp4');
});

test('video: crear uno no le manda nada a la página (ni puntaje, ni monedas)', () => {
  const fs_ = ['js/ui/video.js', ...fs.readdirSync(path.join(HERO, 'js/video')).map((f) => 'js/video/' + f)];
  for (const f of fs_) {
    const s = fs.readFileSync(path.join(HERO, f), 'utf8');
    assert.doesNotMatch(s, /sitio\.envia|mandaResultado|onSessionFinish|puente\.js/, f);
  }
  // el jugador del video es siempre el bot: la prueba que verifica un récord no existe para él
  assert.match(fs.readFileSync(path.join(HERO, 'js/video/sesion.js'), 'utf8'), /bot: true/);
});

test('video: el botón queda escondido para quien no es administrador', () => {
  const css = fs.readFileSync(path.join(HERO, 'css/style.css'), 'utf8');
  // `.menu-btn { display: flex }` le gana al atributo hidden: sin esta regla lo veía todo el mundo
  assert.match(css, /\.menu-btn\[hidden\] \{ display: none; \}/);
  assert.match(fs.readFileSync(path.join(HERO, 'js/main.js'), 'utf8'), /videoBtn\.hidden = !sitio\.admin/);
});
