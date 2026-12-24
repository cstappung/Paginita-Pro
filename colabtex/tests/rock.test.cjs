/* Batalla de Rock (el fondo de PRO HERO, a prueba): el catálogo y sus cajas
   (juegos/hero/js/rock/catalogo.js), la caja derivada (src/juegos/rock-datos.js),
   su cobro en la economía (monedas.js) y su venta en el mercado. */
const { test } = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const esbuild = require('esbuild');

const r = esbuild.buildSync({
  stdin: { contents: `export * from './juegos/rock-datos.js'; export { economia, monedasDe, rocasDe, leeCopia } from './juegos/monedas.js'; export { ofertasMercado, filtra, intercambiables, juegosMercado } from './juegos/mercado-datos.js'; export * as CAT from '../../juegos/hero/js/rock/catalogo.js';`, resolveDir: path.join(__dirname, '..', 'src'), loader: 'js' },
  bundle: true, write: false, format: 'cjs', platform: 'node', target: 'node20', logLevel: 'silent'
});
const M = { exports: {} };
new Function('module', 'exports', 'require', r.outputFiles[0].text)(M, M.exports, require);
const X = M.exports, C = X.CAT;

const T = 1791700000000, A = 'rockero01', B = 'compra001';
/* `n` monedas de ajuste para cada cuenta y las cajas de A */
function datos(cajas, n = 5000) {
  return { ranks: {}, solo: {}, logros: {}, diario: {}, cartas: {}, mercado: { o: {}, t: {} }, clubJugadas: {}, podios: {}, tienda: {}, mascotas: {}, completo: true,
    ajustes: { [A]: { a: { n, m: 'x', por: 'admin', at: T - 1 } }, [B]: { a: { n, m: 'x', por: 'admin', at: T - 1 } } },
    rock: { c: { [A]: cajas } } };
}

test('las cajas traen todo el catálogo (menos «nada») y nada más, una vez cada cosa', () => {
  const vistos = new Set();
  for (const p of C.POOL) {
    const k = p.b + ':' + p.k + ':' + p.t;
    assert.ok(!vistos.has(k), 'repetido ' + k);
    vistos.add(k);
    assert.ok(C.invItem(p.b, p.k, p.t), 'no existe ' + k);
  }
  const ini = new Set(C.iniciales().map(C.invId));
  for (const b of ['m', 'f']) for (const k in C.INV_CATS) for (const it of C.ED_CAT[b][k] || []) {
    if (C.esNada(it[0])) continue;
    // de la cara y el pelo, lo inicial no sale en cajas
    if (C.INV_CATS[k].cara && ini.has(C.invId(C.invVar(b, k, { type: it[0] })))) { assert.ok(!vistos.has(b + ':' + k + ':' + it[0]), 'inicial en POOL: ' + it[0]); continue; }
    assert.ok(vistos.has(b + ':' + k + ':' + it[0]), 'falta en POOL (se agrega al final): ' + b + ':' + k + ':' + it[0]);
  }
  assert.ok(C.POOL.some(p => p.leg) && C.POOL.some(p => !p.leg));
});

test('una caja se deriva igual en todos lados, del cuerpo pedido, y 1 de cada 10 es legendaria', () => {
  assert.deepEqual(X.cajaRock(A, '-Ncaja0001', T, 'f'), X.cajaRock(A, '-Ncaja0001', T, 'f'));
  let leg = 0;
  for (let i = 0; i < 4000; i++) {
    const v = X.cajaRock(A, 'k' + String(i).padStart(9, '0'), T + i, i % 2 ? 'f' : 'm');
    assert.equal(v.b, i % 2 ? 'f' : 'm');
    assert.ok(C.invItem(v.b, v.k, v.t));
    for (const c of Object.values(v.c)) assert.ok(Number.isInteger(c) && c >= 0 && c <= 0xffffff);
    if (v.leg) {
      leg++;
      // un legendario de antes de CORTE_CAJAS_3 trae sus colores de fábrica
      const fab = C.invItem(v.b, v.k, v.t)[2];
      for (const [f, c] of Object.entries(fab)) if (C.INV_CATS[v.k].cols.includes(f)) assert.equal(v.c[f], c);
    }
  }
  assert.ok(leg > 300 && leg < 500, 'legendarias: ' + leg);
});

test('la caja cobra 500, deja una copia rk: de la cuenta y solo vale bien escrita', () => {
  const d = datos({ '-Ncaja0001': { at: T, p: 500, b: 'm' }, '-Ncaja0002': { at: T + 1, p: 50, b: 'm' }, '-Ncaja0003': { at: T + 2, p: 500, b: 'x' } });
  const e = X.economia(d), m = X.monedasDe(A, d);
  assert.equal(m.gastadas, 500);
  const mias = X.rocasDe(A, d);
  assert.equal(mias.length + (e.usuarios[A].cajasRock[0].dup ? 1 : 0), 1);
  assert.equal(e.usuarios[A].cajasRock.length, 1, 'las mal escritas no existen');
  if (mias.length) {
    assert.equal(mias[0].c, 'rk:' + A + '~-Ncaja0001');
    assert.deepEqual(X.leeCopia(mias[0].c), { tipo: 'rock', o: A, k: '-Ncaja0001' });
    assert.deepEqual({ b: mias[0].b, k: mias[0].k, t: mias[0].t, c: mias[0].colores }, (({ b, k, t, c }) => ({ b, k, t, c }))(X.cajaRock(A, '-Ncaja0001', T, 'm')));
  }
});

test('una caja repetida exacta devuelve monedas y no deja copia', () => {
  // busca dos claves que traigan la misma pieza con los mismos colores
  const vistas = new Map();
  let par = null;
  for (let i = 0; i < 20000 && !par; i++) {
    const k = 'k' + String(i).padStart(9, '0'), v = X.cajaRock(A, k, T + i, 'm');
    if (X.repetidaRock(v, [])) continue;   // igual a algo inicial
    const id = C.invId(v);
    if (vistas.has(id)) par = [vistas.get(id), [k, T + i, v]]; else vistas.set(id, [k, T + i, v]);
  }
  assert.ok(par, 'hay repetidas');
  const [[k1, t1], [k2, t2, v]] = par;
  const d = datos({ [k1]: { at: t1, p: 500, b: 'm' }, [k2]: { at: t2, p: 500, b: 'm' } });
  const m = X.monedasDe(A, d), cajas = X.economia(d).usuarios[A].cajasRock;
  assert.equal(X.rocasDe(A, d).length, 1);
  assert.equal(cajas[1].dup, true);
  assert.equal(m.premios, X.reembolsoRock(v));
  assert.equal(m.saldo, 5000 - 1000 + X.reembolsoRock(v));
});

test('sin saldo la caja no vale y la cuenta queda parada', () => {
  const d = datos({ '-Ncaja0001': { at: T, p: 500, b: 'f' } }, 100);
  assert.equal(X.rocasDe(A, d).length, 0);
  assert.equal(X.monedasDe(A, d).parada, true);
});

test('una pieza se vende en el mercado y la ve todo el mundo (solo un admin si vuelve a estar a prueba)', () => {
  const d = datos({ '-Ncaja0001': { at: T, p: 500, b: 'f' } });
  const c = 'rk:' + A + '~-Ncaja0001';
  if (!X.rocasDe(A, d).length) return;   // salió repetida de algo inicial: no hay copia que vender
  // la economía se recuerda por objeto (monedas.js): cada cambio, un objeto nuevo, como en la página
  d.mercado.o['-Nofrock001'] = { u: A, c, p: 700, at: T + 10 };
  let d2 = Object.assign({}, d);
  X.fijaVeRock(false);
  assert.equal(X.ROCK_SOLO_ADMIN, false, 'abierto a todos');
  assert.equal(X.ofertasMercado(d2, B, {}).length, 1, 'sin ser admin también se ve');
  assert.ok(X.juegosMercado().some(([k]) => k === 'rock'));
  X.fijaVeRock(true);
  const of = X.ofertasMercado(d2, B, {});
  assert.equal(of.length, 1);
  assert.equal(of[0].tipo, 'rock');
  assert.equal(of[0].juego, 'rock');
  assert.ok(of[0].colores.every(x => /^#[0-9a-f]{6}$/.test(x)));
  assert.equal(X.filtra(of, { juego: 'rock' }).length, 1);
  assert.equal(X.filtra(of, { juego: 'mascotas' }).length, 0);
  assert.ok(X.juegosMercado().some(([k]) => k === 'rock'));
  // comprada, pasa a ser de B
  d.mercado.o['-Nofrock001'].v = { u: B, at: T + 20 };
  d2 = Object.assign({}, d);
  assert.equal(X.rocasDe(B, d2).length, 1);
  assert.equal(X.rocasDe(A, d2).length, 0);
  assert.equal(X.monedasDe(A, d2).cobradas, 700);
  X.fijaVeRock(false);
});

test('un rockero ajeno se limpia entero y solo se ve con lo que su dueño tiene', () => {
  const sucio = { body: 'f', name: '<img src=x onerror=alert(1)>'.repeat(3), ui: 'red;}', skin: 'rojo', face: { eyes: -5, eyeStyle: 'galaxia', hack: 1 },
    top: { type: 'diamante', color: 0x123456 }, guitar: { type: 'noexiste' }, tattoos: [{ design: 'rosa', spot: 'cuello', color: 0x111111 }, { design: 'x', spot: 'y' }], extra: { a: 1 } };
  const L = X.limpiaLook(JSON.stringify(sucio));
  assert.equal(L.name.length, 24);
  assert.equal(L.ui, C.defaultLook('f').ui);
  assert.equal(L.skin, C.defaultLook('f').skin);
  assert.equal(L.face.hack, undefined);
  assert.equal(L.extra, undefined);
  assert.equal(L.guitar.type, C.defaultLook('f').guitar.type);
  assert.equal(L.tattoos.length, 1);
  assert.equal(X.limpiaLook('no es json'), null);
  // el corsé de diamantes (legendario) no lo tiene: se ve con lo de fábrica
  const V = X.lookVisible(JSON.stringify(sucio), []);
  assert.equal(V.top.type, C.defaultLook('f').top.type);
  // con la pieza en el inventario, se ve (con los colores de su variante)
  const mia = { b: 'f', k: 'top', t: 'diamante', c: { color: 0xc8c0f0 } };
  assert.equal(X.lookVisible(JSON.stringify(sucio), [mia]).top.type, 'diamante');
  assert.equal(X.lookVisible(JSON.stringify(sucio), [mia]).top.color, 0xc8c0f0);
});

test('lo inicial lo tiene todo el mundo: los rockeros de fábrica se ven tal cual', () => {
  for (const k of ['violeta', 'rex', 'kid']) {
    const L = C.sanitizeLook(C.ROCKERS[k]), V = C.lookPosible(JSON.parse(JSON.stringify(L)), []);
    for (const cat in C.INV_CATS) if (L[cat] && !C.INV_CATS[cat].cara) assert.deepEqual(V[cat], L[cat], k + ' ' + cat);
  }
});

test('la cara y el pelo salen en cajas: de partida solo lo del rockero por defecto (y «nada»)', () => {
  const ini = C.iniciales().filter(v => C.INV_CATS[v.k].cara).map(v => v.b + ':' + v.k + ':' + v.t).sort();
  assert.deepEqual(ini, ['f:eyeStyle:brillo', 'f:hair:longF', 'f:mkStyle:natural', 'f:tatDesign:estrellas', 'm:beard:stubble', 'm:eyeStyle:clasico', 'm:hair:long', 'm:tatDesign:calavera']);
  // un rockero con cosas que no tiene: vuelve a lo de partida, o a «nada» si la categoría lo admite
  const L = C.sanitizeLook(C.defaultLook('m'));
  Object.assign(L.face, { eyeStyle: 'rayo', mkStyle: 'corpse' }); L.hair.style = 'mohawk'; L.beard.type = 'goatee';
  L.tattoos = [{ design: 'calavera', spot: 'pecho', color: 0 }, { design: 'dragon', spot: 'espalda', color: 0 }];
  const V = C.lookPosible(JSON.parse(JSON.stringify(L)), []);
  assert.deepEqual([V.face.eyeStyle, V.face.mkStyle, V.hair.style, V.beard.type, V.tattoos.map(t => t.design)], ['clasico', 'ninguno', 'long', 'none', ['calavera']]);
  // con la pieza propia (de una caja) se queda
  const mias = [{ b: 'm', k: 'hair', t: 'mohawk', c: {} }, { b: 'm', k: 'eyeStyle', t: 'rayo', c: {} }, { b: 'm', k: 'tatDesign', t: 'dragon', c: {} }];
  const W = C.lookPosible(JSON.parse(JSON.stringify(L)), mias);
  assert.deepEqual([W.face.eyeStyle, W.hair.style, W.tattoos.length], ['rayo', 'mohawk', 2]);
});

test('las cajas de antes del corte traen lo mismo que cuando se abrieron', () => {
  assert.equal(C.POOL.slice(0, C.POOL_1).some(p => C.INV_CATS[p.k].cara), false);
  assert.ok(C.POOL.length > C.POOL_1);
  let cara = 0;
  for (let i = 0; i < 3000; i++) {
    const k = 'k' + String(i).padStart(9, '0'), b = i % 2 ? 'f' : 'm';
    const antes = X.cajaRock(A, k, C.CORTE_CAJAS_2 - 1 - i, b);
    assert.ok(!C.INV_CATS[antes.k].cara, 'antes del corte no hay cara ni pelo');
    if (C.INV_CATS[X.cajaRock(A, k, C.CORTE_CAJAS_2 + i, b).k].cara) cara++;
  }
  assert.ok(cara > 600, 'después del corte salen peinados, pupilas…: ' + cara);
});

test('la canción de verdad: descansos sin notas, el cursor y el humor del acierto', async () => {
  const { pathToFileURL } = require('node:url');
  const R = await import(pathToFileURL(path.join(__dirname, '../../juegos/hero/js/rock/ritmo.js')).href);
  // notas en 2 s, 3 s y 3.5 s (sostenida hasta 5 s), y después en 12 s
  const notas = [{ time: 2 }, { time: 3 }, { time: 3.5, endTime: 5 }, { time: 12 }];
  const d = R.descansos(notas, { min: 3, antes: 0.8, despues: 0.5, fin: 20 });
  assert.deepEqual(d, [[-Infinity, 1.2], [5.5, 11.2], [12.5, Infinity]]);
  const cur = { i: 0 };
  assert.equal(R.enDescanso(d, 0, cur), true, 'la entrada');
  assert.equal(R.enDescanso(d, 4, cur), false, 'tocando (el sostenido cuenta)');
  assert.equal(R.enDescanso(d, 8, cur), true, 'el hueco');
  assert.equal(R.enDescanso(d, 11.5, cur), false, 'se prepara antes de la siguiente');
  assert.equal(R.enDescanso(d, 15, cur), true, 'el final');
  assert.equal(R.enDescanso(d, 4, cur), false, 'y si la canción vuelve atrás, el cursor también');
  assert.deepEqual(R.descansos([], {}), [[-Infinity, Infinity]], 'sin notas, siempre descansa');
  // humor: 95 % o más es euforia, 72 % indiferencia, por debajo del 50 % el público se aburre
  const m = (pares) => pares.map(([t, h, f]) => ({ t, h, m: f }));
  assert.equal(R.humorDe(m([[0, 0, 0], [5, 40, 0]]), 5), 1);
  assert.ok(Math.abs(R.humorDe(m([[0, 0, 0], [5, 36, 14]]), 5)) < 0.01);
  assert.equal(R.humorDe(m([[0, 0, 0], [5, 10, 20]]), 5), -1);
  assert.equal(R.humorDe(m([[0, 0, 0], [5, 2, 1]]), 5), null, 'con muy pocas notas no dice nada');
  assert.equal(R.humorDe(m([[0, 0, 50], [3, 10, 50], [8, 40, 50]]), 8), 1, 'solo mira los últimos segundos');
});

test('desde CORTE_CAJAS_3 los legendarios salen con colores al azar; las cajas de antes no cambian', () => {
  let distintos = 0, legs = 0;
  for (let i = 0; i < 6000 && legs < 120; i++) {
    const b = i % 2 ? 'f' : 'm';
    // el mismo azar a un lado y otro del corte (la caja de verdad lo saca de la hora, que aquí es la que cambia)
    const azar = () => { let x = (i * 2654435761) >>> 0 || 1; return { entero: n => ((x = (x * 1103515245 + 12345) >>> 0) % n) }; };
    const antes = C.abreCaja(b, azar(), C.CORTE_CAJAS_3 - 1), despues = C.abreCaja(b, azar(), C.CORTE_CAJAS_3);
    assert.deepEqual([despues.k, despues.t, despues.leg], [antes.k, antes.t, antes.leg], 'la misma pieza');
    if (!antes.leg || !C.INV_CATS[antes.k].cols.length) continue;
    legs++;
    const fab = C.invItem(antes.b, antes.k, antes.t)[2];
    for (const [f, c] of Object.entries(fab)) if (C.INV_CATS[antes.k].cols.includes(f)) assert.equal(antes.c[f], c, 'antes, de fábrica');
    if (JSON.stringify(despues.c) !== JSON.stringify(antes.c)) distintos++;
  }
  assert.ok(legs > 30 && distintos > legs / 2, `legendarios con colores propios: ${distintos}/${legs}`);
});

test('la Synyster sale solo en las cajas desde CORTE_CAJAS_4; las de antes no cambian', () => {
  assert.equal(C.POOL.slice(0, C.POOL_2).some(p => p.t === 'synyster'), false);
  assert.deepEqual(C.POOL.slice(C.POOL_2).map(p => p.b + ':' + p.k + ':' + p.t + ':' + p.leg), ['m:guitar:synyster:false', 'f:guitar:synyster:false']);
  assert.ok(C.CORTE_CAJAS_4 > C.CORTE_CAJAS_3);
  let syn = 0;
  for (let i = 0; i < 6000; i++) {
    const k = 'k' + String(i).padStart(9, '0'), b = i % 2 ? 'f' : 'm';
    assert.notEqual(X.cajaRock(A, k, C.CORTE_CAJAS_4 - 1 - i, b).t, 'synyster', 'antes del corte no sale');
    if (X.cajaRock(A, k, C.CORTE_CAJAS_4 + i, b).t === 'synyster') syn++;
  }
  assert.ok(syn > 20, 'después del corte sí sale: ' + syn);
});

test('el escenario arde con cómo vas: ritmo de estrellas, racha y Star Power', async () => {
  const { pathToFileURL } = require('node:url');
  const R = await import(pathToFileURL(path.join(__dirname, '../../juegos/hero/js/rock/ritmo.js')).href);
  // estrellas con decimales, con los umbrales del motor
  assert.equal(R.estrellasDe(0), 0);
  assert.equal(R.estrellasDe(0.77), 3);
  assert.ok(Math.abs(R.estrellasDe((1.85 + 3.08) / 2) - 4.5) < 1e-9);
  assert.equal(R.estrellasDe(9), 6);
  const motor = (o) => ({ score: 0, baseScore: 10000, totalNotes: 200, hitCount: 100, missCount: 0, combo: 0, spActive: false, ...o });
  assert.equal(R.fuegoDe(null), 0);
  assert.equal(R.fuegoDe(motor({ score: 0.77 * 5000 })), 0, '3 estrellas sin racha no prenden nada');
  // la mitad de la canción jugada: el ritmo se mide contra lo que ya pasó, no contra la canción entera
  assert.ok(Math.abs(R.fuegoDe(motor({ score: 3.08 * 5000 })) - 0.55 * 0.8) < 1e-9, '5 estrellas de ritmo');
  assert.equal(R.fuegoDe(motor({ score: 9 * 5000, combo: 500, spActive: true })), 1, 'tope');
  assert.ok(Math.abs(R.fuegoDe(motor({ combo: 60 })) - 0.45 * 0.5) < 1e-9, 'la racha sola');
  assert.equal(R.fuegoDe(motor({ score: 5 * 5000, hitCount: 5, combo: 0 })), 0, 'con menos de 12 notas no hay ritmo que medir');
  assert.ok(R.fuegoDe(motor({ combo: 60, spActive: true })) > R.fuegoDe(motor({ combo: 60 })), 'el Star Power suma');
});

test('la música analizada: energía por banda, los golpes del bombo y la fuerza del tramo', async () => {
  const { pathToFileURL } = require('node:url');
  const R = await import(pathToFileURL(path.join(__dirname, '../../juegos/hero/js/rock/ritmo.js')).href);
  // 12 s: un bombo cada medio segundo en los graves, suave los primeros 6 s y fuerte después; medios y agudos parejos
  const sr = 8000, N = sr * 12, g = new Float32Array(N), m = new Float32Array(N), a = new Float32Array(N);
  for (let i = 0; i < N; i++) {
    const t = i / sr, ph = t % 0.5;
    g[i] = Math.sin(2 * Math.PI * 60 * t) * Math.exp(-ph * 12) * (t >= 6 ? 1 : 0.25);
    m[i] = 0.05 * Math.sin(2 * Math.PI * 700 * t); a[i] = 0.02 * Math.sin(2 * Math.PI * 3500 * t);
  }
  const M = R.analizaMusica([g, m, a], sr, 60);
  assert.equal(M.fps, 60); assert.equal(M.n, 720);
  for (const k of ['g', 'm', 'a', 'gg', 'gm', 'ga', 'f']) { assert.ok(M[k] instanceof Uint8Array, k); assert.equal(M[k].length, 720, k); }
  // cada bombo fuerte es un golpe, y caen donde está el bombo (cada 30 cuadros)
  const golpes = []; for (let i = 1; i < M.n; i++) if (M.gg[i] > 150 && M.gg[i - 1] <= 150) golpes.push(i);
  assert.deepEqual(golpes, [360, 390, 420, 450, 480, 510, 540, 570, 600, 630, 660, 690]);
  // los graves laten: justo después del golpe mucho más fuerte que antes del siguiente
  assert.ok(M.g[421] > 3 * M.g[448], `${M.g[421]} vs ${M.g[448]}`);
  // la fuerza del tramo: baja en la parte suave, alta en la fuerte
  assert.ok(M.f[120] < 60 && M.f[600] > 200, `${M.f[120]} / ${M.f[600]}`);
  // silencio: no se rompe (todo cero)
  const Z = R.analizaMusica([new Float32Array(800), new Float32Array(800), new Float32Array(800)], 8000, 60);
  assert.equal(Z.n, 6); assert.equal(Math.max(...Z.g, ...Z.gg, ...Z.f), 0);
});

test('el worker del fondo recibe cada pulso como pulso (con el segundo de la canción y el fuego)', async () => {
  const { pathToFileURL } = require('node:url');
  // lo mínimo del navegador para sitio/rock.js: un Worker falso que guarda lo que la página le manda
  const enviados = [];
  let trabajador = null;
  class WorkerFalso {
    constructor() { trabajador = this; }
    postMessage(d) { enviados.push(d); if (d.t === 'lienzo') setTimeout(() => this.onmessage({ data: { t: 'listo' } }), 0); }
    terminate() {}
  }
  const lienzo = () => ({ className: '', clientWidth: 800, clientHeight: 450, transferControlToOffscreen: () => ({}), remove() {} });
  class Canvas {}
  Canvas.prototype.transferControlToOffscreen = () => ({});
  const G = globalThis, antes = {};
  const falsos = {
    location: { search: '', origin: 'http://x' }, window: { addEventListener() {}, removeEventListener() {} }, addEventListener() {}, Worker: WorkerFalso, OffscreenCanvas: class {}, HTMLCanvasElement: Canvas,
    ResizeObserver: class { observe() {} }, devicePixelRatio: 1, innerWidth: 800, innerHeight: 450,
    matchMedia: () => ({ matches: false }), screen: { width: 1920, height: 1080 },
    localStorage: { getItem: () => null, setItem() {}, removeItem() {} },
    document: { createElement: lienzo, addEventListener() {}, hidden: false, documentElement: { classList: { add() {}, remove() {}, toggle() {} } } },
  };
  falsos.window.parent = falsos.window;
  for (const [k, v] of Object.entries(falsos)) { antes[k] = Object.getOwnPropertyDescriptor(G, k); Object.defineProperty(G, k, { value: v, configurable: true, writable: true }); }
  try {
    const { cargaFondo } = await import(pathToFileURL(path.join(__dirname, '../../juegos/hero/js/sitio/rock.js')).href);
    const rock = await cargaFondo();
    assert.ok(trabajador, 'usó el worker');
    rock.pulso({ beats: 12, animo: 0.2, humor: 0.1, hype: 0.3, dtJuego: 0.016, toca: [true], solo: false, confs: null, golpes: [[0, 1, 0, 0]], seg: 5.25, fuego: [0.7] });
    const p = enviados[enviados.length - 1];
    assert.equal(p.t, 'pulso', 'el tipo del mensaje no lo pisa ningún campo del pulso');
    assert.equal(p.seg, 5.25); assert.deepEqual(p.fuego, [0.7]); assert.equal(p.beats, 12); assert.deepEqual(p.golpes, [[0, 1, 0, 0]]);
    rock.musica({ fps: 60, n: 1 });
    assert.equal(enviados[enviados.length - 1].t, 'musica');
    // reiniciar rápido: el «preparado» de la vuelta anterior no da por lista a la nueva
    let lista = false;
    rock.enVivo({ yo: {} });
    const n1 = enviados[enviados.length - 1].n;
    rock.enVivo({ yo: {} }).then(() => { lista = true; });
    const n2 = enviados[enviados.length - 1].n;
    assert.notEqual(n1, n2);
    trabajador.onmessage({ data: { t: 'preparado', n: n1 } }); await new Promise((ok) => setTimeout(ok, 0));
    assert.equal(lista, false);
    trabajador.onmessage({ data: { t: 'preparado', n: n2 } }); await new Promise((ok) => setTimeout(ok, 0));
    assert.equal(lista, true);
  } finally {
    for (const [k, d] of Object.entries(antes)) { if (d) Object.defineProperty(G, k, d); else delete G[k]; }
  }
});

test('el escenario se compila para donde se dibuja y los textos no se redibujan en cada cuadro', () => {
  const s = require('node:fs').readFileSync(path.join(__dirname, '../../juegos/hero/js/rock/escena.js'), 'utf8');
  // three arma cada shader según el destino: sin el del postproceso puesto, todo se compilaba dos veces
  assert.equal([...s.matchAll(/renderer\.compile(Async)?\(/g)].length, 1, 'se compila solo desde compila()');
  assert.match(s, /renderer\.setRenderTarget\(composer\.renderTarget1\);\s*let p; try \{ p = renderer\.compileAsync/);
  const i = s.indexOf('function drawOverlay('), fin = s.indexOf('let VPW = 0', i);
  assert.ok(i > 0 && fin > i);
  assert.doesNotMatch(s.slice(i, fin), /strokeText|fillText|needsUpdate/);
});

test('el escenario: cada plano que se sortea existe y los módulos de la escena están en los dos mapas', () => {
  const fs = require('node:fs'), dir = path.join(__dirname, '../../juegos/hero');
  const s = fs.readFileSync(path.join(dir, 'js/rock/escena.js'), 'utf8');
  const bloque = (a) => { const i = s.indexOf(a); assert.ok(i > 0, a); return s.slice(i, s.indexOf('\n};', i)); };
  const extra = (() => { const i = s.indexOf('Object.assign(SHOTS, {'); return s.slice(i, s.indexOf('\n});', i)); })();
  const planos = new Set([...(bloque('const SHOTS = {') + extra).matchAll(/^ {2}(\w+): (?:u|\(u, r\)) =>/gm)].map((m) => m[1]));
  const usados = [...bloque('const SHOT_SETS = {').matchAll(/'(\w+)'/g)].map((m) => m[1]);
  assert.ok(usados.length > 20);
  for (const n of [...usados, ...[...s.matchAll(/this\.cut\('(\w+)'/g)].map((m) => m[1])]) assert.ok(planos.has(n), `plano «${n}»`);
  for (const f of ['index.html', 'rock-visor.html']) {
    const html = fs.readFileSync(path.join(dir, f), 'utf8');
    for (const [, m] of s.matchAll(/from '\.\/(\w+\.js)'/g)) assert.ok(html.includes(`./js/rock/${m}?v=`), `${m} en ${f}`);
  }
});

test('la ropa: cada prenda pide una tela que existe, y los zapatos y guitarras salen sanos y livianos', async () => {
  const fs = require('node:fs'), { pathToFileURL } = require('node:url'), dir = path.join(__dirname, '../../juegos/hero/js/rock');
  const s = fs.readFileSync(path.join(dir, 'escena.js'), 'utf8'), t = fs.readFileSync(path.join(dir, 'tela.js'), 'utf8');
  const telas = new Set([...t.slice(t.indexOf('export const TELA'), t.indexOf('};')).matchAll(/(\w+): \d+/g)].map((m) => m[1]));
  const usadas = [...s.matchAll(/tela: '(\w+)'/g)].map((m) => m[1]);
  assert.ok(telas.size > 10 && usadas.length > 10);
  for (const x of usadas) assert.ok(telas.has(x), `tela «${x}»`);
  const O = await import(pathToFileURL(path.join(dir, 'objetos.js')).href);
  const sana = (partes, tope, que) => {
    let n = 0;
    for (const k in partes) if (partes[k]) { const g = partes[k]; n += (g.index ? g.index.count : g.attributes.position.count) / 3; assert.ok(g.attributes.position.array.every(Number.isFinite), `${que}: ${k}`); }
    assert.ok(n > 100 && n < tope, `${que}: ${n} triángulos`);
  };
  for (const [kind, tipo] of [['boot', 'boot'], ['boot', 'chelsea'], ['sneaker', 'sneaker'], ['sneaker', 'hightops'], ['platform', 'platform'], ['platform', 'tallboots']]) for (const lado of [1, -1]) sana(O.zapato(kind, tipo, lado), 14000, tipo);
  sana(O.mastil((f) => 0.9 - 0.9 * (1 - 2 ** (-f / 12)), 'punto'), 6000, 'mástil');
});

test('las manos: la palma y los dedos caen en la misma piel, y cada punto sabe a qué huesos sigue', async () => {
  const { pathToFileURL } = require('node:url');
  const { creaMano } = await import(pathToFileURL(path.join(__dirname, '../../juegos/hero/js/rock/mano.js')).href);
  for (const lado of [1, -1]) for (const fem of [false, true]) {
    const m = creaMano(lado, 1, fem);
    assert.equal(m.D.length, 5);
    const revisa = (p, k, que) => {
      const f = m.funde(...p, k), peso = f.w.mano + f.w.dedos.reduce((a, d) => a + d[2], 0);
      assert.ok([...f.p, ...f.n, f.costura].every(Number.isFinite), que);
      assert.ok(Math.abs(peso - 1) < 0.02, `${que}: los pesos suman ${peso}`);
      assert.ok(Math.hypot(...f.p.map((v, i) => v - p[i])) < 0.03, `${que}: el punto se fue lejos`);
    };
    for (let k = 0; k < 5; k++) {
      const filas = m.filas(k);
      for (let i = 1; i < filas.length; i++) assert.ok(filas[i] > filas[i - 1], `dedo ${k}: filas en orden`);
      for (const d of filas) for (let a = 0; a < 6; a++) revisa(m.punto(k, d, a * Math.PI / 3), k, `dedo ${k}`);
      const u = m.una(k); assert.ok(u.pos.every(Number.isFinite) && Math.max(...u.idx) < u.pos.length / 3, `uña ${k}`);
    }
    for (let y = 0; y > -0.09; y -= 0.01) for (let a = 0; a < 8; a++) { const [x, z] = m.borde(y, Math.sin(a * Math.PI / 4), Math.cos(a * Math.PI / 4)); revisa([x, y, z], -1, 'palma'); }
  }
});

test('los movimientos: el guion solo pide los que existen, ninguno deja la pose torcida y nada aparece de golpe', async () => {
  const { pathToFileURL } = require('node:url'), fs = require('node:fs'), dir = path.join(__dirname, '../../juegos/hero/js/rock');
  const s = fs.readFileSync(path.join(dir, 'escena.js'), 'utf8');
  const { MOVIMIENTOS, GESTOS_CANTANTE, aplica, gestoCantante } = await import(pathToFileURL(path.join(dir, 'movimientos.js')).href);
  // los nombres: la tabla de duraciones, los que se piden sueltos y los que se sortean
  const lin = (a, fin) => { const i = s.indexOf(a); assert.ok(i > 0, a); return s.slice(i, s.indexOf(fin, i)); };
  const dur = [...lin('const DUR_MOV = {', '};').matchAll(/(\w+): /g)].map((m) => m[1]);
  const guion = lin('const libre = r =>', '\n  },').replace(/\/\/.*$/gm, '');
  const sorteo = [...guion.matchAll(/[{,\s](\w+): /g)].map((m) => m[1]).filter((k) => !['none', 'dir', 'amp'].includes(k));
  const sueltos = [...guion.matchAll(/hace\(r, (?:[^,()]*\? )?'(\w+)'(?: : '(\w+)')?/g)].flatMap((m) => [m[1], m[2]]).filter(Boolean);
  assert.ok(dur.length > 25 && sorteo.length > 25 && sueltos.length > 1);
  for (const k of [...dur, ...sorteo, ...sueltos, ...[...s.matchAll(/addMove\('(\w+)'/g)].map((m) => m[1])]) assert.ok(MOVIMIENTOS[k], `movimiento «${k}»`);
  for (const k of [...sorteo, ...sueltos]) assert.ok(dur.includes(k), `duración de «${k}»`);
  // la pose de partida, leída de la escena
  const POSE0 = new Function(`const PARADO = -0.072; return ${lin('const POSE0 = {', '};').replace('const POSE0 = ', '')}}`)();
  const poses = new Set([...lin('const HAND_POSES = {', '\n};').matchAll(/^\s*(\w+): /gm)].map((m) => m[1]));
  for (const k in MOVIMIENTOS) for (const dir_ of [1, -1]) {
    const d = 2.2, base = (t) => ({ t, gb: t * 2, gbp: (t * 2) % 1, hacia: 1, ritmo: 1 });
    let antes = null;
    for (let t = 0; t <= d + 0.05; t += 1 / 60) {
      const p = { ...POSE0 }; aplica(p, [{ type: k, t0: 0, dur: d, dir: dir_, amp: 0.4 }], t, base(t));
      for (const c in p) {
        assert.ok(c in POSE0, `«${k}» usa el canal ${c}, que no existe`);
        if (typeof p[c] === 'number') assert.ok(Number.isFinite(p[c]), `${k}.${c} en ${t}`);
        if (/^mano|^codo/.test(c) && p[c]) assert.ok(p[c].length === 3 && p[c].every((v) => Number.isFinite(v) && Math.abs(v) < 2.5), `${k}.${c}`);
        if (/^hand/.test(c) && p[c]) assert.ok(poses.has(p[c]), `${k}: mano «${p[c]}»`);
      }
      if (antes) for (const c of ['lean', 'torsoYaw', 'torsoRoll', 'gx', 'gy', 'gz', 'lift', 'ovS', 'ovF']) if (typeof p[c] === 'number') assert.ok(Math.abs(p[c] - antes[c]) < 0.45, `${k}.${c} salta en ${t.toFixed(2)}`);
      antes = p;
      if (t === 0 || t > d) for (const c in p) if (typeof p[c] === 'number' && c !== 'yaw') assert.ok(Math.abs(p[c] - POSE0[c]) < 1e-6, `${k}.${c} no vuelve a su sitio`);
    }
    // interrumpido a la mitad: se apaga, no desaparece
    const w = (t) => { const p = { ...POSE0 }; aplica(p, [{ type: k, t0: 0, dur: d, dir: dir_, amp: 0.4, corta: 1 }], t, base(t)); return p; };
    for (const c in POSE0) if (typeof POSE0[c] === 'number' && c !== 'yaw') assert.ok(Math.abs(w(1.5)[c] - POSE0[c]) < 1e-6, `${k}.${c} sigue tras cortarlo`);
  }
  // el cantante: todos sus gestos salen alguna vez y ninguno dos veces seguidas
  const vistos = new Set(); let ult = null;
  for (let n = 0; n < 400; n++) { const g = gestoCantante({ ...POSE0 }, { gb: (n % 200) * 8 + 3, gbp: 0.4, canta: n % 200 < 150, I: n < 200 ? 0.6 : 1, final: false }); vistos.add(g.nombre);
    assert.ok(g.pos.every(Number.isFinite) && poses.has(g.pose), g.nombre); if (n % 200 && n % 200 !== 150) assert.notEqual(g.nombre, ult); ult = g.nombre; }
  assert.deepEqual([...vistos].sort(), [...GESTOS_CANTANTE].sort());
});

test('el baterista: la baqueta cae sobre cada tambor, los brazos no se cruzan y el golpe llega acelerando', async () => {
  const B = await import('../../juegos/hero/js/rock/baterista.js');
  // el punto de cada golpe está sobre su pieza: dentro del radio y pegado al plano del parche o del platillo
  for (const k of B.GOLPEABLES) for (const h of [0, 1]) {
    const p = B.toque(k, h), q = B.TAMBORES[k] || B.PLATOS[k], rz = q.lado || 0;
    assert.ok(Math.hypot(p.x - q.x, p.z - q.z) < q.r + 0.05, `${k}: fuera de la pieza`);
    const n = [-Math.sin(rz), Math.cos(rz) * Math.cos(q.inc), Math.cos(rz) * Math.sin(q.inc)];
    const alto = (p.x - q.x) * n[0] + (p.y - q.y) * n[1] + (p.z - q.z) * n[2] - (q.h ? q.h / 2 : 0);
    assert.ok(alto > 0 && alto < 0.02, `${k}: la punta queda a ${alto} m`);
    assert.ok(q.inc < 0, `${k}: el parche mira al baterista`);
  }
  // un compás con ride y caja, uno con charles y platillo, un remate y un final a dos platillos
  const S = 60 / 140 / 4, g = [];
  const pon = (c, pasos, k) => pasos.forEach((s) => g.push({ t: (c * 16 + s) * S, k }));
  pon(0, [0, 6, 8], 'kick'); pon(0, [0, 2, 4, 6, 8, 10, 12, 14], 'ride'); pon(0, [4, 12], 'snare'); pon(0, [0], 'crash');
  pon(1, [0, 2, 4, 6, 8, 10, 12, 14], 'hat'); pon(1, [4, 12], 'snare'); pon(1, [0], 'crash');
  pon(2, [8, 9, 10, 11], 'snare'); pon(2, [12, 14], 'tom1'); pon(2, [13], 'tom2'); pon(2, [15], 'ftom'); pon(3, [0, 8], 'crash');
  g.sort((a, b) => a.t - b.t);
  const [izq, der, pie] = B.reparteManos(g);
  assert.equal(pie.length, 3);
  for (const m of [izq, der]) for (let i = 1; i < m.length; i++) assert.ok(m[i].t - m[i - 1].t > 1.5 * S, `una mano no da dos golpes a ${m[i].t - m[i - 1].t} s`);
  assert.equal(der.at(-1).d, 'crash2'); assert.equal(der.at(-2).d, 'ftom'); assert.ok(der.at(-1).t > izq.at(-2).t, 'saliendo del remate, el platillo lo da una sola mano');
  const donde = (m, h, t) => { const e = m.filter((x) => x.t <= t + 1e-6).at(-1); return e && B.toque(e.d, h).x; };
  for (let t = 0; t < 57 * S; t += S) { const a = donde(izq, 0, t), b = donde(der, 1, t); if (a !== undefined && b !== undefined) assert.ok(a > b, `brazos cruzados en el paso ${Math.round(t / S)}`); }
  // toca en el golpe, se separa después, y cae cada vez más rápido
  for (const gap of [0.1, 0.2, 0.43, 0.86, 2]) {
    const al = (a) => B.altura(a, gap - a);
    assert.ok(al(0) < 1e-6 && al(gap) < 1e-6 && al(gap * 0.5) > 0.03, `hueco ${gap}`);
    for (let a = 0, v = al(0); a < gap; a += 0.002) { const n = al(Math.min(gap, a + 0.002)); assert.ok(n >= 0 && Math.abs(n - v) < 0.06, `salto en ${a} de ${gap}`); v = n; }
    assert.ok(al(gap - 0.01) - al(gap) > al(gap - 0.03) - al(gap - 0.02), 'el golpe llega acelerando');
    assert.ok(B.viaje(0, gap) === 0 && B.viaje(gap, 0) === 1);
  }
  assert.ok(B.pisada(0) === 0 && B.pisada(1) === 0 && B.pisada(0.07) > 0.8);
});

test('los hombros: el brazo y el torso quedan cosidos, sin bordes abiertos en ninguna pose', async () => {
  const { pathToFileURL } = require('node:url'), raiz = path.join(__dirname, '../../juegos/hero');
  const THREE = await import(pathToFileURL(path.join(raiz, 'vendor/three-0.160.0/three.module.min.js')).href);
  const { coseHombros } = await import(pathToFileURL(path.join(raiz, 'js/rock/cuerpo.js')).href);
  // un cuerpo de prueba: un torso ovalado que se angosta hacia el cuello y dos brazos colgando, medio metidos en él
  for (const [ancho, radio, sale] of [[0.214, 0.056, 0.9], [0.305, 0.06, 0.95], [0.18, 0.04, 0.88]]) {
    const P = [], UV = [], SI = [], SW = [], parte = [], idx = [], meta = [];
    const malla = (filas, cols, fn) => { const b = meta.length; for (let i = 0; i < filas; i++) for (let j = 0; j <= cols; j++) { const { p, w, m } = fn(i, j); P.push(...p); UV.push(j / cols, i / filas); SI.push(w, 0, 0, 0); SW.push(1, 0, 0, 0); parte.push(m.part); meta.push(m); } for (let i = 0; i < filas - 1; i++) for (let j = 0; j < cols; j++) { const a = b + i * (cols + 1) + j, c = a + cols + 1; idx.push(a, a + 1, c, a + 1, c + 1, c); } };
    const anchoEn = (y) => Math.max(0.002, y < 0.5 ? ancho : ancho * Math.sqrt(Math.max(0, 1 - ((y - 0.5) / 0.09) ** 2)));
    const radioEn = (s) => Math.max(0.002, s < 0 ? radio : radio * Math.sqrt(Math.max(0, 1 - (s / 0.045) ** 2)));
    malla(80, 64, (i, j) => { const y = i / 79 * 0.59, a = Math.PI + (j % 64) / 64 * Math.PI * 2, w = anchoEn(y); return { p: [Math.sin(a) * w, y, Math.cos(a) * w * 0.55], w: 2, m: { part: 0, s: y, a, x: Math.sin(a) * w, w } }; });
    for (const i of [0, 1]) malla(66, 30, (r, j) => { const s = -0.6 + r / 65 * 0.645, a = Math.PI + (j % 30) / 30 * Math.PI * 2; return { p: [(i ? -1 : 1) * ancho * sale + Math.sin(a) * radioEn(s), 0.5 + s, Math.cos(a) * radioEn(s)], w: i ? 8 : 6, m: { part: 1 + i, s, a } }; });
    const g = new THREE.BufferGeometry();
    for (const [n, A, z] of [['position', P, 3], ['uv', UV, 2], ['skinWeight', SW, 4], ['parte', parte, 1]]) g.setAttribute(n, new THREE.Float32BufferAttribute(A, z));
    g.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(SI, 4)); g.setIndex(idx); g.computeVertexNormals();
    const huesos = (i) => ({ medio: 48 + i, brazo: i ? 8 : 6 });
    const { meta: M, costura } = coseHombros(g, meta, {
      ySp: 0, torsoAt: (y) => [y, anchoEn(y), 0.55, 0.55, 0], pwY: () => 1, feat: () => 0, kHombro: 0.045, sigue: [0.085, 0.1], pecho: 2, huesos,
      pierna: () => ({ x: 0, y: -1, s0: 0, s1: 0, z: () => 0, rad: () => 0.01 }), brazo: (i) => ({ x: (i ? -1 : 1) * ancho * sale, y: 0.5, s0: -0.6, s1: 0.045, z: () => 0, rad: radioEn }),
    });
    for (const c of costura) assert.ok(c.sueltas === 0 && Math.abs(c.giroT - 2 * Math.PI) < 1e-6 && Math.abs(c.giroB - 2 * Math.PI) < 1e-6, `cada orilla da una vuelta entera: ${JSON.stringify(c)}`);
    const A = g.attributes, n = A.position.count; assert.equal(n, M.length);
    for (const k in A) assert.ok(A[k].array.every(Number.isFinite), k);
    // cada arista tiene su triángulo del otro lado (menos las puntas abiertas de los tubos de prueba), y lo que está en el mismo lugar sigue a los mismos huesos
    const lugar = (v) => [0, 1, 2].map((c) => Math.round(A.position.getComponent(v, c) * 1e5)).join('|'), en = Array.from({ length: n }, (_, v) => lugar(v)), I = g.index.array, ari = new Set(), pesos = new Map();
    const deQuien = (v) => { const w = {}; for (let q = 0; q < 4; q++) if (A.skinWeight.getComponent(v, q) > 0) w[A.skinIndex.getComponent(v, q)] = A.skinWeight.getComponent(v, q); return w; };
    for (let v = 0; v < n; v++) { const w = deQuien(v), o = pesos.get(en[v]); assert.ok(Math.abs(Object.values(w).reduce((a, b) => a + b, 0) - 1) < 1e-4, 'los pesos suman 1'); if (!o) { pesos.set(en[v], w); continue; } for (const b of new Set([...Object.keys(w), ...Object.keys(o)])) assert.ok(Math.abs((w[b] || 0) - (o[b] || 0)) < 0.02, 'la costura se abriría al mover el brazo'); }
    for (let q = 0; q < I.length; q++) ari.add(en[I[q]] + '>' + en[I[q % 3 === 2 ? q - 2 : q + 1]]);
    let abiertas = 0; for (let q = 0; q < I.length; q++) { const a = I[q], b = I[q % 3 === 2 ? q - 2 : q + 1]; if (en[a] === en[b] || ari.has(en[b] + '>' + en[a])) continue; const punta = (v) => (M[v].part ? M[v].s < -0.59 : M[v].s < 0.01 || M[v].s > 0.585); if (!punta(a) || !punta(b)) abiertas++; }
    assert.equal(abiertas, 0, `aristas abiertas con ancho ${ancho}`);
  }
});

/* ---------- la boca que canta (canto.js) ---------- */
const cantoMod = esbuild.buildSync({
  stdin: { contents: `export * from '../../juegos/hero/js/rock/canto.js'; export { parseChart, parseMid } from '../../juegos/hero/js/core/songParser.js';`, resolveDir: path.join(__dirname, '..', 'src'), loader: 'js' },
  bundle: true, write: false, format: 'cjs', platform: 'node', target: 'node20', logLevel: 'silent'
});
const MC = { exports: {} };
new Function('module', 'exports', 'require', cantoMod.outputFiles[0].text)(MC, MC.exports, require);
const CA = MC.exports;
const CHART = (ev) => `[Song]\n{\n Resolution = 192\n}\n[SyncTrack]\n{\n 0 = TS 4\n 0 = B 120000\n}\n[Events]\n{\n${ev.map(([t, x]) => ` ${t} = E "${x}"`).join('\n')}\n}\n[ExpertSingle]\n{\n 0 = N 0 0\n 3840 = N 1 0\n}\n`;

test('la boca: la letra de un .chart sale en segundos, con sus frases y sin tocar las notas', () => {
  const s = CA.parseChart(CHART([[384, 'phrase_start'], [384, 'lyric Ma-'], [576, 'lyric ña-'], [768, 'lyric na'], [960, 'lyric <i>sol</i>'], [1152, 'phrase_end'], [1200, 'section Coro']]));
  assert.deepEqual(s.letra.silabas, [{ t: 1, txt: 'Ma', une: true }, { t: 1.5, txt: 'ña', une: true }, { t: 2, txt: 'na', une: false }, { t: 2.5, txt: 'sol', une: false }]);
  assert.deepEqual(s.letra.frases, [[1, 3]]);
  assert.equal(s.sections[0].name, 'Coro');
  assert.equal(s.parts.guitar.expert.notes.length, 2);
  assert.equal(CA.parseChart(CHART([[0, 'section Intro']])).letra, null);
});

test('la boca: la letra de un .mid trae el final de cada nota, y «+» la alarga', () => {
  const v = (n) => (n < 128 ? [n] : [128 | (n >> 7), n & 127]);
  const pista = (ev) => { let u = 0; const b = []; for (const [t, ...d] of ev) { b.push(...v(t - u), ...d); u = t; } b.push(0, 0xff, 0x2f, 0); return [...Buffer.from('MTrk'), 0, 0, b.length >> 8, b.length & 255, ...b]; };
  const txt = (t, tipo, x) => [t, 0xff, tipo, Buffer.byteLength(x), ...Buffer.from(x)];
  const nota = (a, b, n) => [[a, 0x90, n, 100], [b, 0x80, n, 0]];
  const ev = [txt(0, 3, 'PART VOCALS'), txt(0, 1, '[idle]'), ...nota(480, 2400, 105)];
  [['Hel-', 480, 600], ['lo#', 720, 960], ['+', 960, 1200], ['the', 1440, 1500], ['moon^', 1920, 2300]].forEach(([x, a, b]) => ev.push(txt(a, 5, x), ...nota(a, b, 60)));
  ev.sort((a, b) => a[0] - b[0] || (b[1] === 0x80) - (a[1] === 0x80));
  const s = CA.parseMid(Uint8Array.from([...Buffer.from('MThd'), 0, 0, 0, 6, 0, 1, 0, 1, 1, 0xe0, ...pista(ev)]));
  assert.deepEqual(s.letra.silabas.map((x) => [x.txt, x.t, x.fin, x.une]), [['Hel', 0.5, 0.625, true], ['lo', 0.75, 1.25, false], ['the', 1.5, 1.5625, false], ['moon', 2, 2300 / 960, false]]);
  assert.deepEqual(s.letra.frases, [[0.5, 2.5]]);
});

test('la boca: cada vocal tiene su forma, en español y en inglés', () => {
  const es = (x) => CA.formaSilaba(x), en = (x) => CA.formaSilaba(x, { en: true });
  assert.equal(es('ma').ini, 'm');
  assert.ok(es('ma').v[0][0] > 0.9);
  assert.ok(es('lu').v[0][1] > 0.9, 'la «u» junta los labios');
  assert.ok(es('mí').v[0][2] > 0.9, 'la «i» los estira');
  assert.equal(es('que').v.length, 1);
  assert.equal(es('cien').v.length, 2);
  assert.equal(es('tam').fin, 'm');
  assert.deepEqual(en('time').v, en('my').v);
  assert.equal(en('time').fin, 'm');
  assert.ok(en('you').v[0][1] > 0.9 && en('moon').v[0][1] > 0.9 && en('blue').v[0][1] > 0.9);
  assert.ok(en('see').v[0][2] > 0.9 && en('me').v[0][2] > 0.9);
  assert.equal(CA.idiomaDe('i want you to be with me'.split(' ')), 'en');
  assert.equal(CA.idiomaDe('que bonito es el amor'.split(' ')), 'fo');
  for (const x of ['', '…', '愛', "'", 'hmm', '♪', 'rhythm']) for (const f of [es(x), en(x)]) assert.ok(f.v.length && f.v.every((q) => q.length === 3), x);
});

test('la boca: se abre en la vocal, se cierra en la «m» y calla cuando nadie canta', () => {
  const letra = { silabas: [{ t: 1, txt: 'la', une: false }, { t: 1.5, txt: 'ma', une: false }, { t: 2, txt: 'lu', une: false }, { t: 6, txt: 'sol', une: false }], frases: [[1, 2.5], [6, 7]] };
  const c = CA.armaCanto({ letra, dur: 10 }), en = (k, t) => c[k][Math.round(t * c.fps)] / 255;
  assert.ok(en('ab', 1.25) > 0.9);
  assert.ok(en('ab', 1.488) < 0.1, 'labios juntos en la «m»: ' + en('ab', 1.488));
  assert.ok(en('ab', 1.75) > 0.9);
  assert.ok(en('re', 2.25) > 0.9);
  assert.equal(en('vo', 4), 0);
  assert.equal(en('ab', 4), 0);
  assert.ok(en('vo', 1.5) === 1);
  assert.equal(CA.armaCanto({ dur: 10 }), null);
});

test('la boca: con la pista de la voz, sin letra, sigue lo que suena; una pista vacía no es una voz', async () => {
  const SR = 11025, L = new Float32Array(SR * 6);
  // un «ah» de 1 a 2 s y un «ii» de 3 a 4 s: pulsos a 150 Hz por dos resonancias
  for (const [a, f1, f2] of [[1, 750, 1200], [3, 280, 2300]]) for (let k = 0; k < 150; k++) for (let i = 0; i < 400; i++) { const t = i / SR; L[Math.round((a + k / 150) * SR) + i] += Math.exp(-t * 300) * (Math.sin(6.2832 * f1 * t) + 0.5 * Math.sin(6.2832 * f2 * t)) * 0.2; }
  const voz = await CA.analizaVoz(L, null, SR), c = CA.armaCanto({ voz, dur: 6 }), en = (k, t) => c[k][Math.round(t * c.fps)] / 255;
  assert.ok(en('ab', 1.5) > 0.7 && en('ab', 1.5) > en('ab', 3.5) + 0.2, en('ab', 1.5) + ' ' + en('ab', 3.5));
  assert.ok(en('an', 3.5) > 0.4 && en('an', 1.5) < 0.1);
  assert.equal(en('ab', 5.5), 0);
  assert.equal(await CA.analizaVoz(new Float32Array(SR * 3), null, SR), null);
});
