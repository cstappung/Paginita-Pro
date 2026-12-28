/* Yemas 2: las armas. Se cargan de verdad en Node, con Three y sin pantalla. */
const { test, before } = require('node:test'), assert = require('node:assert'), fs = require('fs'), path = require('path'), zlib = require('zlib'), { pathToFileURL } = require('url');
const RAIZ = path.join(__dirname, '../..'), A = path.join(RAIZ, 'juegos/yemas2/armas'), url = (f) => pathToFileURL(path.join(A, f)).href;
// 'three' y 'yemas2/arsenal' los pone la página con su import map; aquí, este gancho.
const MAPA = { three: pathToFileURL(path.join(__dirname, '../node_modules/three/build/three.module.js')).href, 'yemas2/arsenal': pathToFileURL(path.join(RAIZ, 'juegos/yemas2/js/arsenal.js')).href };
require('node:module').register('data:text/javascript,' + encodeURIComponent(`const M=${JSON.stringify(MAPA)};export const resolve=(s,c,n)=>M[s]?{url:M[s],shortCircuit:true}:n(s,c);`));
globalThis.fetch = async (u) => { const f = new URL(u); return new Response(fs.readFileSync(new URL(f.pathname, 'file://'))); };
globalThis.document = { createElement: () => ({ getContext() { return { drawImage() {}, getImageData: (x, y, w, h) => ({ data: new Uint8ClampedArray(w * h * 4) }) }; } }) };
globalThis.createImageBitmap = async () => ({ width: 512, height: 512, close() {} });

const cabecera = (id) => { const b = zlib.gunzipSync(fs.readFileSync(path.join(A, `modelos/${id}.bin`))); return JSON.parse(b.subarray(4, 4 + b.readUInt32LE(0)).toString()); };
let THREE, ARSENAL, LANZABLES, GUIONES, ACCIONES, P, S, armas; const TOMAS = JSON.parse(fs.readFileSync(path.join(A, 'modelos/poses.json')));
before(async () => {
  THREE = await import(MAPA.three); ({ ARSENAL, LANZABLES } = await import(MAPA['yemas2/arsenal'])); ({ GUIONES } = await import(url('guiones.js'))); ({ ACCIONES } = await import(url('acciones.js'))); P = await import(url('pistas.js')); S = await import(url('sonidos.js')); armas = await import(url('armas.js'));
  await armas.prepara({ calidad: 'baja' }); await armas.carga([...Object.keys(ARSENAL), 'duro', 'gallina', 'botella']);
});
const pistasDe = (g) => [...Object.entries(g.recarga ?? {}), ...[g.tras ?? []].flat().map((t, i) => ['tras' + i, t])];

test('cada arma del arsenal tiene guion, modelo y tomas de mano', () => {
  for (const id of Object.keys(ARSENAL)) { assert.ok(GUIONES[id], id); assert.ok(TOMAS[id].gatillo, id); assert.ok(cabecera(id).puntos, id); }
  for (const [id, d] of Object.entries(ARSENAL)) if (id !== 'sarten') for (const f of d.porCartucho ? ['inicio', 'cartucho', 'fin'] : ['entera']) assert.ok(GUIONES[id].recarga[f], `${id} sin recarga ${f}`);
});
test('las pistas van en orden y solo nombran huesos, tomas y sonidos que existen', () => {
  const revisa = (q, K, huesos, tomas) => {
    if (K.arma) assert.ok(P.enOrden(K.arma), `${q}: arma`);
    for (const [h, L] of Object.entries(K.huesos ?? {})) { assert.ok(huesos.includes(h), `${q}: no hay hueso ${h}`); assert.ok(P.enOrden(L), `${q}: ${h}`); }
    for (const m of ['izq', 'der']) if (K[m]) { assert.ok(P.enOrden(K[m]), `${q}: ${m}`); for (const k of K[m]) assert.ok(tomas[k[1]] || k[1] === 'tiraya', `${q}: no hay toma ${k[1]}`); }
    for (const v of K.ev ?? []) { assert.ok(v[0] >= 0 && v[0] <= 1, q); assert.ok(!v[1] || S.NOMBRES.includes(v[1]), `${q}: «${v[1]}» es mudo`); }
  };
  for (const [id, g] of Object.entries(GUIONES)) for (const [f, K] of pistasDe(g)) revisa(`${id} ${f}`, K, cabecera(id).huesos.map((h) => h.n), TOMAS[id]);
  for (const [n, K] of Object.entries(ACCIONES)) { revisa(n, K, cabecera(K.que).huesos.map((h) => h.n), TOMAS[K.que]); assert.ok(P.enOrden(K.obj), n); assert.ok(TOMAS[K.que][K.toma], n); }
});
test('los lanzamientos y el sartenazo duran lo que dice el arsenal', () => {
  for (const id of ['duro', 'gallina']) assert.equal(ACCIONES[id].dura, LANZABLES[id].lanzar);
  assert.equal(ACCIONES.golpea.dura, ARSENAL.sarten.cadencia);
});
test('los modelos caben en el presupuesto', () => {
  // Las dos del balneario se bajan solo en ese mapa: van con su propio tope.
  let total = 0, mar = 0; for (const f of fs.readdirSync(path.join(A, 'modelos'))) { const t = fs.statSync(path.join(A, 'modelos', f)).size; if (/^(burbujera|centella)\./.test(f)) mar += t; else total += t; }
  assert.ok(total < 5.9e6, `${(total / 1e6).toFixed(2)} MB entre todos`); assert.ok(mar < 1.1e6, `${(mar / 1e6).toFixed(2)} MB las del balneario`);
  for (const id of [...Object.keys(ARSENAL), 'duro', 'gallina']) { const { mallas, vidrio } = cabecera(id), t = (m) => (m ? m.ni / 3 : 0); assert.ok(t(mallas[0]) + t(mallas[vidrio]) < 40000, `${id}: ${t(mallas[0])} triángulos`); assert.ok(t(mallas[1]) <= 2500, `${id} en el mapa: ${t(mallas[1])}`); }
});

function escenario() {
  const escena = new THREE.Scene(), camara = new THREE.PerspectiveCamera(55, 16 / 9, .01, 10), oido = [], vista = armas.crearVista({ escena, camara, calidad: 'baja', alSonar: (n) => oido.push(n) });
  const E = { ver: true, apunta: 0, mov: 0, sprint: 0, desliz: 0, agachado: 0, aire: false, lado: 0, adelante: 0, dyaw: 0, dpitch: 0, balas: 5, cargador: 8, gatillo: false, recarga: null };
  const anda = (seg, e = {}) => { for (let t = 0; t < seg; t += 1 / 60) vista.paso(1 / 60, { ...E, ...(typeof e === 'function' ? e(t / seg) : e) }); escena.updateMatrixWorld(true); escena.traverse((o) => { for (const x of o.matrixWorld.elements) if (!Number.isFinite(x)) assert.fail(`${o.name || o.type} quedó roto`); }); };
  return { escena, camara, vista, oido, anda };
}
test('todas las armas salen, disparan, apuntan y recargan sin romperse', () => {
  const { vista, oido, anda } = escenario();
  for (const id of Object.keys(ARSENAL)) for (const mejorada of [false, true]) {
    const d = ARSENAL[id]; vista.equipa(id, { mejorada }); anda(d.sacar + .1); vista.dispara({ ultima: false }); anda(.3, { gatillo: true, mov: 1, sprint: 1 }); vista.enSeco(); vista.aterriza(1); anda(.2, { apunta: 1, aire: true });
    for (const vacia of [false, true]) for (const [fase, dura] of d.porCartucho ? [['inicio', .45], ['cartucho', .48], ['fin', .55]] : [['entera', 2]]) { const n = oido.length; anda(dura, (p) => ({ balas: vacia ? 0 : 3, recarga: { fase, p, vacia, faltan: 2 } })); if (id !== 'sarten') assert.ok(oido.length > n || fase === 'inicio' || (fase === 'fin' && !vacia), `${id} ${fase} no suena`); }
    anda(.3, { recarga: { fase: 'entera', p: .4, vacia: false, faltan: 1 } }); anda(.4); vista.guarda(); anda(d.guardar + .1);
  }
  for (const n of oido) assert.ok(S.NOMBRES.includes(n), `«${n}» es mudo`); vista.destruir();
});
test('golpear, lanzar y beber con cualquier arma, y la boca siempre da un punto', () => {
  const { vista, anda } = escenario(), b = new THREE.Vector3();
  for (const id of ['cascarita', 'poche', 'sarten']) { vista.equipa(id, {}); anda(1); for (const h of [() => vista.golpea(), () => vista.lanza('duro'), () => vista.lanza('gallina'), () => vista.bebe('#c33')]) { h(); anda(2.5); } vista.boca(b); assert.ok(Number.isFinite(b.x + b.y + b.z) && b.z < 0, id); }
  vista.destruir();
});
test('con el arma encarada, la mira queda en el centro exacto de la pantalla', () => {
  const { escena, camara, vista, anda } = escenario(), v = new THREE.Vector3(); camara.updateMatrixWorld(true);
  for (const id of Object.keys(ARSENAL)) { if (id === 'sarten') continue; vista.equipa(id, {}); anda(2, { apunta: 1 }); let malla = null; escena.traverseVisible((o) => { if (o.isSkinnedMesh && o.geometry === armasGeo(id)) malla = o; }); v.fromArray(cabecera(id).puntos.mira).applyMatrix4(malla.matrixWorld).project(camara); assert.ok(Math.hypot(v.x, v.y) < .004, `${id}: ${v.x.toFixed(4)}, ${v.y.toFixed(4)}`); }
});
let modelos; const armasGeo = (id) => modelos.listo(id).geo; before(async () => { modelos = await import(url('modelos.js')); });
test('la versión del mapa trae boca, mano y malla liviana, y toma la luz del juego', async () => {
  for (const id of [...Object.keys(ARSENAL), 'duro', 'gallina']) { const g = armas.modeloMundo(id, {}); await g.userData.lista; assert.equal(g.children.length, 1, id); assert.ok(g.userData.boca.isVector3 && g.userData.manoIzq.isVector3); assert.ok(g.children[0].geometry.userData.compartido && g.children[0].material.userData.compartido, id); }
  for (const p of ['bocina', 'diapason', 'sol']) { const g = armas.piezaAlborada(p); await g.userData.lista; const c = new THREE.Box3().setFromObject(g), t = c.getSize(new THREE.Vector3()); assert.ok(c.getCenter(new THREE.Vector3()).length() < .01, p); assert.ok(Math.max(t.x, t.y, t.z) > .1 && Math.max(t.x, t.y, t.z) < .6, p); }
  const pasados = []; modelos.ajusta({ luz: (m, extra) => { pasados.push(extra.clave); return m; } }); const M = modelos.listo('omelet'); M.mats = {}; modelos.mundo(M, false); assert.match(pasados[0], /^arma-/); modelos.ajusta({ luz: () => null });
});
test('los sonidos no tienen saltos, no se pasan de volumen y salen iguales cada vez', () => {
  const sr = 22050, mide = (q, d) => { let m = 0, e = 0; for (const x of d) { if (!Number.isFinite(x)) assert.fail(q + ' roto'); m = Math.max(m, Math.abs(x)); e += x * x; } assert.ok(m <= 1 && m > .5, `${q}: máximo ${m}`); assert.ok(e / d.length > 1e-5, q + ' casi no suena'); assert.ok(Math.abs(d.at(-1)) < .01, q + ' termina de golpe'); };
  for (const id of Object.keys(ARSENAL)) { if (id === 'sarten') continue; for (const mejorada of [false, true]) mide(id, S.tiro(id, sr, { mejorada })); assert.deepEqual(S.tiro(id, sr, { toma: 1 }), S.tiro(id, sr, { toma: 1 })); }
  for (const n of S.NOMBRES) mide(n, S.gesto(n, sr, 'docena'));
});
test('todo suena por donde dice el juego y nunca directo al parlante', () => {
  const salidas = [], par = () => ({ value: 1, setTargetAtTime() {} }), nodo = (o) => ({ connect(x) { salidas.push(x); return x; }, disconnect() {}, ...o });
  const ctx = { sampleRate: 8000, currentTime: 0, destination: 'parlante', createGain: () => nodo({ gain: par() }), createBufferSource: () => nodo({ playbackRate: par(), start() {}, stop() {} }), createBuffer: (c, n) => ({ getChannelData: () => new Float32Array(n) }) };
  const s = S.crearSonidos(ctx, 'mano'); for (let i = 0; i < 30; i++) s.dispara('docena', {}); s.dispara('poche', { mejorada: true, destino: 'lejos' }); s.suena('explosion', { destino: 'lejos' }); s.suena('no-existe'); s.dispara('sarten');
  assert.equal(salidas.filter((x) => x === 'lejos').length, 2); assert.equal(salidas.filter((x) => x === 'mano').length, 30); assert.ok(!salidas.includes('parlante'));
});
// Lo que Pía sentía como cortes: al deslizarse el arma giraba 25° en un cuadro y la cámara caía 10 cm.
test('agacharse, deslizarse, saltar y cambiar de arma no dan tirones', async () => {
  const Y = (f) => import(pathToFileURL(path.join(RAIZ, 'juegos/yemas2/js', f)).href), { Yo } = await Y('yo.js'), F = await Y('fisica.js'), nada = () => {};
  const { escena, vista } = escenario(), cam = new THREE.PerspectiveCamera(75, 16 / 9, .05, 100), solidos = new F.Solidos([{ x0: -200, y0: -1, z0: -200, x1: 200, y1: 0, z1: 200 }]);
  const pa = { camara: cam, companeros: () => [], pega: nada, vista, solidos, vaiven: 1, solo: () => true, suena: nada, alDisparar: nada, empuja: nada, alHerir: nada, zombis: () => [], fx: new Proxy({}, { get: () => nada }), control: { on: {} }, E: {}, sacude: nada };
  const yo = new Yo(pa, 0), pulsos = {}, c = { on: {}, mov: { x: 0, y: 0 }, gx: 0, gy: 0, corre: false, pulso: (k) => { const v = pulsos[k]; pulsos[k] = 0; return !!v; } }, dt = 1 / 120; yo.saca(true);
  let A, B; const q = () => vista.arma?.grupo.parent, anda = (que, seg, tope, giro) => {
    for (let i = 0; i < seg * 120; i++) {
      yo.paso(dt, c); yo.camara(cam, 75, dt); vista.paso(dt, yo.paraVista()); escena.updateMatrixWorld(true); const g = q(), n = { y: cam.position.y, g: g && g.getWorldQuaternion(new THREE.Quaternion()) };
      if (tope && A && B) { const s = Math.abs(n.y - 2 * B.y + A.y) * 1000; assert.ok(s < tope, `${que}: la cámara salta ${s.toFixed(1)} mm`); if (n.g && B.g) { const r = B.g.angleTo(n.g) * 57.3; assert.ok(r < giro, `${que}: el arma gira ${r.toFixed(1)}° en un cuadro`); } }
      A = B; B = n;
    }
  };
  anda('quieto', 1); c.mov.y = 1; c.corre = true; anda('corre', 1); pulsos.agacha = 1; anda('desliza', 1.1, 25, 5); anda('sigue', .6, 25, 5);
  pulsos.salta = 1; anda('salta', 1.1, 50, 6); c.mov.y = 0; c.corre = false; anda('frena', .6, 25, 5); pulsos.agacha = 1; anda('se agacha', .7, 15, 4); vista.destruir();
});
